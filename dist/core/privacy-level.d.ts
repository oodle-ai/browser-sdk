/**
 * What a part of the page may show. The levels, the markers and their
 * precedence follow the Datadog browser SDK, so that a page which
 * moves from Datadog, or runs both SDKs, keeps the same privacy.
 */
export type DefaultPrivacyLevel = 'mask' | 'mask-user-input' | 'allow';
export type PrivacyLevel = DefaultPrivacyLevel | 'hidden';
export declare const HIDDEN_SELECTOR: string;
/**
 * The level that one element sets by itself. Takes the facts of the
 * element, so that it reads a live element and a recorded one alike.
 */
export declare function ownLevel(tagName: string, attr: (name: string) => string | null | undefined): PrivacyLevel | undefined;
/**
 * The level that the markers on a node and around it set, or
 * undefined when there are none. Nothing inside a hidden element can
 * lift the hiding.
 */
export declare function markedLevel(node: Node): PrivacyLevel | undefined;
