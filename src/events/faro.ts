import { getConfig } from '../core/config';
import type {
  NetworkBodiesConfig,
  NetworkCapture,
  RumEvent,
  NetworkHeadersConfig,
} from '../core/config';
import {
  getSessionId,
  getTabId,
  claimSessionStart,
  generateId,
  incrementSessionCount,
  getSessionCounts,
  isSessionSampled,
} from '../core/session';
import { requestStarted, requestEnded } from '../core/activity';
import {
  initViews,
  destroyViews,
  countInView,
  currentViewId,
  ensureView,
} from './view';
import {
  initActions,
  destroyActions,
  countInAction,
  currentActionId,
} from './action';
import {
  getUserId,
  getUserName,
  getUserEmail,
  getUserStatus,
} from '../core/user';
import { getFeatureFlags } from '../core/flags';
import {
  enqueue,
  upsert,
  flushAll,
  isServerRateLimited,
} from '../core/transport';
import { estimateJsonBytes } from '../core/size';
import {
  makeHeaderMatcher,
  makeKeyMatcher,
  redactBody,
  type NameMatcher,
} from '../core/redact';
import { ORIGINAL, sdkWarn } from '../core/log';
import {
  consoleLevels,
  type ConsoleLevel,
  maskPath,
  sanitizeMessage,
  sanitizeReferrer,
  sanitizeResourceUrl,
  sanitizeStack,
  sendUserAgent,
  userFields,
} from '../core/privacy';
import { tryConsume } from '../core/rate-limiter';
import { incrTelemetry } from '../core/telemetry';
import {
  getActiveTraceContext,
} from '../core/otel-bridge';
import {
  isReplayActive,
  hasReplayFlushed,
} from '../replay/recorder';

let teardownFns: Array<() => void> = [];

let cachedContext: {
  device_type: string;
  browser_name: string;
  browser_version: string;
  os_name: string;
  os_version: string;
  user_agent: string;
  language: string;
} | null = null;

/**
 * Types a runaway page can emit faster than we want to ship.
 *
 * `visibility` is deliberately absent: tab switches happen at
 * human speed, so the bucket protects nothing, and dropping
 * one is not a lost sample among thousands — it orphans the
 * `tab_hidden` it was meant to close and a replay then shows
 * the user as away while they were working.
 */
const RATE_LIMITED_TYPES = [
  'error',
  'action',
  'console',
  'resource',
];

function isRateLimited(
  eventType: string,
  data: Record<string, unknown>,
): boolean {
  if (
    !RATE_LIMITED_TYPES.includes(eventType)
  ) {
    return false;
  }
  if (isServerRateLimited(eventType)) {
    incrTelemetry('events_rate_limited');
    return true;
  }
  // An app can log without limit at these levels. A bucket of
  // their own keeps them from pushing out errors and warnings.
  const bucket =
    eventType === 'console' &&
    data.console_level !== 'error' &&
    data.console_level !== 'warn'
      ? 'console_verbose'
      : eventType;
  if (!tryConsume(bucket)) {
    incrTelemetry('events_rate_limited');
    return true;
  }
  return false;
}

/**
 * The page URL without its query string, except for the
 * parameters in `viewUrlQueryParams`. Those stay, so that a
 * view records the page state the app keeps in the URL (for
 * example the record that a drawer shows).
 */
export function viewUrl(
  location: Pick<Location, 'origin' | 'pathname' | 'search'>,
  keep: readonly string[] | undefined,
): string {
  const base = location.origin + maskPath(location.pathname);
  // setConfig() already normalizes the option. Check again here,
  // because this runs for every event and must never throw.
  if (
    !Array.isArray(keep) ||
    keep.length === 0 ||
    !location.search
  ) {
    return base;
  }
  const params = new URLSearchParams(location.search);
  const kept = new URLSearchParams();
  params.forEach((value, name) => {
    if (keep.includes(name)) kept.append(name, value);
  });
  const query = kept.toString();
  return query ? base + '?' + query : base;
}

function ensureCachedContext() {
  if (!cachedContext) {
    const ua = navigator.userAgent;
    cachedContext = {
      device_type: getDeviceType(ua),
      browser_name: getBrowserName(ua),
      browser_version: getBrowserVersion(ua),
      os_name: getOSName(ua),
      os_version: getOSVersion(ua),
      user_agent: ua,
      language: navigator.language,
    };
  }
}

function connectionType(): string {
  const c = (navigator as any).connection;
  return typeof c?.effectiveType === 'string' ? c.effectiveType : '';
}

function baseContext(sessionId?: string): Record<string, unknown> {
  ensureCachedContext();
  const counts = getSessionCounts();
  const flags = getFeatureFlags();
  const config = getConfig();
  const sid = sessionId ?? getSessionId();
  const ctx: Record<string, unknown> = {
    event_id: generateId(),
    session_id: sid,
    tab_id: getTabId(),
    view_id: currentViewId(),
    action_id: currentActionId(),
    ...userFields(
      getUserId(),
      getUserName(),
      getUserEmail(),
    ),
    user_status: getUserStatus(),
    service: config.service,
    env: config.env ?? '',
    version: config.version ?? '',
    timestamp: new Date().toISOString(),
    view_url: viewUrl(
      window.location,
      config.viewUrlQueryParams,
    ),
    view_url_host: window.location.hostname,
    view_url_path: maskPath(window.location.pathname),
    referrer_url: sanitizeReferrer(document.referrer),
    device_type: cachedContext!.device_type,
    browser_name: cachedContext!.browser_name,
    browser_version: cachedContext!.browser_version,
    os_name: cachedContext!.os_name,
    os_version: cachedContext!.os_version,
    user_agent: sendUserAgent()
      ? cachedContext!.user_agent
      : '',
    language: cachedContext!.language,
    session_view_count: counts.viewCount,
    session_error_count: counts.errorCount,
    session_action_count: counts.actionCount,
    replay_id:
      isReplayActive() && hasReplayFlushed() ? sid : '',
  };
  if (Object.keys(flags).length > 0) {
    ctx.feature_flags = flags;
  }
  return ctx;
}

function scheduleIdleWork(fn: () => void) {
  if (typeof requestIdleCallback !== 'undefined') {
    requestIdleCallback(fn, { timeout: 1000 });
  } else {
    setTimeout(fn, 0);
  }
}

const EVENTS_BATCH_KEY = 'events';

/** Fields beforeSend cannot change: the event's identity. */
const FIXED_FIELDS = ['session_id', 'event_type', 'timestamp'];
let warnedBeforeSend = false;

/**
 * Runs the app's `beforeSend` on a finished event. Returns
 * the event to send, or null to drop it. Fails closed: an
 * event whose hook throws is dropped, because the hook may
 * exist to remove something that must not be sent.
 */
