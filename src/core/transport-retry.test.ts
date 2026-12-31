import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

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

vi.mock('./worker', () => ({
  compressString: async () => null,
  compressSyncString: () => null,
}));

/** What the server does with one request: a status, or no answer. */
type Reply = number | 'stall';

const RECEIVER_READ_TIMEOUT_MS = 60_000;

let replies: Reply[] = [];
let bodies: string[] = [];

/** Like the browser: a request with no answer ends only on abort. */
function fakeFetch(_url: string, opts: RequestInit) {
  bodies.push(String(opts.body));
  const reply = replies.shift() ?? 202;
  if (reply !== 'stall') {
    return Promise.resolve({
      ok: reply < 300,
      status: reply,
      headers: { get: () => null },
    });
  }
  return new Promise((_resolve, reject) => {
    opts.signal?.addEventListener('abort', () =>
      reject(new DOMException('Aborted', 'AbortError')),
    );
  });
}

function sendsOf(text: string): number {
  return bodies.filter((b) => b.includes(text)).length;
}

describe('transport retries', () => {
  let transport: typeof import('./transport');

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    replies = [];
    bodies = [];
    vi.stubGlobal('fetch', vi.fn(fakeFetch));
    transport = await import('./transport');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it.each([408, 429, 500, 502])(
    'sends the same body again after a %i',
    async (status) => {
      replies = [status, status, 202];
      transport.enqueue('events', { kind: 'click' });
      transport.flushAll();
      await vi.advanceTimersByTimeAsync(30_000);

      // The first send, a retry that fails, a retry that succeeds.
      expect(bodies).toHaveLength(3);
      expect(new Set(bodies).size).toBe(1);
    },
  );

  it.each([202, 400, 401, 413])(
    'does not send again after a %i',
    async (status) => {
      replies = [status];
      transport.enqueue('events', { kind: 'click' });
      transport.flushAll();
      await vi.advanceTimersByTimeAsync(120_000);

      expect(bodies).toHaveLength(1);
    },
  );

  it('ends a stalled upload before the receiver does, and sends it again', async () => {
    replies = ['stall'];
    transport.enqueue('events', { kind: 'click' });
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(bodies).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(
      RECEIVER_READ_TIMEOUT_MS - 30_000,
    );
    expect(bodies).toHaveLength(2);
    expect(bodies[1]).toBe(bodies[0]);
  });

  it('lets the waiting uploads go when a large one stalls', async () => {
    // Larger than MAX_ONGOING_BYTES, so it blocks every other send.
    replies = ['stall'];
    transport.enqueue(
      'replay',
      { segment_index: 0, events: 'x'.repeat(200_000) },
      200_000,
    );
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(0);
    transport.enqueue('events', { kind: 'click' });
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(sendsOf('click')).toBe(0);

    await vi.advanceTimersByTimeAsync(
      RECEIVER_READ_TIMEOUT_MS - 30_000,
    );
    expect(sendsOf('click')).toBe(1);
    expect(sendsOf('segment_index')).toBe(2);
  });

  it('stops after five retries when every upload stalls', async () => {
    replies = Array(20).fill('stall');
    transport.enqueue('events', { kind: 'click' });
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(20 * 60_000);

    expect(bodies).toHaveLength(6);
  });
});
