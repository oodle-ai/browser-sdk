export declare function initReplay(): Promise<void>;
export declare function isReplayActive(): boolean;
/**
 * Whether the server has a segment of the session that a replay can
 * start from. With no id given, the live session.
 */
export declare function hasReplayFlushed(sessionId?: string): boolean;
export declare function stopReplay(): void;