function applyBeforeSend(
  event: Record<string, unknown>,
): Record<string, unknown> | null {
  const hook = getConfig().beforeSend;
  if (typeof hook !== 'function') return event;
  const fixed: Record<string, unknown> = {};
  for (const f of FIXED_FIELDS) fixed[f] = event[f];
  try {
    const r = hook(event as RumEvent);
    if (r === null || r === false) return null;
    if (isThenable(r)) {
      throw new Error('it returned a promise; it must be synchronous');
    }
    // A copy, so a frozen object returned by the hook works.
    const base =
      r && typeof r === 'object'
        ? (r as Record<string, unknown>)
        : event;
    return { ...base, ...fixed };
  } catch (e) {
    if (!warnedBeforeSend) {
      warnedBeforeSend = true;
      sdkWarn(
        'beforeSend failed. Events are dropped until it is' +
          ` fixed: ${String(e)}`,
      );
    }
    return null;
  }
}

/**
 * Marks the first event of a session. Readers count sessions
 * from this flag; it does not depend on which kind of event
 * comes first, or on a view being sent at all.
 */
function markSessionStart(event: Record<string, unknown>) {
  if (claimSessionStart()) event.session_is_new = 1;
}

function emitEvent(
  buildData: () => Record<string, unknown>,
) {
  // An expired session records nothing until user activity
  // starts the next one (see core/session).
  if (!getSessionId()) return;
  if (!isSessionSampled()) return;
  if (isServerRateLimited('events')) return;
  // The page loaded while the session was expired; the user
  // acted since, so the view starts now.
  ensureView();
  const data = buildData();
  const eventType =
    data.event_type as string;
  if (isRateLimited(eventType, data)) return;
  if (eventType === 'resource') applyNetworkHook(data);
  // Counted before the context is built, as before
  // beforeSend existed, so the session counts on an event
  // include it. An event beforeSend drops still happened, so
  // it still counts.
  incrementSessionCount(eventType);
  countInView(data);
  countInAction(data);
  const built = { ...baseContext(), ...data };
  markSessionStart(built);
  const event = applyBeforeSend(built);
  if (!event) return;
  enqueue(EVENTS_BATCH_KEY, event);
}

function emitEventDeferred(
  buildData: () => Record<string, unknown>,
) {
  scheduleIdleWork(() =>
    emitEvent(buildData),
  );
}

/**
 * Sends one update of a view. Each update is its own event:
 * readers keep the highest `view_update_seq` per view, and the
 * first update is what counts the view. Collapsing updates in
 * the batch would drop that first one.
 */
function emitViewUpdate(
  data: Record<string, unknown>,
  sessionId: string,
) {
  if (!isSessionSampled()) return;
  if (isServerRateLimited('events')) return;
  if (data.view_update_seq === 1) {
    incrementSessionCount('view');
  }
  // The view's own session, not the live one: the last
  // update of a view can be sent after the session renewed.
  const built: Record<string, unknown> = {
    ...baseContext(sessionId),
    ...data,
    action_id: '',
    connection_type: connectionType(),
    screen_width: typeof screen !== 'undefined' ? screen.width : 0,
    screen_height: typeof screen !== 'undefined' ? screen.height : 0,
  };
  if (data.view_update_seq === 1) built.view_is_new = 1;
  if (sessionId === getSessionId()) markSessionStart(built);
  const event = applyBeforeSend(built);
  if (!event) return;
  // One row per view per batch: updates queued since the last
  // send collapse into the latest. The flags that count the
  // view and the session move onto it.
  upsert(
    EVENTS_BATCH_KEY,
    'view:' + String(data.view_id),
    event,
    (prev, next) => {
      const merged = { ...next } as Record<string, unknown>;
      const p = prev as Record<string, unknown>;
      if (p.view_is_new === 1) merged.view_is_new = 1;
      if (p.session_is_new === 1) merged.session_is_new = 1;
      return merged as typeof next;
    },
  );
}

function emitAction(data: Record<string, unknown>) {
  emitEvent(() => data);
}

export function initEvents() {
  initViews(emitViewUpdate, (loc) =>
    viewUrl(loc, getConfig().viewUrlQueryParams),
  );
  initActions(emitAction);
  initErrorTracking();
  initConsoleTracking();
  initResourceTracking();
  initFetchPatching();
  initXHRPatching();
  initIframePatching();
  initLongTaskTracking();
}

function initErrorTracking() {
  const onError = (event: ErrorEvent) => {
    emitEvent(() => {
      const raw = event.message ?? '';
      // event.message is "Uncaught Error: msg"; the stack
      // holds the error's own message.
      const own =
        typeof event.error?.message === 'string'
          ? event.error.message
          : raw;
      return {
        event_type: 'error',
        error_message: sanitizeMessage(raw),
        error_type:
          event.error?.name ?? 'Error',
        error_stack: sanitizeStack(
          event.error?.stack ?? '',
          own,
        ),
        error_source: 'source',
        error_handling: 'unhandled',
      };
    });
  };

  const onUnhandledRejection = (
    event: PromiseRejectionEvent,
  ) => recordRejection(event.reason);

  window.addEventListener('error', onError);
  window.addEventListener(
    'unhandledrejection',
    onUnhandledRejection,
  );
  rejectionsActive = true;

  teardownFns.push(() => {
    window.removeEventListener('error', onError);
    window.removeEventListener(
      'unhandledrejection',
      onUnhandledRejection,
    );
    rejectionsActive = false;
  });
}

let rejectionsActive = false;

/**
 * Errors already recorded as rejections. zone.js can, in one
 * configuration, both call its handler slot and dispatch the
 * event to a listener it tracks, for the same rejection.
 */
const recordedRejections = new WeakSet<object>();

/**
 * Errors the app passed to console.error, already recorded as console
 * errors. zone.js logs an unhandled rejection with console.error and
 * then calls its rejection handler with the same error, so without this
 * every such rejection was counted twice.
 */
const consoleLoggedErrors = new WeakSet<object>();

function recordRejection(reason: any) {
  if (reason !== null && typeof reason === 'object') {
    if (recordedRejections.has(reason)) return;
    recordedRejections.add(reason);
    if (consoleLoggedErrors.has(reason)) return;
  }
  emitEvent(() => {
    const raw = reason?.message ?? String(reason);
    return {
      event_type: 'error',
      error_message: sanitizeMessage(raw),
      error_type: reason?.name ?? 'UnhandledRejection',
      error_stack: sanitizeStack(reason?.stack ?? '', raw),
      error_source: 'promise',
      error_handling: 'unhandled',
    };
  });
}

let zoneHooked = false;

/**
 * Records rejections of zone.js promises. Called once zone.js
 * has loaded (browser tracing).
 *
 * zone.js replaces the global Promise, and the browser fires
 * no `unhandledrejection` for a promise it did not create.
 * zone.js's own bridge to that event does not work either: by
 * default it hands the bare error to a `PromiseRejectionEvent`
 * constructor, which throws for want of a promise, and the
 * throw is swallowed. So no listener, however it was added,
 * hears about these rejections. zone.js does call the handler
 * in this slot, so the SDK wraps it.
 *
 * The native listener stays: promises zone.js does not own,
 * such as those async functions return, still fire the
 * browser's event. A rejection takes one path or the other,
 * so none is recorded twice.
 */
