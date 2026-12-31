// Generated from Paracosm public models. Do not edit by hand.
import type { BlockFootnote, ParacosmDescendent, ParacosmElement } from './ParacosmSlate';
export declare const supportsFootnotes: (node: ParacosmDescendent) => node is ParacosmElement;
export declare const orderedListMarkers: readonly ["decimal", "upper-alpha", "upper-roman", "lower-alpha", "lower-roman"];
export type FootnoteEntry = BlockFootnote & {
    number: string;
    path: number[];
    spoilers: number[][];
};
/** Number blocks in document order. A container with annotated descendants reserves a number for its group. */
export declare function documentFootnotes(content: ParacosmDescendent[]): FootnoteEntry[];
export declare const validFootnoteId: (id: unknown) => id is string;
export declare const validAnnotationText: (value: unknown) => value is ParacosmDescendent[];
export declare function validBlockFootnotes(value: unknown): value is BlockFootnote[];
