/**
 * How long a segment stays open when nothing else closes it. Each
 * segment is one stored object and one upload, so a short interval
 * multiplies the cost of a recording. A long one delays when the
 * replay can be watched, and a page or browser crash loses up to one
 * interval. A normal close, reload or tab switch sends the open
 * segment at once, and a problem on the page sends it soon (see
 * PROBLEM_FLUSH_DELAY_MS).
 */
export declare const DEFAULT_REPLAY_FLUSH_MS = 30000;
export declare const MIN_REPLAY_FLUSH_MS = 1000;
export declare const MAX_REPLAY_FLUSH_MS = 120000;
/**
 * After an error or a frustrated click, the open segment is sent this
 * much later. The wait lets the page show what followed the problem
 * (an error message, a page that did not change), which is the part
 * a reader wants to see.
 */
export declare const PROBLEM_FLUSH_DELAY_MS = 1000;
/**
 * Shortest time between two early sends. A page that throws in a loop
 * then sends no more often than every 5 seconds.
 */
export declare const PROBLEM_FLUSH_MIN_GAP_MS = 5000;
/**
 * The configured interval, or the default when the value is not a
 * number, and kept between the minimum and the maximum. A value of 0
 * would send every event on its own, and a very long one would keep
 * a crashed page's recording from the server.
 */
export declare function replayFlushInterval(): number;
export declare function initReplay(): Promise<void>;
export declare function isReplayActive(): boolean;
export declare function hasReplayFlushed(): boolean;
export declare function stopReplay(): void;
