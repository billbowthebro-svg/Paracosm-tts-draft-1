// Generated from Paracosm public models. Do not edit by hand.
import type { HeadingReference, ParacosmBibliographyBlock } from './ParacosmSlate';
export declare const createBibliographyBlock: (id: string) => ParacosmBibliographyBlock;
export interface BibliographyDependency {
    pageId: number;
    blockId: string;
}
export interface BibliographyChoice extends BibliographyDependency {
    name: string;
}
export interface BibliographySource {
    id: string;
    kind: 'book' | 'website' | 'other';
    title: string;
    authors?: string[];
    publication?: string;
    year?: string;
    url?: string;
}
export interface Bibliography extends BibliographyDependency {
    internal: {
        key: string;
        label: string;
        pageId?: number;
        heading?: HeadingReference;
        attachmentId?: string;
        url?: string;
    }[];
    external: BibliographySource[];
    manual: BibliographySource[];
    dependencies: {
        reference: BibliographyDependency;
        bibliography?: Bibliography;
    }[];
}
export declare const bibliographyKey: ({ pageId, blockId }: BibliographyDependency) => string;
export declare const bibliographyTitle: (style: ParacosmBibliographyBlock["style"]) => "References" | "Works Cited";
export declare function validBibliography(block: ParacosmBibliographyBlock): boolean;
export declare function citationParts(source: BibliographySource, style: 'mla' | 'apa'): {
    prefix: string;
    italic: string | undefined;
    suffix: string;
    url: string | undefined;
};
