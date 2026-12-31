// Generated from Paracosm public models. Do not edit by hand.
import type { ParacosmDescendent, ParacosmElement } from './ParacosmSlate';
export declare function imagePinSources(node: ParacosmDescendent): ((import("./ParacosmSlate").ParacosmImage & {
    footnotes?: import("./ParacosmSlate").BlockFootnote[];
}) | (import("./ParacosmSlate").ParacosmAttachment & {
    footnotes?: import("./ParacosmSlate").BlockFootnote[];
}) | import("./ParacosmSlate").ImageLayer)[];
export declare function documentAttachmentSources(node: ParacosmDescendent): {
    attachmentId?: string;
}[];
/** Include rich content stored outside a void block's Slate children. */
export declare function documentChildren(node: ParacosmDescendent): ParacosmDescendent[];
/** Apply document projections to embedded links as well as ordinary Slate children. */
export declare function mapDocumentChildren(node: ParacosmElement, map: (nodes: ParacosmDescendent[]) => ParacosmDescendent[]): ParacosmElement;
/** Duplicate footnote IDs along with the references whose targets are in the copied fragment. */
export declare function copyFootnoteReferences(content: ParacosmDescendent[], createId: () => string, existing?: Set<string>): ParacosmDescendent[];