export function captureZoneRejections() {
  const Zone = (globalThis as any).Zone;
  if (zoneHooked || !Zone || typeof Zone.__symbol__ !== 'function') {
    return;
  }
  zoneHooked = true;
  const key = Zone.__symbol__('unhandledPromiseRejectionHandler');
  const previous = Zone[key];
  Zone[key] = function (this: unknown, e: any) {
    if (rejectionsActive) {
      try {
        // zone.js's wrapper error carries the reason in
        // `rejection` next to `promise`; with zone.js defaults
        // the handler gets the reason itself.
        recordRejection(
          e &&
            typeof e === 'object' &&
            'rejection' in e &&
            'promise' in e
            ? e.rejection
            : e,
        );
      } catch {
        // Never keep the handler the app had from running.
      }
    }
    if (typeof previous === 'function') {
      return previous.call(this, e);
    }
  };
}

function isErrorLike(
  v: unknown,
): v is { name: string; message: string } {
  return (
    v instanceof Error ||
    (typeof v === 'object' &&
      v !== null &&
      typeof (v as any).message === 'string' &&
      typeof (v as any).name === 'string' &&
      'stack' in v)
  );
}

/**
 * A console line is a message, not a payload. Anything past
 * this is truncated at the point of capture, before the
 * string is ever built in full.
 *
 * Apps log big objects. `rrweb`'s replayer, for one, warns
 * with the entire mutation it could not apply, which on a
 * large DOM stringifies to well over a megabyte. Every such
 * warning was becoming an event that got serialised, then
 * measured, then dropped by the transport for being
 * oversized — the work happening before the drop was enough
 * to take the tab down.
 */
const MAX_CONSOLE_MESSAGE_CHARS = 8_192;

function describeOversized(value: unknown): string {
  const name = Array.isArray(value)
    ? 'array'
    : ((value as { constructor?: { name?: string } })
        ?.constructor?.name ?? 'object');
  return `[${name} over ${MAX_CONSOLE_MESSAGE_CHARS} bytes omitted]`;
}

