import { generateId } from './session';

/**
 * Replay segments that a navigation can cancel, kept in IndexedDB
 * until the server accepts them.
 *
 * A segment too big for the keepalive quota goes as a plain fetch,
 * and the browser cancels a plain fetch when the page goes away. The
 * first segment of a page holds its full snapshot, which is the
 * biggest one, and a replay cannot start without it. So on a site
 * where people move between pages quickly, the snapshot of each page
 * is lost and the replay has nothing to draw.
 *
 * The record is written when the send starts, not on pagehide: an
 * IndexedDB write is asynchronous, and one started while the page
 * goes away may never commit. A later page of the same origin sends
 * what is left. The receiver stores a segment by session, tab and
 * index, so a segment sent twice is stored once.
 */

export interface OutboxRecord {
  key: string;
  envelope: string;
  /** Where the segment was going. A record for another place is dropped. */
  endpoint: string;
  instanceId: string;
  createdAt: number;
  /** The page that wrote the record. Its own sends are not repeated. */
  pageId: string;
  attempts: number;
}

export interface OutboxStore {
  put(record: OutboxRecord): Promise<void>;
  delete(key: string): Promise<void>;
  getAll(): Promise<OutboxRecord[]>;
}

/**
 * A record older than a session can live (four hours) belongs to a
 * session that has ended. Its replay is still useful, but storage is
 * not kept for longer than that.
 */
export const OUTBOX_TTL_MS = 4 * 60 * 60 * 1000;

/** Bounds the space the outbox takes in the visitor's browser. */
export const OUTBOX_MAX_BYTES = 20_000_000;

/** Sends of one record from later pages before it is given up. */
export const OUTBOX_MAX_ATTEMPTS = 5;

/**
 * A record younger than this may still be on its way from the page
 * that wrote it, so it waits for a later sweep. A page cannot ask
 * whether another page is open without costing it something: a held
 * Web Lock keeps a page out of the back/forward cache. If both pages
 * send a segment, the receiver stores it once.
 */
export const OUTBOX_ORPHAN_AGE_MS = 60_000;

/**
 * The most a page writes to sessionStorage on exit. That quota is
 * small and shared with the customer's own app, which must not lose
 * its writes to a replay copy.
 */
export const EXIT_COPY_MAX_CHARS = 1_000_000;

const EXIT_PREFIX = 'oodle-rum-outbox:';
const DB_NAME = 'oodle-rum';
const STORE_NAME = 'replay-outbox';

const pageId = generateId();

export function outboxPageId(): string {
  return pageId;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('outbox open blocked'));
    });
    // A failed open is not kept: the next call tries again.
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

async function withStore<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return request(fn(db.transaction(STORE_NAME, mode).objectStore(STORE_NAME)));
}

const indexedDbStore: OutboxStore = {
  put: (record) => withStore('readwrite', (s) => s.put(record)).then(() => {}),
  delete: (key) => withStore('readwrite', (s) => s.delete(key)).then(() => {}),
  getAll: () => withStore('readonly', (s) => s.getAll()),
};

function defaultStore(): OutboxStore | null {
  try {
    return typeof indexedDB !== 'undefined' ? indexedDbStore : null;
  } catch {
    // Some browsers throw on access in private mode.
    return null;
  }
}

let store: OutboxStore | null | undefined;
let enabled = true;

function activeStore(): OutboxStore | null {
  if (!enabled) return null;
  if (store === undefined) store = defaultStore();
  return store;
}

/** Tests replace the store; `null` turns the outbox off. */
export function _setOutboxStore(s: OutboxStore | null | undefined) {
  store = s;
}

export function setOutboxEnabled(on: boolean) {
  enabled = on;
}

export function outboxSave(
  key: string,
  envelope: string,
  endpoint: string,
  instanceId: string,
): void {
  const s = activeStore();
  if (!s) return;
  s.put({
    key,
    envelope,
    endpoint,
    instanceId,
    createdAt: Date.now(),
    pageId,
    attempts: 0,
  }).catch(() => {
    // Full or refused storage: the send still goes, without a copy.
  });
}

