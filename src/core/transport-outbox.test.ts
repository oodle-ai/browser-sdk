import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { OutboxRecord } from './outbox';

vi.mock('./config', () => ({
  getConfig: () => ({
    instanceId: 'inst',
    apiKey: 'key',
    endpoint: 'https://localhost',
    flushIntervalMs: 5000,
  }),
}));

vi.mock('./tags', () => ({ getTags: () => ({}) }));

vi.mock('./telemetry', () => ({
  incrTelemetry: () => {},
}));

// Uncompressed bodies keep sizes predictable: a body's
// size is its envelope's length.
vi.mock('./worker', () => ({
  compressString: async () => null,
  compressSyncString: () => null,
}));

/** Bigger than the keepalive quota, so it can only go as a plain fetch. */
const BIG = 70_000;

let status = 200;
let bodies: string[] = [];
let records: Map<string, OutboxRecord>;

function segment(index: number, size = BIG) {
  return {
    session_id: 's1',
    tab_id: 'tab-0001',
    segment_index: index,
    events: ['x'.repeat(size)],
  };
}

/** Lets the sends and the store writes in progress finish. */
async function settle() {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

describe('transport and the replay outbox', () => {
  let transport: typeof import('./transport');

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    status = 200;
    bodies = [];
    records = new Map();
    sessionStorage.clear();
    (globalThis as any).fetch = vi.fn(async (_url: string, opts: any) => {
      bodies.push(String(opts.body));
      return {
        ok: status >= 200 && status < 300,
        status,
        headers: { get: () => null },
      };
    });
    (navigator as any).sendBeacon = vi.fn(() => true);
    const outbox = await import('./outbox');
    outbox._setOutboxStore({
      put: async (r) => {
        records.set(r.key, { ...r });
      },
      delete: async (k) => {
        records.delete(k);
      },
      getAll: async () => [...records.values()].map((r) => ({ ...r })),
    });
    transport = await import('./transport');
    transport.initTransportListeners();
  });

  afterEach(() => {
    transport.destroyTransportListeners();
    vi.useRealTimers();
  });

  it('keeps a copy of a big segment until the server accepts it', async () => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    const plain = (globalThis as any).fetch;
    (globalThis as any).fetch = vi.fn(async (u: string, o: any) => {
      await held;
      return plain(u, o);
    });
    const delivered = vi.fn();

    transport.enqueue('replay', segment(0), BIG, delivered);
    await settle();

    // Sent at once, not after the debounce, with a copy kept.
    expect((globalThis as any).fetch).toHaveBeenCalledTimes(1);
    expect([...records.keys()]).toEqual(['s1|tab-0001|0-0']);
    expect(delivered).not.toHaveBeenCalled();

    release();
    await settle();
    expect(records.size).toBe(0);
    expect(delivered).toHaveBeenCalledTimes(1);
  });

  it('runs the delivery callback of a small send', async () => {
    const delivered = vi.fn();
    transport.enqueue('replay', segment(0, 100), 100, delivered);
    transport.flushAll();
    await settle();
    expect(delivered).toHaveBeenCalledTimes(1);
    expect(records.size).toBe(0);
  });

  it('re-bases and drops the copy when the server refuses a segment', async () => {
    status = 400;
    const dropped = vi.fn();
    transport.setReplayDropHandler(dropped);
    const delivered = vi.fn();

    transport.enqueue('replay', segment(0), BIG, delivered);
    await settle();

    expect(dropped).toHaveBeenCalledTimes(1);
    expect(delivered).not.toHaveBeenCalled();
    expect(records.size).toBe(0);
  });

  it('keeps the copy while the server cannot take a segment now', async () => {
    status = 503;
    const delivered = vi.fn();

    transport.enqueue('replay', segment(0), BIG, delivered);
    await settle();

    expect(delivered).not.toHaveBeenCalled();
    expect(records.size).toBe(1);
  });

  it('copies a big segment to sessionStorage before the page goes', () => {
    transport.enqueue('events', { kind: 'click' });
    transport.flushAll(true);
    expect(sessionStorage.length).toBe(0);

    // The recorder hands its last segment over from the exit hook.
    transport.setExitFlushHook(() => {
      transport.enqueue('replay', segment(3), BIG);
    });
    transport.flushAll(true);
    transport.setExitFlushHook(null);

    const copy = JSON.parse(
      sessionStorage.getItem('oodle-rum-outbox:s1|tab-0001|3-3') ?? '{}',
    );
    expect(copy.envelope).toContain('"segment_index":3');
  });

  it('sends what an earlier page left, as a replay envelope', async () => {
    records.set('s1|tab-0001|5-5', {
      key: 's1|tab-0001|5-5',
      envelope: 'stored-envelope',
      endpoint: 'https://localhost',
      instanceId: 'inst',
      createdAt: Date.now() - 10 * 60_000,
      pageId: 'closed-page',
      attempts: 0,
    });

    const n = await transport.resendReplayOutbox();

    expect(n).toBe(1);
    expect(bodies).toEqual(['stored-envelope']);
    expect(records.size).toBe(0);
  });
});