function safeStringify(value: unknown): string {
  if (typeof value === 'string') return value;
  // JSON.stringify(new Error('x')) is '{}': name, message and
  // stack are not own enumerable properties. console.error(err)
  // is the most common way apps log errors.
  if (isErrorLike(value)) {
    return value.message
      ? `${value.name}: ${value.message}`
      : value.name;
  }
  // Measure before serialising. Truncating the result still
  // means building the whole string first, and the argument
  // that motivated this — an rrweb mutation batch, logged
  // many times a second while a replay struggles — is
  // megabytes each time. `estimateJsonBytes` stops walking
  // as soon as it knows the value is over the limit.
  if (
    estimateJsonBytes(
      value,
      MAX_CONSOLE_MESSAGE_CHARS + 1,
    ) > MAX_CONSOLE_MESSAGE_CHARS
  ) {
    return describeOversized(value);
  }
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function consoleMessage(args: unknown[]): string {
  let out = '';
  for (const arg of args) {
    if (out.length >= MAX_CONSOLE_MESSAGE_CHARS) break;
    if (out) out += ' ';
    out += safeStringify(arg);
  }
  return out.length > MAX_CONSOLE_MESSAGE_CHARS
    ? out.slice(0, MAX_CONSOLE_MESSAGE_CHARS) + '… [truncated]'
    : out;
}

// Set while a console line is recorded. A beforeSend hook that
// logs would otherwise record its own line, and so on.
let recordingConsole = false;

export function recordConsole(
  level: ConsoleLevel,
  args: unknown[],
) {
  if (recordingConsole) return;
  recordingConsole = true;
  try {
    const msg = sanitizeMessage(consoleMessage(args));
    // An Error passed to console.error is the same error
    // as the thrown one: keep its type and stack, so both
    // land in one issue.
    const err =
      level === 'error' ? args.find(isErrorLike) : undefined;
    if (err && typeof err === 'object') consoleLoggedErrors.add(err);
    emitEvent(() => {
      const d: Record<string, unknown> = {
        event_type: 'console',
        console_level: level,
        console_message: msg,
      };
      if (err) {
        d.error_type = err.name;
        d.error_message = sanitizeMessage(err.message);
        d.error_stack = sanitizeStack(
          (err as any).stack ?? '',
          err.message,
        );
        d.error_source = 'console';
        d.error_handling = 'handled';
      }
      return d;
    });
  } catch {
    // Recording failed; the app's call must not fail with it.
  } finally {
    recordingConsole = false;
  }
}

function initConsoleTracking() {
  // A level that is not recorded is not wrapped either, so
  // its calls cost the app nothing.
  for (const level of consoleLevels()) {
    const original = console[level];
    const wrapper = (...args: unknown[]) => {
      recordConsole(level, args);
      // The app's own console call happens whatever the
      // recording did.
      original.apply(console, args);
    };
    // Lets SDK warnings reach the console without being
    // recorded as the app's console events.
    (wrapper as unknown as Record<string, unknown>)[ORIGINAL] =
      original;
    console[level] = wrapper;
    teardownFns.push(() => {
      console[level] = original;
    });
  }
}

/**
 * Whether this tab went hidden and never recorded coming
 * back. Per-tab and survives a reload, which is exactly the
 * lifetime of the question being asked.
 */
const RETURN_OWED_KEY = 'oodle_rum_tab_hidden';

function rememberHidden(hidden: boolean) {
  try {
    if (hidden) {
      sessionStorage.setItem(RETURN_OWED_KEY, '1');
    } else {
      sessionStorage.removeItem(RETURN_OWED_KEY);
    }
  } catch {
    // Storage unavailable; the recovery path just does not
    // fire and pairing falls back to live events only.
  }
}

function isReturnOwed(): boolean {
  try {
    return (
      sessionStorage.getItem(RETURN_OWED_KEY) === '1'
    );
  } catch {
    return false;
  }
}

/**
 * Records tab switches, so a replay can show that the user
 * left the tab and when (or whether) they came back.
 *
 * The two events carry no duration of their own: the time
 * away is the gap between a `tab_hidden` and the next
 * `tab_visible`. An unpaired hide is not evidence that the
 * user stayed away — far more often the tab died while
 * hidden — so consumers should read it as the end of what we
 * know, and everything below exists to make it rare.
 *
 * Registered from `init()` *before* `initTransportListeners`
 * rather than from `initEvents()` with the other producers.
 * Listeners fire in registration order, so going first means
 * the `tab_hidden` event is already queued when the
 * transport's own `visibilitychange` listener runs its exit
 * flush, and it leaves on that beacon. Registering later
 * would mean either losing the event whenever the tab is
 * discarded without being shown again (the case most worth
 * recording) or forcing a second beacon on every tab hide.
 * `setExitFlushHook` would also solve the ordering, but it
 * is a single slot and the replay recorder owns it.
 *
 * `tab_visible` gets its own flush because it has none of
 * that protection. The transport only flushes on the way
 * out, so a return event would otherwise sit in the batch
 * until the debounce elapsed, and the next thing to carry it
 * anywhere was the following hide's exit send: a beacon that
 * is skipped above `BEACON_MAX_BYTES`, falls back to a fetch
 * marked `keepalive: false` at exactly that size, and has no
 * retry queue behind it. Sessions came back with runs of
 * consecutive `tab_hidden` and no partner, which reads as
 * the user never returning. Flushing here instead sends it
 * while the page is alive and foregrounded, through the
 * retrying path.
 */
export function initVisibilityTracking() {
  if (typeof document === 'undefined') return;

  // A tab that is discarded or crashes while hidden never
  // sends its return, and the reload that follows fires no
  // `visibilitychange` because the page is visible from its
  // first paint. The hide would stay unclosed forever.
  //
  // `sessionStorage` survives that reload and is per-tab, so
  // a flag left behind by the dead page says a return is
  // still owed. Emitting only then keeps this off every
  // ordinary page load, which would otherwise open each
  // session with a `tab_visible` that pairs with nothing.
  if (
    document.visibilityState === 'visible' &&
    isReturnOwed()
  ) {
    rememberHidden(false);
    emitEvent(() => ({
      event_type: 'visibility',
      action_type: 'tab_visible',
    }));
  }

  // `visibilitychange` can fire without the state actually
  // changing. Coalescing here keeps the pairing clean and,
  // now that these events are outside the rate limiter,
  // bounds what a page firing the event in a loop can queue.
  let lastHidden =
    document.visibilityState === 'hidden';

  const handler = () => {
    const hidden =
      document.visibilityState === 'hidden';
    if (hidden === lastHidden) return;
    lastHidden = hidden;
    rememberHidden(hidden);
    // Synchronous: emitEvent enqueues before flushAll
    // drains, so the event is in the batch it builds.
    emitEvent(() => ({
      event_type: 'visibility',
      action_type: hidden
        ? 'tab_hidden'
        : 'tab_visible',
    }));
    if (!hidden) flushAll();
  };
  document.addEventListener(
    'visibilitychange',
    handler,
  );
  teardownFns.push(() => {
    document.removeEventListener(
      'visibilitychange',
      handler,
    );
  });
}

function isOodleInternalUrl(url: string): boolean {
  const endpoint = getConfig().endpoint;
  return url.startsWith(endpoint);
}

function initResourceTracking() {
  if (
    typeof PerformanceObserver === 'undefined'
  ) {
    return;
  }

  const observer = new PerformanceObserver(
    (list) => {
      for (const entry of list.getEntries()) {
        const res =
          entry as PerformanceResourceTiming;
        const initiator =
          res.initiatorType ?? '';

        if (
          initiator === 'fetch' ||
          initiator === 'xmlhttprequest'
        ) {
          continue;
        }

        if (isOodleInternalUrl(res.name)) {
          continue;
        }

        const url = sanitizeResourceUrl(res.name);
        const timing = resourceTimingFields(res);
        const type = resourceType(initiator, res.name);
        emitEventDeferred(
          () => ({
            event_type: 'resource',
            resource_url: url,
            resource_method: '',
            resource_duration_ms: Math.round(res.duration),
            resource_size: res.transferSize ?? 0,
            resource_type: type,
            resource_status: (res as any).responseStatus ?? 0,
            ...timing,
          }),
        );
      }
    },
  );

  observer.observe({
    type: 'resource',
    buffered: true,
  });
  teardownFns.push(() => observer.disconnect());

  if (typeof performance !== 'undefined') {
    const onBufferFull = () => {
      performance.clearResourceTimings();
    };
    performance.addEventListener(
      'resourcetimingbufferfull',
      onBufferFull,
    );
    teardownFns.push(() => {
      performance.removeEventListener(
        'resourcetimingbufferfull',
        onBufferFull,
      );
    });
  }
}

/**
 * The resource types. The browser's initiatorType says
 * which element asked (`link`, `img`, `script`), not what came
 * back, so the file extension decides when it is clearer.
 */
export function resourceType(initiator: string, url: string): string {
  if (initiator === 'xmlhttprequest') return 'xhr';
  if (initiator === 'fetch') return 'fetch';
  if (initiator === 'beacon') return 'beacon';
  let path = url;
  try {
    path = new URL(url, 'http://x').pathname;
  } catch {
    // Keep the raw string.
  }
  // The extension first: a stylesheet that loads a font or an
  // image is the initiator, not the type.
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  if (['woff', 'woff2', 'ttf', 'otf', 'eot'].includes(ext)) return 'font';
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif', 'ico', 'bmp'].includes(ext)) {
    return 'image';
  }
  if (['mp4', 'webm', 'mp3', 'ogg', 'wav', 'm4a'].includes(ext)) return 'media';
  if (['js', 'mjs', 'cjs'].includes(ext)) return 'js';
  if (ext === 'css') return 'css';
  if (initiator === 'script') return 'js';
  if (initiator === 'img' || initiator === 'image') return 'image';
  if (initiator === 'video' || initiator === 'audio') return 'media';
  if (initiator === 'link' || initiator === 'css') return 'css';
  if (initiator === 'navigation' || initiator === 'iframe') return 'document';
  return 'other';
}

/**
 * The phases of a resource's waterfall. Zero when
 * the server sends no Timing-Allow-Origin header: the browser
 * then hides the phases of a cross-origin request.
 */
export function resourceTimingFields(
  r: PerformanceResourceTiming,
): Record<string, number> {
  const d = (a: number, b: number) => (a > 0 && b > 0 && b >= a ? Math.round(b - a) : 0);
  return {
    resource_redirect_ms: d(r.redirectStart, r.redirectEnd),
    resource_dns_ms: d(r.domainLookupStart, r.domainLookupEnd),
    resource_connect_ms: d(r.connectStart, r.connectEnd),
    resource_ssl_ms: d(r.secureConnectionStart, r.connectEnd),
    resource_first_byte_ms: d(r.requestStart, r.responseStart),
    resource_download_ms: d(r.responseStart, r.responseEnd),
    resource_start_ms: Math.round(r.startTime),
    resource_encoded_size: r.encodedBodySize ?? 0,
    resource_decoded_size: r.decodedBodySize ?? 0,
    resource_render_blocking:
      (r as any).renderBlockingStatus === 'blocking' ? 1 : 0,
  };
}

/**
 * The timing entry the browser made for a fetch or XHR. It is
 * found by URL and start time, best effort: an entry appears
 * only once the body is read, and a buffer that is full has none.
 */
