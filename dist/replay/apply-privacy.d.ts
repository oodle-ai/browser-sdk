/** The rrweb options that go with this pass under 'mask-strict'. */
export declare const STRICT_RECORD_OPTIONS: {
    maskInputOptions: {
        password: boolean;
    };
    blockSelector: string;
};
type GetNode = (id: number) => any;
export declare function applyPrivacy(event: any, getNode: GetNode, strict: boolean): void;
export {};
