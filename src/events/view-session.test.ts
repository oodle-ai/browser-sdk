import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * A view's end with the real session module: the session times out
 * while the user is away, and the user comes back much later.
 */

class MemoryStorage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  key(i: number) {
    return Array.from(this.m.keys())[i] ?? null;
  }
}
Object.defineProperty(globalThis, 'localStorage', {
  value: new MemoryStorage(),
  configurable: true,
});

vi.mock('web-vitals', () => ({
  onLCP: () => {},
  onFCP: () => {},
  onTTFB: () => {},
  onFID: () => {},
}));

const MIN = 60_000;
const T0 = Date.UTC(2026, 0, 5, 12);

let session: typeof import('../core/session');
let view: typeof import('./view');
let sent: Array<{ data: Record<string, any>; sid: string }> = [];

function setVisibility(state: 'visible' | 'hidden', at: number) {
  vi.setSystemTime(at);
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
  localStorage.clear();
  sessionStorage.clear();
  sent = [];
  vi.resetModules();
  session = await import('../core/session');
  session._resetSessionModule();
  session.touchSession();
  session.initSessionListeners();
  view = await import('./view');
  // A view that starts at T0, as a route change does.
  vi.spyOn(performance, 'timeOrigin', 'get').mockReturnValue(T0);
  view.initViews((data, sid) => sent.push({ data, sid }), (loc) => loc.href);
});

afterEach(() => {
  view.destroyViews();
  session.destroySessionListeners();
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('a view whose session times out', () => {
  it('ends at the hide when the user left the tab', () => {
    const first = session.getSessionId();
    const id = view.currentViewId();
    vi.setSystemTime(T0 + 30_000);
    session.touchSession();
    setVisibility('hidden', T0 + 40_000);
    setVisibility('visible', T0 + 51 * MIN);
    session.touchSession();
    expect(session.getSessionId()).not.toBe(first);

    const mine = sent.filter((e) => e.data.view_id === id);
    const end = mine.at(-1)!;
    expect(end.sid).toBe(first);
    expect(end.data.view_is_active).toBe(0);
    expect(end.data.view_time_spent_ms).toBe(40_000);
    expect(mine.every((e) => Date.parse(e.data.timestamp) <= T0 + 40_000)).toBe(true);
    expect(sent.at(-1)!.sid).toBe(session.getSessionId());
  });

  it('ends at the session timeout when the tab stayed visible', () => {
    // A computer that sleeps runs no timers, so a visible tab does not
    // keep its session going.
    const first = session.getSessionId();
    const id = view.currentViewId();
    vi.setSystemTime(T0 + 30_000);
    session.touchSession();
    vi.setSystemTime(T0 + 51 * MIN);
    session.touchSession();
    expect(session.getSessionId()).not.toBe(first);

    const end = sent.filter((e) => e.data.view_id === id).at(-1)!;
    expect(end.sid).toBe(first);
    expect(end.data.view_time_spent_ms).toBe(30_000 + session.SESSION_TIMEOUT_MS);
  });
});
