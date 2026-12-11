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
 * When a replay segment is sent. Each segment is one upload and one
 * stored object, so the interval sets the cost of a recording, and
 * the size limit and the early send after a problem set what a
 * closed or crashed page loses.
 */

const FULL_SNAPSHOT = 2;
const INCREMENTAL_SNAPSHOT = 3;
const META = 4;

let emit: (e: eventWithTime) => void = () => {};
let snapshotsTaken = 0;

vi.mock('rrweb', () => ({
  get record() {
    const fn: any = (opts: any) => {
      emit = opts.emit;
      return () => {};
    };
    fn.takeFullSnapshot = () => {
      snapshotsTaken++;
      emit(fullSnapshot(Date.now()));
    };
    fn.mirror = { getNode: () => null, getId: () => -1 };
    return fn;
  },
}));

const enqueued: any[] = [];
let exitFlushHook: (() => void) | null = null;

vi.mock('../core/transport', () => ({
  onPageExit: () => () => {},
  enqueue: (key: string, payload: any, bytesHint?: number) =>
    enqueued.push({ key, payload, bytesHint }),
  isServerRateLimited: () => false,
  setReplayDropHandler: () => {},
  setExitFlushHook: (fn: (() => void) | null) => {
    exitFlushHook = fn;
  },
}));

let segmentSeq = 0;
let sessionId = 'session-1';
vi.mock('../core/session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/session')>()),
  getSessionId: () => sessionId,
  nextReplaySegmentIndex: () => segmentSeq++,
  isReplaySampled: () => true,
}));

const warnings: string[] = [];
vi.mock('../core/log', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/log')>()),
  sdkWarn: (m: string) => warnings.push(m),
}));

const config: Record<string, unknown> = {};
vi.mock('../core/config', () => ({ getConfig: () => config }));

function fullSnapshot(ts: number): eventWithTime {
  return {
    type: FULL_SNAPSHOT,
    data: { node: { id: 1 }, initialOffset: {} },
    timestamp: ts,
  } as unknown as eventWithTime;
}

function incremental(ts: number): eventWithTime {
  return {
    type: INCREMENTAL_SNAPSHOT,
    data: { source: 0, adds: [] },
    timestamp: ts,
  } as unknown as eventWithTime;
}

function sentEvents(): eventWithTime[] {
  return enqueued.flatMap((e) => e.payload.events as eventWithTime[]);
}

let recorder: typeof import('./recorder');
let signal: typeof import('../core/replay-signal');

async function start(extra: Record<string, unknown> = {}) {
  for (const k of Object.keys(config)) delete config[k];
  Object.assign(config, {
    instanceId: 'inst',
    apiKey: 'key',
    endpoint: 'https://localhost',
    service: 'test',
    ...extra,
  });
  recorder = await import('./recorder');
  signal = await import('../core/replay-signal');
  await recorder.initReplay();
  // The recording opens on a snapshot, which the recorder sends
  // 200 ms after it starts. Start every test after that send, from
  // an empty buffer.
  emit(fullSnapshot(Date.now()));
  vi.advanceTimersByTime(200);
  expect(enqueued).toHaveLength(1);
  enqueued.length = 0;
}

/**
 * Incremental events wait in a short batch before they reach the
 * segment; let that batch drain.
 */
function drainBatch() {
  vi.advanceTimersByTime(20);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  enqueued.length = 0;
  warnings.length = 0;
  segmentSeq = 0;
  sessionId = 'session-1';
  snapshotsTaken = 0;
  exitFlushHook = null;
  (globalThis as any).requestIdleCallback = undefined;
});

afterEach(() => {
  recorder?.stopReplay();
  vi.useRealTimers();
});

