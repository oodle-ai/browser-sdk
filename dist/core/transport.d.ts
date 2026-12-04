export declare const SDK_VERSION: string;
/**
 * `url` with the device clock at this moment (`sent_at`, epoch ms). The
 * receiver compares it with its own clock and moves the request's events
 * by the difference, so a device whose clock is set wrong still sends
 * events at the right time. Stamp it when the request goes out, not when
 * the batch is built: a retry goes out later.
 */
export declare function stampSentAt(url: string): string;
type Payload = Record<string, unknown>;
/**
 * Registers work that must run when the page goes away for good
 * (pagehide), before the exit flush. Unlike the exit flush hook, it does
 * not run when the tab is only hidden: work still in progress then may
 * finish later. Returns a function that removes it.
 */
export declare function onPageExit(fn: () => void): () => void;
/**
 * Lets the replay recorder re-base its stream when the
 * transport has to throw a segment away. rrweb events
 * are deltas, so a dropped segment invalidates every
 * later event until a new full snapshot is taken.
 */
export declare function setReplayDropHandler(cb: () => void): void;
export declare function enqueue(batchKey: string, item: Payload, bytesHint?: number): void;
/**
 * Queues `item`, replacing a queued item with the same key.
 * `merge` sees the item being replaced and the new one, so a
 * flag only the first of them carries (a view's first update)
 * is not lost when a later one replaces it.
 */
export declare function upsert(batchKey: string, key: string, item: Payload, merge?: (prev: Payload, next: Payload) => Payload): void;
/**
 * Registers a producer that keeps its own buffer, so an
 * exit flush can collect from it before building the
 * envelope.
 *
 * A producer cannot do this from its own
 * `visibilitychange` listener. Listeners run in
 * registration order and the transport registers first,
 * so anything handed over from a later listener lands in
 * the queue after the exit flush has already run, and
 * then waits on the debounce while the page goes away.
 * `pagehide` has no second listener at all.
 */
export declare function setExitFlushHook(fn: (() => void) | null): void;
export declare function flushAll(isExit?: boolean): void;
export declare function isServerRateLimited(category: string): boolean;
export declare function setReinitCallback(cb: () => void): void;
export declare function initTransportListeners(): void;
export declare function destroyTransportListeners(): void;
export {};
