import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { eventWithTime } from '@rrweb/types';

/**
 * A long replay interval leaves more recording in the open segment
 * when the page closes. The page can only send what fits in the
 * browser's keepalive budget: a beacon or a keepalive fetch completes
 * after the page is gone, and a plain fetch is cancelled with it.
 *
 * These tests use the real transport and the real compression, and
 * check that the open segment still leaves by a path that survives the
 * close, at the 30 second default and at the old 5 second interval.
 */

const FULL_SNAPSHOT = 2;
const INCREMENTAL_SNAPSHOT = 3;

let emit: (e: eventWithTime) => void = () => {};

vi.mock('rrweb', () => ({
  get record() {
    const fn: any = (opts: any) => {
      emit = opts.emit;
      return () => {};
    };
    fn.takeFullSnapshot = () => emit(fullSnapshot(Date.now()));
    fn.mirror = { getNode: () => null, getId: () => -1 };
    return fn;
  },
}));

const config: Record<string, unknown> = {};
vi.mock('../core/config', () => ({ getConfig: () => config }));

vi.mock('../core/session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/session')>()),
  getSessionId: () => 'session-1',
  nextReplaySegmentIndex: (() => {
    let i = 0;
    return () => i++;
  })(),
  isReplaySampled: () => true,
}));

vi.mock('../core/tags', () => ({ getTags: () => ({}) }));
vi.mock('../core/telemetry', () => ({
  incrTelemetry: () => {},
  recordSnapshotTelemetry: () => {},
}));

function fullSnapshot(ts: number): eventWithTime {
  return {
    type: FULL_SNAPSHOT,
    data: { node: { id: 1 }, initialOffset: {} },
    timestamp: ts,
  } as unknown as eventWithTime;
}

/**
 * A DOM change like a real page makes: new rows of a list, each with
 * attributes and text. Close to 500 bytes as JSON.
 */
function rowAdded(ts: number, n: number): eventWithTime {
  return {
    type: INCREMENTAL_SNAPSHOT,
    timestamp: ts,
    data: {
      source: 0,
      texts: [],
      attributes: [],
      removes: [],
      adds: [
        {
          parentId: 40,
          nextId: null,
          node: {
            type: 2,
            tagName: 'li',
            attributes: {
              class: 'order-row order-row--pending',
              'data-order': `ORD-${100000 + n}`,
            },
            childNodes: [],
            id: 1000 + n,
          },
        },
        {
          parentId: 1000 + n,
          nextId: null,
          node: {
            type: 3,
            textContent: `Order ${100000 + n} placed at ${ts}, 3 items, total 1${n % 10}9.00, status pending review`,
            id: 5000 + n,
          },
        },
      ],
    },
  } as unknown as eventWithTime;
}

type Sent = { via: 'beacon' | 'keepalive' | 'plain'; body: string };
const sent: Sent[] = [];

async function bodyText(body: unknown): Promise<string> {
  if (typeof body === 'string') return body;
  if (body instanceof Blob) {
    const bytes = new Uint8Array(await body.arrayBuffer());
    // Compressed bodies are gzip; read them back to find the section.
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      const { gunzipSync, strFromU8 } = await import('fflate');
      return strFromU8(gunzipSync(bytes));
    }
    return new TextDecoder().decode(bytes);
  }
  return String(body);
}

function setVisibility(state: string) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
}

let transport: typeof import('../core/transport');
let recorder: typeof import('./recorder');

async function start(replayFlushIntervalMs?: number) {
  for (const k of Object.keys(config)) delete config[k];
  Object.assign(config, {
    instanceId: 'inst',
    apiKey: 'key',
    endpoint: 'https://localhost',
    service: 'test',
    flushIntervalMs: 5000,
    ...(replayFlushIntervalMs ? { replayFlushIntervalMs } : {}),
  });
  transport = await import('../core/transport');
  recorder = await import('./recorder');
  transport.initTransportListeners();
  await recorder.initReplay();
  emit(fullSnapshot(Date.now()));
  // Let the opening snapshot and its request go out, so only what
  // follows is in flight when the page closes.
  await vi.advanceTimersByTimeAsync(6_000);
  sent.length = 0;
}

/**
 * Records changes up to just under the segment size limit, which is the
 * most the open segment can hold when the page closes.
 */
async function recordNearlyFullSegment(): Promise<number[]> {
  const stamps: number[] = [];
  for (let n = 0; n < 110; n++) {
    const ts = Date.now();
    emit(rowAdded(ts, n));
    stamps.push(ts);
    await vi.advanceTimersByTimeAsync(20);
  }
  return stamps;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  sent.length = 0;
  setVisibility('visible');
  (globalThis as any).requestIdleCallback = undefined;
  (globalThis as any).fetch = vi.fn(async (_url: string, opts: any) => {
    sent.push({
      via: opts?.keepalive ? 'keepalive' : 'plain',
      body: await bodyText(opts?.body),
    });
    return { ok: true, status: 200, headers: { get: () => null } };
  });
  (navigator as any).sendBeacon = vi.fn((_url: string, blob: Blob) => {
    void blob.text().then((t) => sent.push({ via: 'beacon', body: t }));
    return true;
  });
});

afterEach(() => {
  recorder?.stopReplay();
  transport?.destroyTransportListeners();
  vi.useRealTimers();
});

function replayStamps(bodies: Sent[]): number[] {
  const out: number[] = [];
  // A body is lines: a header, then for each section a line with its
  // type and a line with its items.
  for (const s of bodies) {
    const lines = s.body.split('\n').filter((l) => l.trim() !== '');
    for (let i = 1; i + 1 < lines.length; i += 2) {
      if (JSON.parse(lines[i]).type !== 'replay') continue;
      for (const item of JSON.parse(lines[i + 1])) {
        for (const e of item.events) out.push(e.timestamp);
      }
    }
  }
  return out;
}

describe.each([
  ['30 second default', undefined],
  ['old 5 second interval', 5_000],
])('page close with a full open segment, %s', (_name, interval) => {
  it('sends the open segment by a path that survives the close', async () => {
    await start(interval);
    const stamps = await recordNearlyFullSegment();
    // RUM events wait in the queue too, and go first in the budget.
    for (let i = 0; i < 20; i++) {
      transport.enqueue('events', {
        event_type: 'resource',
        resource_url: `https://shop.example.com/api/orders/${i}?page=2`,
        resource_duration_ms: 120 + i,
      } as any);
    }

    const before = sent.length;
    window.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    const exitBodies = sent.slice(before);
    const replay = exitBodies.filter((b) => b.body.includes('"replay"'));
    expect(replay.length).toBeGreaterThan(0);
    for (const b of replay) expect(b.via).not.toBe('plain');
    if (interval === undefined) {
      // At 30 seconds nothing closed the segment before the page did, so
      // the close carries nearly all of it: this is the case to check.
      expect(replayStamps(replay).length).toBeGreaterThanOrEqual(100);
      expect(replay.reduce((n, b) => n + b.body.length, 0)).toBeGreaterThan(40_000);
    }

    // Every event recorded since the last segment left, in order, either
    // in a segment sent earlier or at the close.
    const all = replayStamps(sent);
    expect(all.filter((t) => stamps.includes(t))).toEqual(stamps);
  });
});
