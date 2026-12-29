import { type NetworkCapture, type OodleRumConfig, type RumEvent, type OtelConfig } from './core/config';
import type { ConsoleLevel } from './core/privacy';
import { type UserInfo } from './core/user';
export declare const OodleRum: {
    init(config: OodleRumConfig): void;
    setTags(tags: Record<string, string>): void;
    identify(user: UserInfo): void;
    trackEvent(name: string, properties?: Record<string, unknown>): void;
    /**
     * Records a console event without printing it, for lines that
     * do not go through `console`, such as those of a logging
     * library. The arguments are those of a console call. Levels
     * left out of `consoleLevels` are recorded too.
     */
    log(level: ConsoleLevel, ...args: unknown[]): void;
    addFeatureFlag(name: string, value: string): void;
    getSessionId(): string;
    getUserId(): string;
    flush(): void;
    stop(): void;
};
export type { ConsoleLevel, NetworkCapture, OodleRumConfig, RumEvent, OtelConfig, UserInfo, };
