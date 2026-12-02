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
export declare const OUTBOX_TTL_MS: number;
/** Bounds the space the outbox takes in the visitor's browser. */
export declare const OUTBOX_MAX_BYTES = 20000000;
/** Sends of one record from later pages before it is given up. */
export declare const OUTBOX_MAX_ATTEMPTS = 5;
/**
 * A record younger than this may still be on its way from the page
 * that wrote it, so it waits for a later sweep. A page cannot ask
 * whether another page is open without costing it something: a held
 * Web Lock keeps a page out of the back/forward cache. If both pages
 * send a segment, the receiver stores it once.
 */
export declare const OUTBOX_ORPHAN_AGE_MS = 60000;
/**
 * The most a page writes to sessionStorage on exit. That quota is
 * small and shared with the customer's own app, which must not lose
 * its writes to a replay copy.
 */
export declare const EXIT_COPY_MAX_CHARS = 1000000;
export declare function outboxPageId(): string;
/** Tests replace the store; `null` turns the outbox off. */
export declare function _setOutboxStore(s: OutboxStore | null | undefined): void;
export declare function setOutboxEnabled(on: boolean): void;
export declare function outboxSave(key: string, envelope: string, endpoint: string, instanceId: string): void;
/**
 * Keeps a segment sent while the page goes away. An IndexedDB write
 * started now may never commit, so the copy also goes to
 * sessionStorage, which is written before this returns. It survives
 * a navigation in the same tab, which is the common way a page goes.
 */
export declare function outboxSaveOnExit(key: string, envelope: string, endpoint: string, instanceId: string): void;
export declare function outboxRemove(key: string | undefined): void;
/** What a send of a stored segment came to. */
export type ResendResult = 'sent' | 'refused' | 'failed';
/**
 * Sends the records that other pages left. A record is deleted when
 * the server takes it or refuses it for good, when it is too old,
 * when it was tried too often, or when it was for another endpoint.
 * It returns the number of records sent.
 */
export declare function resendOutbox(endpoint: string, instanceId: string, send: (envelope: string) => Promise<ResendResult>): Promise<number>;