function timingForRequest(url: string, startPerf: number): Record<string, number> {
  try {
    const entries = performance.getEntriesByName(
      resolveUrl(url),
      'resource',
    ) as PerformanceResourceTiming[];
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i];
      if (e.startTime >= startPerf - 2) {
        return {
          ...resourceTimingFields(e),
          resource_size: e.transferSize ?? 0,
        };
      }
    }
  } catch {
    // No timing entry: the request is still sent without one.
  }
  return {};
}

function generateHexId(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) =>
      b.toString(16).padStart(2, '0'),
    )
    .join('');
}

function resolveUrl(url: string): string {
  try {
    return new URL(url, location.href).href;
  } catch {
    return url;
  }
}

function matchesUrlPattern(
  resolved: string,
  raw: string,
  patterns: (string | RegExp)[],
): boolean {
  return patterns.some((p) =>
    typeof p === 'string'
      ? resolved.startsWith(p) ||
        raw.startsWith(p)
      : p.test(resolved) || p.test(raw),
  );
}

interface UrlDecisions {
  resolved: string;
  trace: boolean;
  bodyCfg: NetworkBodiesConfig | null;
  captureHeaders: boolean;
}

function resolveUrlDecisions(
  url: string,
): UrlDecisions {
  const resolved = resolveUrl(url);
  const config = getConfig();

  let trace = false;
  const tracingUrls =
    config.allowedTracingUrls;
  if (tracingUrls && tracingUrls.length > 0) {
    trace = matchesUrlPattern(
      resolved,
      url,
      tracingUrls,
    );
  }

  let bodyCfg: NetworkBodiesConfig | null =
    null;
  const bodyConfig =
    config.forwardNetworkBodies;
  if (bodyConfig) {
    if (
      matchesUrlPattern(
        resolved,
        url,
        bodyConfig.urls,
      )
    ) {
      bodyCfg = bodyConfig;
    }
  }

  let captureHeaders = false;
  const hdrConfig =
    config.forwardNetworkHeaders;
  if (hdrConfig) {
    captureHeaders = matchesUrlPattern(
      resolved,
      url,
      hdrConfig.urls,
    );
  }

  return {
    resolved,
    trace,
    bodyCfg,
    captureHeaders,
  };
}

let headerNamesFor: unknown = null;
let headerMatcher: NameMatcher = makeHeaderMatcher(undefined);

/**
 * Whether a header must not be sent: the built-in pattern
 * plus the app's `redactHeaders`. The matcher is rebuilt only
 * when the option changes, since this runs for every
 * captured header.
 */
function isSensitiveHeader(lowerName: string): boolean {
  const extra = getConfig().redactHeaders;
  if (extra !== headerNamesFor) {
    headerNamesFor = extra;
    headerMatcher = makeHeaderMatcher(extra);
  }
  return headerMatcher(lowerName);
}

/**
 * Header names as they are sent: lowercase, without the
 * sensitive ones.
 */
function redactHeaders(
  h: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(h)) {
    const lk = k.toLowerCase();
    if (!isSensitiveHeader(lk)) out[lk] = h[k];
  }
  return out;
}

const CAPTURE_FIELDS = [
  'request_headers',
  'response_headers',
  'request_body',
  'response_body',
] as const;

let warnedNetworkHook = false;

function isThenable(v: unknown): boolean {
  return (
    !!v &&
    (typeof v === 'object' || typeof v === 'function') &&
    typeof (v as { then?: unknown }).then === 'function'
  );
}

function parseHeaderJson(
  s: unknown,
): Record<string, string> | undefined {
  if (typeof s !== 'string' || !s) return undefined;
  try {
    const v = JSON.parse(s);
    return v && typeof v === 'object' ? v : undefined;
  } catch {
    return undefined;
  }
}

function headerJson(h: unknown): string {
  if (!h || typeof h !== 'object') return '';
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(h)) {
    if (v === undefined || v === null) continue;
    out[k.toLowerCase()] = String(v);
  }
  return Object.keys(out).length > 0
    ? JSON.stringify(out)
    : '';
}

let bodyKeysFor: unknown = null;
let bodyKeyMatcher: NameMatcher = makeKeyMatcher(undefined);

function sensitiveBodyKey(): NameMatcher {
  const extra = getConfig().redactBodyKeys;
  if (extra !== bodyKeysFor) {
    bodyKeysFor = extra;
    bodyKeyMatcher = makeKeyMatcher(extra);
  }
  return bodyKeyMatcher;
}

/**
 * Redacts the headers and bodies a resource event captured,
 * then runs `beforeSendNetwork` on them. Only events that
 * captured something get here, so a page without
 * `forwardNetworkHeaders` / `forwardNetworkBodies` never pays
 * for it. Fails closed: if the hook throws or returns a
 * promise, the captured headers and bodies are dropped and
 * the timing event is sent without them.
 */
function applyNetworkHook(
  d: Record<string, unknown>,
): void {
  if (!CAPTURE_FIELDS.some((f) => d[f])) return;
  // Built-in redaction first, so neither hook ever sees the
  // values it removes.
  for (const f of ['request_body', 'response_body'] as const) {
    if (typeof d[f] === 'string' && d[f]) {
      d[f] = redactBody(d[f] as string, sensitiveBodyKey());
    }
  }
  const hook = getConfig().beforeSendNetwork;
  if (typeof hook !== 'function') return;
  const capture: NetworkCapture = {
    url: String(d.resource_url ?? ''),
    method: String(d.resource_method ?? ''),
    status: Number(d.resource_status ?? 0),
    requestHeaders: parseHeaderJson(d.request_headers),
    responseHeaders: parseHeaderJson(d.response_headers),
    requestBody:
      typeof d.request_body === 'string'
        ? d.request_body
        : undefined,
    responseBody:
      typeof d.response_body === 'string'
        ? d.response_body
        : undefined,
  };
  let out: NetworkCapture | null | void;
  try {
    const r = hook(capture);
    if (isThenable(r)) {
      throw new Error('it returned a promise; it must be synchronous');
    }
    out = r === undefined ? capture : r;
  } catch (e) {
    if (!warnedNetworkHook) {
      warnedNetworkHook = true;
      sdkWarn(
        'beforeSendNetwork failed. Captured headers and' +
          ` bodies are dropped until it is fixed: ${String(e)}`,
      );
    }
    out = null;
  }
  for (const f of CAPTURE_FIELDS) delete d[f];
  if (!out || typeof out !== 'object') return;
  const max =
    getConfig().forwardNetworkBodies?.maxBodySize ??
    65536;
  const reqH = headerJson(out.requestHeaders);
  const resH = headerJson(out.responseHeaders);
  if (reqH) d.request_headers = reqH;
  if (resH) d.response_headers = resH;
  if (typeof out.requestBody === 'string' && out.requestBody) {
    d.request_body = truncateBody(out.requestBody, max);
  }
  if (
    typeof out.responseBody === 'string' &&
    out.responseBody
  ) {
    d.response_body = truncateBody(out.responseBody, max);
  }
}