describe('replay flush interval', () => {
  it('holds a segment open for 30 seconds by default', async () => {
    await start();
    emit(incremental(Date.now()));
    drainBatch();

    vi.advanceTimersByTime(30_000 - 10);
    expect(enqueued).toHaveLength(0);

    vi.advanceTimersByTime(10);
    expect(enqueued).toHaveLength(1);
  });

  it('puts 30 seconds of steady activity in one segment, not six', async () => {
    await start();
    for (let i = 0; i < 30; i++) {
      emit(incremental(Date.now()));
      vi.advanceTimersByTime(1_000);
    }
    drainBatch();
    expect(enqueued).toHaveLength(1);
    expect(sentEvents()).toHaveLength(30);
  });

  it('uses the configured interval', async () => {
    await start({ replayFlushIntervalMs: 10_000 });
    emit(incremental(Date.now()));
    drainBatch();

    vi.advanceTimersByTime(10_000 - 10);
    expect(enqueued).toHaveLength(0);
    vi.advanceTimersByTime(10);
    expect(enqueued).toHaveLength(1);
    expect(warnings).toHaveLength(0);
  });

  it('keeps the old 5 second interval for a page that sets it', async () => {
    await start({ replayFlushIntervalMs: 5_000 });
    for (let i = 0; i < 30; i++) {
      emit(incremental(Date.now()));
      vi.advanceTimersByTime(1_000);
    }
    // A segment every 5 seconds or so, against one at 30 seconds.
    expect(enqueued.length).toBeGreaterThanOrEqual(5);
    exitFlushHook!();
    expect(sentEvents()).toHaveLength(30);
  });

  it.each([
    [0, 30_000],
    [-1, 30_000],
    [Number.NaN, 30_000],
    [Number.POSITIVE_INFINITY, 30_000],
    ['30000', 30_000],
    [10, 1_000],
    [10_000_000, 120_000],
  ])(
    'uses %s as %s and warns once',
    async (configured, expected) => {
      await start({ replayFlushIntervalMs: configured });
      expect(recorder.replayFlushInterval()).toBe(expected);
      expect(recorder.replayFlushInterval()).toBe(expected);
      expect(warnings).toHaveLength(1);
    },
  );

  it('takes the bounds themselves without a warning', async () => {
    await start({ replayFlushIntervalMs: 1_000 });
    expect(recorder.replayFlushInterval()).toBe(1_000);
    config.replayFlushIntervalMs = 120_000;
    expect(recorder.replayFlushInterval()).toBe(120_000);
    expect(warnings).toHaveLength(0);
  });
});

describe('segment limits under a long interval', () => {
  it('still closes a segment at the size limit at once', async () => {
    await start();
    // Bigger than the segment limit, so it must not wait for the
    // timer: the open segment is what a closing page can still send.
    emit({
      type: META,
      data: { href: 'x'.repeat(80_000) },
      timestamp: Date.now(),
    } as unknown as eventWithTime);
    expect(enqueued).toHaveLength(1);
  });

  it('still closes a segment at 200 events at once', async () => {
    await start();
    for (let i = 0; i < 200; i++) emit(incremental(Date.now()));
    drainBatch();
    expect(enqueued).toHaveLength(1);
    expect(enqueued[0].payload.events).toHaveLength(200);
  });

  it('sends the open segment when the page goes away, whatever the timer', async () => {
    await start();
    emit(incremental(Date.now()));
    vi.advanceTimersByTime(20_000);
    expect(enqueued).toHaveLength(0);

    exitFlushHook!();
    expect(enqueued).toHaveLength(1);
    expect(sentEvents()).toHaveLength(1);
  });

  it('numbers segments without a gap when the interval changes', async () => {
    await start({ replayFlushIntervalMs: 5_000 });
    emit(incremental(Date.now()));
    vi.advanceTimersByTime(5_100);
    config.replayFlushIntervalMs = 30_000;
    emit(incremental(Date.now()));
    vi.advanceTimersByTime(30_100);
    expect(enqueued.map((e) => e.payload.segment_index)).toEqual([
      enqueued[0].payload.segment_index,
      enqueued[0].payload.segment_index + 1,
    ]);
  });
});

