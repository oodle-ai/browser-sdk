import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const events: Record<string, unknown>[] = [];
let consoleToLogs: boolean | undefined;
let beforeSend: (() => void) | undefined;

vi.mock('../core/config', () => ({
  getConfig: () => ({
    instanceId: 'inst',
    apiKey: 'key',
    endpoint: 'https://localhost',
    service: 'test',
    consoleToLogs,
    beforeSend: (e: unknown) => {
      beforeSend?.();
      return e;
    },
  }),
}));

vi.mock('../core/session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/session')>()),
  getSessionId: () => 'session-1',
  isSessionSampled: () => true,
  incrementSessionCount: () => {},
  getSessionCounts: () => ({
    viewCount: 0,
    errorCount: 0,
    actionCount: 0,
  }),
}));

vi.mock('../core/transport', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/transport')>()),
  enqueue: (_key: string, event: Record<string, unknown>) => {
    events.push(event);
  },
  upsert: () => {},
  flushAll: () => {},
  isServerRateLimited: () => false,
}));

vi.mock('../replay/recorder', () => ({
  isReplayActive: () => false,
  hasReplayFlushed: () => false,
}));

const LEVELS = ['error', 'warn', 'info', 'log', 'debug'] as const;

describe('console levels', () => {
  let faro: typeof import('./faro');
  let privacy: typeof import('../core/privacy');
  const originals = LEVELS.map((l) => console[l]);
  const printed: string[] = [];

  beforeEach(async () => {
    vi.resetModules();
    events.length = 0;
    printed.length = 0;
    beforeSend = undefined;
    for (const level of LEVELS) {
      console[level] = () => {
        printed.push(level);
      };
    }
    faro = await import('./faro');
    privacy = await import('../core/privacy');
  });

  afterEach(() => {
    faro.destroyEvents();
    LEVELS.forEach((level, i) => {
      console[level] = originals[i]!;
    });
  });

  function consoleEvents() {
    return events.filter((e) => e.event_type === 'console');
  }

  function init(levels?: (typeof LEVELS)[number][]) {
    privacy.configurePrivacy(levels ? { consoleLevels: levels } : {});
    faro.initEvents();
  }

  it('records only errors and warnings by default', () => {
    init();
    for (const level of LEVELS) console[level](level);
    expect(consoleEvents().map((e) => e.console_level)).toEqual([
      'error',
      'warn',
    ]);
    expect(printed).toEqual([...LEVELS]);
  });

  it('records the levels an app lists', () => {
    init([...LEVELS]);
    for (const level of LEVELS) console[level](level);
    expect(consoleEvents().map((e) => e.console_level)).toEqual([
      ...LEVELS,
    ]);
  });

  it('keeps errors when the app logs without limit', () => {
    init([...LEVELS]);
    for (let i = 0; i < 1000; i++) console.log('noise');
    console.error('boom');
    expect(consoleEvents().at(-1)?.console_message).toBe('boom');
  });

  it('records a line once when beforeSend logs', () => {
    init([...LEVELS]);
    beforeSend = () => console.log('from beforeSend');
    console.log('line');
    expect(consoleEvents().map((e) => e.console_message)).toEqual(['line']);
  });

  it('restores console on destroy', () => {
    const before = console.log;
    init([...LEVELS]);
    expect(console.log).not.toBe(before);
    faro.destroyEvents();
    expect(console.log).toBe(before);
  });

  it('records a direct line at any level without printing it', () => {
    init([]);
    faro.recordConsole('debug', ['order', { id: 1 }]);
    expect(consoleEvents()[0]).toMatchObject({
      console_level: 'debug',
      console_message: 'order {"id":1}',
    });
    expect(printed).toEqual([]);
  });

  it('keeps the stack of a direct error', () => {
    init([]);
    faro.recordConsole('error', [
      'failed',
      { name: 'TypeError', message: 'x', stack: 'TypeError: x\n at f' },
    ]);
    expect(consoleEvents()[0]).toMatchObject({
      error_type: 'TypeError',
      error_stack: 'TypeError: x\n at f',
    });
  });
});
