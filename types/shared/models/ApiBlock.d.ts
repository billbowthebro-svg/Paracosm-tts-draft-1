// Generated from Paracosm public models. Do not edit by hand.
import type { ParacosmApiBlock } from './ParacosmSlate';
import type { HashtagValue } from './filterBlock';
export declare const apiMethods: readonly ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
export type ApiMethod = (typeof apiMethods)[number];
export type ApiRequest = {
    method: ApiMethod;
    url: string;
    headers?: [string, string][];
    params?: [string, string][];
    body?: string;
    filename?: string;
    output?: 'watabou-svg';
};
export declare const newApiRequest: () => ApiRequest;
export declare const createApiBlock: (blockId: string) => ParacosmApiBlock;
export declare const maxApiOutputBytes: number;
/** Expand note hashtags in request values. Bare unknown tags may be literal text (such as CSS colors). */
export declare function apiHashtagExpander(getTags: () => Record<string, HashtagValue>): (input: string, maxLength: number) => string;