function headersToRecord(
  h:
    | Headers
    | Record<string, string>
    | [string, string][]
    | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!h) return out;
  if (
    typeof (h as any).forEach === 'function' &&
    typeof (h as any).get === 'function'
  ) {
    (h as Headers).forEach((v, k) => {
      const lk = k.toLowerCase();
      if (!isSensitiveHeader(lk)) {
        out[lk] = v;
      }
    });
  } else if (Array.isArray(h)) {
    for (const [k, v] of h) {
      const lk = k.toLowerCase();
      if (!isSensitiveHeader(lk)) {
        out[lk] = v;
      }
    }
  } else {
    for (const k of Object.keys(
      h as Record<string, string>,
    )) {
      const lk = k.toLowerCase();
      if (!isSensitiveHeader(lk)) {
        out[lk] = (
          h as Record<string, string>
        )[k];
      }
    }
  }
  return out;
}

function parseRawHeaders(
  raw: string,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split('\r\n')) {
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const k = line
      .slice(0, idx)
      .trim()
      .toLowerCase();
    if (isSensitiveHeader(k)) continue;
    out[k] = line.slice(idx + 1).trim();
  }
  return out;
}

function truncateBody(
  body: string,
  maxSize: number,
): string {
  if (body.length <= maxSize) return body;
  return body.slice(0, maxSize);
}

async function readBodyLimited(
  response: Response,
  maxBytes: number,
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }

  const decoder = new TextDecoder();
  let result = '';
  while (result.length < maxBytes) {
    const { done, value } =
      await reader.read();
    if (done) break;
    result += decoder.decode(value, {
      stream: true,
    });
  }
  reader.cancel();
  return result.slice(0, maxBytes);
}

function extractUrl(
  input: RequestInfo | URL,
): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function captureReqHeaders(
  headers:
    | HeadersInit
    | undefined,
): string {
  if (!headers) return '';
  try {
    return JSON.stringify(
      headersToRecord(
        headers as
          | Headers
          | Record<string, string>
          | [string, string][],
      ),
    );
  } catch {
    return '';
  }
}

function captureResHeaders(
  headers: Headers,
): string {
  try {
    return JSON.stringify(
      headersToRecord(headers),
    );
  } catch {
    return '';
  }
}

interface FetchWrapOpts {
  injectTracing: boolean;
}

function isRequestLike(
  input: RequestInfo | URL,
): input is Request {
  return (
    input instanceof Request ||
    (typeof input === 'object' &&
      input !== null &&
      'method' in input &&
      'body' in input &&
      'clone' in input &&
      typeof (input as any).clone ===
        'function')
  );
}

function extractBodySync(
  init: RequestInit | undefined,
  input: RequestInfo | URL,
  maxSize: number,
): { sync: string; asyncP: Promise<string> | null } {
  if (init?.body) {
    if (typeof init.body === 'string') {
      return {
        sync: truncateBody(init.body, maxSize),
        asyncP: null,
      };
    }
    if (
      typeof URLSearchParams !== 'undefined' &&
      init.body instanceof URLSearchParams
    ) {
      return {
        sync: truncateBody(
          init.body.toString(),
          maxSize,
        ),
        asyncP: null,
      };
    }
    return { sync: '', asyncP: null };
  }
  if (
    isRequestLike(input) &&
    input.body !== null
  ) {
    const asyncP = input
      .clone()
      .text()
      .then((t) => truncateBody(t, maxSize))
      .catch(() => '');
    return { sync: '', asyncP };
  }
  return { sync: '', asyncP: null };
}