function tabStore(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

/**
 * Keeps a segment sent while the page goes away. An IndexedDB write
 * started now may never commit, so the copy also goes to
 * sessionStorage, which is written before this returns. It survives
 * a navigation in the same tab, which is the common way a page goes.
 */
export function outboxSaveOnExit(
  key: string,
  envelope: string,
  endpoint: string,
  instanceId: string,
): void {
  if (!activeStore()) return;
  outboxSave(key, envelope, endpoint, instanceId);
  if (envelope.length > EXIT_COPY_MAX_CHARS) return;
  const record: OutboxRecord = {
    key,
    envelope,
    endpoint,
    instanceId,
    createdAt: Date.now(),
    pageId,
    attempts: 0,
  };
  try {
    tabStore()?.setItem(EXIT_PREFIX + key, JSON.stringify(record));
  } catch {
    // Quota full: only the IndexedDB copy is left.
  }
}

export function outboxRemove(key: string | undefined): void {
  if (!key) return;
  activeStore()?.delete(key).catch(() => {});
  try {
    tabStore()?.removeItem(EXIT_PREFIX + key);
  } catch {
    // Nothing to remove.
  }
}

/** Takes the exit copies out of sessionStorage. */
function takeExitCopies(): OutboxRecord[] {
  const ts = tabStore();
  if (!ts) return [];
  const out: OutboxRecord[] = [];
  try {
    const keys: string[] = [];
    for (let i = 0; i < ts.length; i++) {
      const k = ts.key(i);
      if (k?.startsWith(EXIT_PREFIX)) keys.push(k);
    }
    for (const k of keys) {
      const v = ts.getItem(k);
      ts.removeItem(k);
      try {
        const r = JSON.parse(v ?? '') as OutboxRecord;
        if (r && typeof r.envelope === 'string') out.push(r);
      } catch {
        // A damaged copy is dropped.
      }
    }
  } catch {
    // Storage unavailable.
  }
  return out;
}

/** What a send of a stored segment came to. */
export type ResendResult = 'sent' | 'refused' | 'failed';

/**
 * Sends the records that other pages left. A record is deleted when
 * the server takes it or refuses it for good, when it is too old,
 * when it was tried too often, or when it was for another endpoint.
 * It returns the number of records sent.
 */
export async function resendOutbox(
  endpoint: string,
  instanceId: string,
  send: (envelope: string) => Promise<ResendResult>,
): Promise<number> {
  const s = activeStore();
  if (!s) return 0;
  // Exit copies go into the store first, so that one sweep handles
  // both and a copy found in both places is sent once.
  for (const r of takeExitCopies()) {
    if (r.pageId === pageId) continue;
    await s.put(r).catch(() => {});
  }
  let records: OutboxRecord[];
  try {
    records = await s.getAll();
  } catch {
    return 0;
  }
  const now = Date.now();
  records.sort((a, b) => a.createdAt - b.createdAt);

  // Oldest records go first when the outbox is over its size.
  let total = records.reduce((n, r) => n + r.envelope.length, 0);
  let sent = 0;
  for (const r of records) {
    const stale =
      now - r.createdAt > OUTBOX_TTL_MS ||
      r.attempts >= OUTBOX_MAX_ATTEMPTS ||
      r.endpoint !== endpoint ||
      r.instanceId !== instanceId;
    if (stale || total > OUTBOX_MAX_BYTES) {
      total -= r.envelope.length;
      await s.delete(r.key).catch(() => {});
      continue;
    }
    if (r.pageId === pageId) continue;
    if (now - r.createdAt < OUTBOX_ORPHAN_AGE_MS) continue;

    await s.put({ ...r, attempts: r.attempts + 1 }).catch(() => {});
    const result = await send(r.envelope).catch(
      () => 'failed' as ResendResult,
    );
    if (result !== 'failed') {
      total -= r.envelope.length;
      await s.delete(r.key).catch(() => {});
      if (result === 'sent') sent++;
    }
  }
  return sent;
}
