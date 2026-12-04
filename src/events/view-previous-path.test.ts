import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Each view names the page it was reached from (view_previous_path), so
 * the moves between pages can be counted from each view alone, without
 * the other views of its session.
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


function go(path: string, at: number) {
  vi.setSystemTime(at);
  history.pushState({}, '', path);
}

function viewsOf(path: string) {
  return sent.filter((e) => e.data.view_url_path === path);
}

/** A page load of the same tab: the modules start again, sessionStorage stays. */
async function reload(path: string, at: number) {
  view.destroyViews();
  session.destroySessionListeners();
  vi.setSystemTime(at);
  history.replaceState({}, '', path);
  vi.resetModules();
  session = await import('../core/session');
  session._resetSessionModule();
  session.touchSession();
  session.initSessionListeners();
  view = await import('./view');
  view.initViews((data, sid) => sent.push({ data, sid }), (loc) => loc.href);
}

describe('view_previous_path', () => {
  it('names the view before in the tab', () => {
    const first = sent[0].data;
    expect(first.view_previous_path).toBe('');
    go('/products', T0 + 10_000);
    go('/cart', T0 + 20_000);
    expect(viewsOf('/products')[0].data.view_previous_path).toBe(first.view_url_path);
    expect(viewsOf('/cart')[0].data.view_previous_path).toBe('/products');
  });

  it('is on every update of the view', () => {
    go('/products', T0 + 10_000);
    vi.advanceTimersByTime(30_000);
    go('/cart', T0 + 50_000);
    const updates = viewsOf('/products');
    expect(updates.length).toBeGreaterThan(1);
    for (const u of updates) {
      expect(u.data.view_previous_path).toBe(sent[0].data.view_url_path);
    }
  });

  it('outlives a page load of the tab', async () => {
    go('/products', T0 + 10_000);
    await reload('/checkout', T0 + 20_000);
    expect(viewsOf('/checkout')[0].data.view_previous_path).toBe('/products');
  });

  it('starts again with a new session', () => {
    go('/products', T0 + 10_000);
    const first = session.getSessionId();
    vi.setSystemTime(T0 + 10_000 + session.SESSION_TIMEOUT_MS + MIN);
    session.touchSession();
    expect(session.getSessionId()).not.toBe(first);
    const fresh = sent.filter((e) => e.sid === session.getSessionId());
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh[0].data.view_previous_path).toBe('');
  });
});