describe('early send after a problem', () => {
  it('sends the open segment a second after a problem', async () => {
    await start();
    emit(incremental(Date.now()));
    vi.advanceTimersByTime(2_000);

    signal.signalReplayProblem();
    // What the page shows right after the problem goes in too.
    emit(incremental(Date.now()));
    vi.advanceTimersByTime(999);
    expect(enqueued).toHaveLength(0);

    vi.advanceTimersByTime(1);
    expect(enqueued).toHaveLength(1);
    expect(sentEvents()).toHaveLength(2);
  });

  it('goes back to the normal interval after the early send', async () => {
    await start();
    emit(incremental(Date.now()));
    signal.signalReplayProblem();
    vi.advanceTimersByTime(1_000);
    expect(enqueued).toHaveLength(1);

    emit(incremental(Date.now()));
    drainBatch();
    vi.advanceTimersByTime(30_000 - 10);
    expect(enqueued).toHaveLength(1);
    vi.advanceTimersByTime(10);
    expect(enqueued).toHaveLength(2);
  });

  it('sends early at most every 5 seconds when problems repeat', async () => {
    await start();
    // A page that throws every 100 ms for 20 seconds.
    for (let i = 0; i < 200; i++) {
      emit(incremental(Date.now()));
      signal.signalReplayProblem();
      vi.advanceTimersByTime(100);
    }
    // One send per 5 second gap, never more.
    expect(enqueued.length).toBeGreaterThanOrEqual(3);
    expect(enqueued.length).toBeLessThanOrEqual(4);
    expect(sentEvents()).toHaveLength(
      200 - countUnsent(),
    );
  });

  it('loses no event and keeps the order through early sends', async () => {
    await start();
    const sent: number[] = [];
    for (let i = 0; i < 100; i++) {
      const e = incremental(1_000 + i);
      emit(e);
      sent.push(e.timestamp);
      if (i % 7 === 0) signal.signalReplayProblem();
      vi.advanceTimersByTime(300);
    }
    exitFlushHook!();
    expect(sentEvents().map((e) => e.timestamp)).toEqual(sent);
  });

  it('does nothing when replay is not recording', async () => {
    await start();
    recorder.stopReplay();
    expect(() => signal.signalReplayProblem()).not.toThrow();
    vi.advanceTimersByTime(60_000);
    expect(enqueued).toHaveLength(0);
  });

  it('allows an early send right after replay starts again', async () => {
    await start();
    emit(incremental(Date.now()));
    signal.signalReplayProblem();
    vi.advanceTimersByTime(1_000);
    expect(enqueued).toHaveLength(1);

    recorder.stopReplay();
    await recorder.initReplay();
    emit(incremental(Date.now()));
    signal.signalReplayProblem();
    vi.advanceTimersByTime(1_000);
    expect(enqueued.length).toBeGreaterThanOrEqual(2);
  });
});

/** Events still in the open segment: what an exit send would add. */
function countUnsent(): number {
  const before = enqueued.length;
  exitFlushHook!();
  const unsent = enqueued
    .slice(before)
    .reduce((n, e) => n + e.payload.events.length, 0);
  enqueued.splice(before);
  return unsent;
}

describe('a session change under an open segment', () => {
  it('sends the old segment and starts the new session on a snapshot', async () => {
    await start();
    emit(incremental(1_000));
    drainBatch();
    // The 4 hour cap gives a new session id while the segment is open.
    sessionId = 'session-2';
    emit(incremental(2_000));
    drainBatch();
    vi.advanceTimersByTime(30_100);

    const old = enqueued.filter((e) => e.payload.session_id === 'session-1');
    const next = enqueued.filter((e) => e.payload.session_id === 'session-2');
    expect(old).toHaveLength(1);
    expect(old[0].payload.events.map((e: any) => e.timestamp)).toEqual([1_000]);
    // The new session opens on a full snapshot, not on a bare change.
    expect(snapshotsTaken).toBe(1);
    expect(next.flatMap((e) => e.payload.events).some((e: any) => e.type === FULL_SNAPSHOT)).toBe(true);
  });

  it('sends the old segment at once, not after the interval', async () => {
    await start();
    emit(incremental(1_000));
    drainBatch();
    sessionId = 'session-2';
    emit(incremental(2_000));
    drainBatch();
    expect(enqueued.filter((e) => e.payload.session_id === 'session-1')).toHaveLength(1);
  });
});