function wrapFetch(
  target: { fetch: typeof fetch },
  origFetch: typeof fetch,
  opts: FetchWrapOpts,
): () => void {
  // origFetch must always be invoked with `target` as the receiver, never
  // the caller's ambient `this`. This wrapper lives in the SDK's realm; when
  // strict-mode code inside a patched same-origin iframe calls a bare
  // fetch('relative/url'), `this` is undefined and the browser falls back to
  // the captured function's own realm to resolve relative URLs — which can be
  // the parent document, misrouting the request (e.g. Grafana-in-iframe
  // requests resolving against the parent page's path).
  const patched = function (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> {
    const url = extractUrl(input);
    if (isOodleInternalUrl(url)) {
      return origFetch.apply(target, [
        input,
        init,
      ] as any);
    }

    const isReq = isRequestLike(input);
    const method = (
      init?.method ??
      (isReq ? input.method : 'GET')
    ).toUpperCase();
    const start = performance.now();
    const decisions =
      resolveUrlDecisions(url);
    const requestIndex = requestStarted();
    let ended = false;
    const endActivity = () => {
      if (!ended) {
        ended = true;
        requestEnded(requestIndex);
      }
    };

    let traceId = '';
    let spanId = '';
    if (opts.injectTracing) {
      const otelCtx =
        getActiveTraceContext();
      if (otelCtx) {
        traceId = otelCtx.traceId;
        spanId = otelCtx.spanId;
      } else if (decisions.trace) {
        traceId = generateHexId(16);
        spanId = generateHexId(8);
        const headers = new Headers(
          init?.headers ?? {},
        );
        headers.set(
          'traceparent',
          `00-${traceId}-${spanId}-01`,
        );
        init = { ...init, headers };
      }
    }

    let requestBody = '';
    let reqBodyP: Promise<string> | null = null;
    if (decisions.bodyCfg) {
      const maxSize =
        decisions.bodyCfg.maxBodySize ?? 65536;
      const extracted = extractBodySync(
        init,
        input,
        maxSize,
      );
      requestBody = extracted.sync;
      reqBodyP = extracted.asyncP;
    }

    let reqHdrsJson = '';
    if (decisions.captureHeaders) {
      if (init?.headers) {
        reqHdrsJson = captureReqHeaders(
          init.headers,
        );
      } else if (isReq) {
        reqHdrsJson = captureResHeaders(
          input.headers,
        );
      }
    }

    return origFetch
      .apply(target, [input, init] as any)
      .then((response: Response) => {
        endActivity();
        const status = response.status;
        const dur = Math.round(
          performance.now() - start,
        );
        let resHdrsJson = '';
        if (decisions.captureHeaders) {
          resHdrsJson = captureResHeaders(
            response.headers,
          );
        }
        const emitBase = (
          resolvedReqBody: string,
        ) => {
          const d: Record<
            string,
            unknown
          > = {
            event_type: 'resource',
            resource_url: sanitizeResourceUrl(url),
            resource_method: method,
            resource_status: status,
            resource_duration_ms: dur,
            resource_size: 0,
            resource_type: 'fetch',
            ...timingForRequest(url, start),
          };
          if (traceId) {
            d.trace_id = traceId;
            d.span_id = spanId;
          }
          if (resolvedReqBody) {
            d.request_body = resolvedReqBody;
          }
          if (reqHdrsJson) {
            d.request_headers = reqHdrsJson;
          }
          if (resHdrsJson) {
            d.response_headers =
              resHdrsJson;
          }
          return d;
        };

        const bodyReady: Promise<string> =
          reqBodyP
            ? reqBodyP
            : Promise.resolve(requestBody);

        if (decisions.bodyCfg) {
          const maxSize =
            decisions.bodyCfg.maxBodySize ??
            65536;
          Promise.all([
            bodyReady,
            readBodyLimited(
              response.clone(),
              maxSize,
            ).catch(() => ''),
          ])
            .then(([reqB, resB]) => {
              emitEvent(() => {
                const d = emitBase(reqB);
                if (resB) {
                  d.response_body = resB;
                }
                return d;
              });
            })
            .catch(() => {
              bodyReady.then((reqB) => {
                emitEvent(
                  () => emitBase(reqB),
                );
              });
            });
        } else {
          bodyReady.then((reqB) => {
            emitEvent(() => emitBase(reqB));
          });
        }
        return response;
      })
      .catch((err: unknown) => {
        endActivity();
        const dur = Math.round(
          performance.now() - start,
        );
        const bodyReady: Promise<string> =
          reqBodyP
            ? reqBodyP
            : Promise.resolve(requestBody);
        bodyReady.then((reqB) => {
          emitEvent(() => {
            const d: Record<
              string,
              unknown
            > = {
              event_type: 'resource',
              resource_url: sanitizeResourceUrl(url),
              resource_method: method,
              resource_status: 0,
              resource_duration_ms: dur,
              resource_size: 0,
              resource_type: 'fetch',
            };
            if (traceId) {
              d.trace_id = traceId;
              d.span_id = spanId;
            }
            if (reqB) {
              d.request_body = reqB;
            }
            if (reqHdrsJson) {
              d.request_headers =
                reqHdrsJson;
            }
            return d;
          });
        });
        throw err;
      });
  };
  target.fetch = patched as typeof fetch;
  return () => {
    target.fetch = origFetch;
  };
}

interface XHRProtos {
  open: typeof XMLHttpRequest.prototype.open;
  send: typeof XMLHttpRequest.prototype.send;
  setRequestHeader: typeof XMLHttpRequest
    .prototype.setRequestHeader;
}

function wrapXHR(
  proto: XMLHttpRequest,
  origSetHeader: XHRProtos['setRequestHeader'],
  opts: FetchWrapOpts,
): () => void {
  const origOpen = proto.open;
  const origSend = proto.send;
  const origSH = origSetHeader;

  (proto as any).open = function (
    method: string,
    url: string | URL,
    async_?: boolean,
    username?: string | null,
    password?: string | null,
  ) {
    (this as any).__oodleMethod =
      method.toUpperCase();
    (this as any).__oodleUrl =
      typeof url === 'string'
        ? url
        : url.href;
    (this as any).__oodleReqHeaders =
      {} as Record<string, string>;
    return origOpen.call(
      this,
      method,
      url,
      async_ ?? true,
      username,
      password,
    );
  };

  (proto as any).setRequestHeader = function (
    name: string,
    value: string,
  ) {
    const hdrs =
      (this as any).__oodleReqHeaders;
    if (hdrs) {
      hdrs[name.toLowerCase()] = value;
    }
    return origSH.call(this, name, value);
  };

  (proto as any).send = function (
    body?:
      | Document
      | XMLHttpRequestBodyInit
      | null,
  ) {
    const xhrUrl =
      (this as any).__oodleUrl ?? '';
    if (isOodleInternalUrl(xhrUrl)) {
      return origSend.apply(this, [body]);
    }

    const xhrMethod =
      (this as any).__oodleMethod ?? 'GET';
    const decisions =
      resolveUrlDecisions(xhrUrl);

    let traceId = '';
    let spanId = '';
    if (opts.injectTracing) {
      const otelCtx =
        getActiveTraceContext();
      if (otelCtx) {
        traceId = otelCtx.traceId;
        spanId = otelCtx.spanId;
      } else if (decisions.trace) {
        traceId = generateHexId(16);
        spanId = generateHexId(8);
        origSH.call(
          this,
          'traceparent',
          `00-${traceId}-${spanId}-01`,
        );
      }
    }

    let requestBody = '';
    if (decisions.bodyCfg && body) {
      const maxSz =
        decisions.bodyCfg.maxBodySize ?? 65536;
      if (typeof body === 'string') {
        requestBody = truncateBody(
          body,
          maxSz,
        );
      } else if (
        typeof URLSearchParams !== 'undefined' &&
        body instanceof URLSearchParams
      ) {
        requestBody = truncateBody(
          body.toString(),
          maxSz,
        );
      }
    }

    let reqHdrsJson = '';
    if (decisions.captureHeaders) {
      try {
        const hdrs =
          (this as any).__oodleReqHeaders;
        // Recorded raw by setRequestHeader, so they get
        // the same redaction as fetch headers here.
        const kept = hdrs ? redactHeaders(hdrs) : {};
        if (Object.keys(kept).length > 0) {
          reqHdrsJson = JSON.stringify(kept);
        }
      } catch {}
    }

    const start = performance.now();
    const xhrThis = this;
    const requestIndex = requestStarted();
    const tid = traceId;
    const sid = spanId;
    const reqBody = requestBody;
    const bc = decisions.bodyCfg;
    const rh = reqHdrsJson;
    const doHdrs = decisions.captureHeaders;
    this.addEventListener(
      'loadend',
      () => {
        requestEnded(requestIndex);
        const dur = Math.round(
          performance.now() - start,
        );
        const xhrMethod =
          (xhrThis as any).__oodleMethod ??
          'GET';
        emitEvent(() => {
          const d: Record<
            string,
            unknown
          > = {
            event_type: 'resource',
            resource_url: sanitizeResourceUrl(xhrUrl),
            resource_method: xhrMethod,
            resource_status: xhrThis.status,
            resource_duration_ms: dur,
            resource_size: 0,
            resource_type: 'xhr',
            ...timingForRequest(xhrUrl, start),
          };
          if (tid) {
            d.trace_id = tid;
            d.span_id = sid;
          }
          if (reqBody) {
            d.request_body = reqBody;
          }
          if (bc) {
            try {
              const text =
                xhrThis.responseText ?? '';
              d.response_body = truncateBody(
                text,
                bc.maxBodySize ?? 65536,
              );
            } catch {}
          }
          if (rh) {
            d.request_headers = rh;
          }
          if (doHdrs) {
            try {
              const raw =
                xhrThis
                  .getAllResponseHeaders();
              if (raw) {
                d.response_headers =
                  JSON.stringify(
                    parseRawHeaders(raw),
                  );
              }
            } catch {}
          }
          return d;
        });
      },
    );
    return origSend.apply(this, [body]);
  };

  return () => {
    (proto as any).open = origOpen;
    (proto as any).send = origSend;
    (proto as any).setRequestHeader = origSH;
  };
}

const TRACING_OPTS: FetchWrapOpts = {
  injectTracing: true,
};
const NO_TRACING_OPTS: FetchWrapOpts = {
  injectTracing: false,
};

function initFetchPatching() {
  if (typeof window === 'undefined') return;
  if (
    typeof window.fetch === 'undefined'
  ) {
    return;
  }

  const restore = wrapFetch(
    window,
    window.fetch,
    TRACING_OPTS,
  );
  teardownFns.push(restore);
}

function initXHRPatching() {
  if (typeof window === 'undefined') return;
  if (
    typeof XMLHttpRequest === 'undefined'
  ) {
    return;
  }

  const restore = wrapXHR(
    XMLHttpRequest.prototype as any,
    XMLHttpRequest.prototype.setRequestHeader,
    TRACING_OPTS,
  );
  teardownFns.push(restore);
}

const patchedIframes = new WeakSet<
  HTMLIFrameElement
>();

function patchIframeOnLoad(
  iframe: HTMLIFrameElement,
) {
  if (patchedIframes.has(iframe)) return;
  patchedIframes.add(iframe);

  const patch = () => {
    try {
      const w = iframe.contentWindow;
      if (!w) return;
      void w.document;

      if (
        w.fetch &&
        !(w.fetch as any).__oodleFetchPatched
      ) {
        wrapFetch(
          w,
          w.fetch,
          NO_TRACING_OPTS,
        );
        (w.fetch as any)
          .__oodleFetchPatched = true;
      }

      const IframeXHR = (w as any)
        .XMLHttpRequest;
      if (
        IframeXHR &&
        !IframeXHR.prototype
          .__oodleXHRPatched
      ) {
        wrapXHR(
          IframeXHR.prototype,
          IframeXHR.prototype
            .setRequestHeader,
          NO_TRACING_OPTS,
        );
        IframeXHR.prototype
          .__oodleXHRPatched = true;
      }
    } catch {
      // Cross-origin — silently skip
    }
  };
  patch();
  iframe.addEventListener('load', patch);
  teardownFns.push(() => {
    iframe.removeEventListener('load', patch);
  });
}

function initIframePatching() {
  if (typeof window === 'undefined') return;
  if (
    typeof MutationObserver === 'undefined'
  ) {
    return;
  }

  document
    .querySelectorAll('iframe')
    .forEach(patchIframeOnLoad);

  const observer = new MutationObserver(
    (mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (
            node instanceof HTMLIFrameElement
          ) {
            patchIframeOnLoad(node);
          }
          if (
            node instanceof HTMLElement &&
            node.childElementCount > 0
          ) {
            // Runs for every added subtree, so a large
            // re-render hits it thousands of times. The
            // tag lookup skips the selector parse and the
            // static list querySelectorAll builds.
            const frames =
              node.getElementsByTagName('iframe');
            for (let i = 0; i < frames.length; i++) {
              patchIframeOnLoad(frames[i]);
            }
          }
        }
      }
    },
  );

  // The document, not its root element: an SDK started from
  // an inline script in <head> before <html> is parsed (or
  // injected before any markup) finds no documentElement,
  // and observe(null) throws out of init().
  observer.observe(document, {
    childList: true,
    subtree: true,
  });

  teardownFns.push(() => {
    observer.disconnect();
  });
}

