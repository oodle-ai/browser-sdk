import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

/**
 * Each request names the device clock when it goes out (`sent_at`), so
 * the receiver can move the events of a device whose clock is wrong.
 */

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

const T0 = Date.UTC(2026, 0, 5, 12);

let urls: string[] = [];
let status = 200;

function sentAt(url: string): number {
  return Number(new URL(url).searchParams.get('sent_at'));
}

describe('sent_at', () => {
  let transport: typeof import('./transport');

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(T0);
    vi.resetModules();
    urls = [];
    status = 200;
    (globalThis as any).fetch = vi.fn(async (url: string) => {
      urls.push(url);
      return { ok: status < 400, status, headers: { get: () => null } };
    });
    (navigator as any).sendBeacon = vi.fn((url: string) => {
      urls.push(url);
      return true;
    });
    transport = await import('./transport');
    transport.initTransportListeners();
  });

  afterEach(() => {
    transport.destroyTransportListeners();
    vi.useRealTimers();
  });

  it('is the clock when a request goes out', async () => {
    transport.enqueue('events', { kind: 'click' });
    vi.setSystemTime(T0 + 7_000);
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(0);
    expect(urls.length).toBeGreaterThan(0);
    expect(sentAt(urls[0])).toBe(T0 + 7_000);
  });

  it('is on a beacon sent as the page closes', async () => {
    transport.enqueue('events', { kind: 'click' });
    window.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(0);
    const beacon = urls.find((u) => u.includes('api_key='));
    expect(beacon).toBeDefined();
    expect(new URL(beacon!).searchParams.get('api_key')).toBe('key');
    expect(sentAt(beacon!)).toBe(T0);
  });

  it('is the clock of the retry, not of the first try', async () => {
    status = 503;
    transport.enqueue('events', { kind: 'click' });
    transport.flushAll();
    await vi.advanceTimersByTimeAsync(0);
    status = 200;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(urls.length).toBeGreaterThan(1);
    const last = urls.at(-1)!;
    expect(sentAt(last)).toBeGreaterThan(sentAt(urls[0]));
    expect(new URL(last).searchParams.getAll('sent_at')).toHaveLength(1);
  });
});