function initLongTaskTracking() {
  if (
    typeof PerformanceObserver === 'undefined'
  ) {
    return;
  }

  if (initLoAFTracking()) return;

  try {
    const observer = new PerformanceObserver(
      (list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration < 50) continue;
          const dur = Math.round(
            entry.duration,
          );
          emitEventDeferred(() => ({
            event_type: 'long_task',
            long_task_duration_ms: dur,
          }));
        }
      },
    );
    observer.observe({
      type: 'longtask',
      buffered: true,
    });
    teardownFns.push(() =>
      observer.disconnect(),
    );
  } catch {
    // longtask not supported
  }
}

function initLoAFTracking(): boolean {
  try {
    const observer = new PerformanceObserver(
      (list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration < 50) continue;
          const loaf = entry as any;
          const scripts = loaf.scripts ?? [];
          const topScript =
            scripts.length > 0
              ? scripts[0]
              : null;
          const dur = Math.round(
            entry.duration,
          );
          const blocking = Math.round(
            loaf.blockingDuration ?? 0,
          );
          const scriptUrl =
            topScript?.sourceURL ?? '';
          const scriptFn =
            topScript?.sourceFunctionName ??
            '';
          const invoker =
            topScript?.invokerType ?? '';
          emitEventDeferred(() => ({
            event_type: 'long_task',
            long_task_duration_ms: dur,
            long_task_blocking_ms: blocking,
            long_task_script_url: scriptUrl,
            long_task_script_fn: scriptFn,
            long_task_invoker: invoker,
          }));
        }
      },
    );
    observer.observe({
      type: 'long-animation-frame',
      buffered: true,
    });
    teardownFns.push(() =>
      observer.disconnect(),
    );
    return true;
  } catch {
    return false;
  }
}

export function trackCustomEvent(
  name: string,
  properties?: Record<string, unknown>,
) {
  emitEvent(() => ({
    event_type: 'custom',
    custom_event_name: name,
    custom_event_properties: properties
      ? JSON.stringify(properties)
      : '',
  }));
}

export function getDeviceType(ua: string): string {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) {
    return 'tablet';
  }
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

/**
 * Order matters: Edge and Opera say "Chrome", Chrome says
 * "Safari", and Chrome and Firefox on iOS name themselves
 * CriOS and FxiOS.
 */
const BROWSERS: Array<[string, RegExp]> = [
  ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ['Opera', /(?:OPR|Opera)\/([\d.]+)/],
  ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
  ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
  ['Safari', /Version\/([\d.]+).*Safari/],
];

export function getBrowserName(ua: string): string {
  for (const [name, re] of BROWSERS) if (re.test(ua)) return name;
  if (ua.includes('Safari')) return 'Safari';
  return 'Other';
}

export function getBrowserVersion(ua: string): string {
  for (const [, re] of BROWSERS) {
    const m = ua.match(re);
    if (m) return m[1];
  }
  return '';
}

/**
 * Checked before the desktop systems: an iPhone says "like Mac
 * OS X" and Android says "Linux".
 */
export function getOSName(ua: string): string {
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('CrOS')) return 'Chrome OS';
  if (ua.includes('Windows')) return 'Windows';
  if (ua.includes('Mac OS')) return 'macOS';
  if (ua.includes('Linux')) return 'Linux';
  return 'Other';
}

export function getOSVersion(ua: string): string {
  let m = ua.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  if (m) return m[1].replace(/_/g, '.');
  m = ua.match(/Android ([\d.]+)/);
  if (m) return m[1];
  m = ua.match(/Windows NT ([\d.]+)/);
  if (m) return m[1];
  m = ua.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/);
  if (m) return m[1].replace(/_/g, '.');
  return '';
}

export function destroyEvents() {
  destroyActions();
  destroyViews();
  for (const fn of teardownFns) {
    fn();
  }
  teardownFns = [];
}
