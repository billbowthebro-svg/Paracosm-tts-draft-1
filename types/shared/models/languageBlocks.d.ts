// Generated from Paracosm public models. Do not edit by hand.
import type { ParacosmDescendent, ParacosmInlineTranslation, ParacosmLanguageBlock, ParacosmTable, ParacosmTranslationBlock } from './ParacosmSlate';
import type { PageModel } from './PageModel';
export declare const translationInputs: readonly ["nativeScript", "transliterated", "translation"];
export type TranslationInput = (typeof translationInputs)[number];
export declare const vocabularyColumns: readonly ["nativeScript", "transliterated", "translation", "comments"];
export type VocabularyColumn = (typeof vocabularyColumns)[number];
export type LanguageText = string | ParacosmDescendent[];
export type VocabularyForm = Partial<Record<VocabularyColumn, LanguageText>>;
export type VocabularyEntry = VocabularyForm & {
    variants?: VocabularyForm[];
};
type TranslationTiers = Partial<Record<TranslationInput, LanguageText>>;
export type TranslationOverride = {
    line: number;
    offset: number;
    choice: string;
};
type TranslationChoice = {
    key: string;
    values: TranslationTiers;
    comments?: LanguageText;
};
export type TranslationAlternatives = {
    offset: number;
    selected: string;
    choices: TranslationChoice[];
};
export type InterlinearWord = TranslationTiers & {
    variant?: true;
    alternatives?: TranslationAlternatives;
};
export declare const vocabularyLabels: Record<VocabularyColumn, string>;
export declare const translationInputLabels: {
    transliterated: string;
    translation: string;
    nativeScript: string;
    comments: string;
};
export declare const createLanguageBlock: () => ParacosmLanguageBlock;
export declare const createTranslationBlock: () => ParacosmTranslationBlock;
export declare function languageVocabulary(content: ParacosmDescendent[] | undefined): VocabularyEntry[] | undefined;
/** Keep a small language picker index in the content-free page directory. */
export declare function withLanguagePageMetadata(page: PageModel): PageModel;
export declare const languageTextContent: (value: LanguageText | undefined) => ParacosmDescendent[];
export declare function compactLanguageText(nodes: ParacosmDescendent[]): LanguageText;
export declare const languagePlainText: (value: LanguageText | undefined) => string;
export declare const hasTranslationContent: (value: LanguageText | undefined) => boolean;
export declare function sameTranslationText(a: LanguageText, b: LanguageText): boolean;
/** Match the longest vocabulary phrase at each position. Keep the entered tier verbatim. */
export declare function interlinearLines(source: LanguageText, input: TranslationInput, vocabulary?: VocabularyEntry[], overrides?: TranslationOverride[]): InterlinearWord[][];
export declare function inlineTranslationContent({ children, input, output }: ParacosmInlineTranslation, vocabulary: VocabularyEntry[] | undefined): ParacosmDescendent[];
export declare const vocabularyTable: (rows: VocabularyEntry[]) => ParacosmTable;
export declare const vocabularyForms: (entries: VocabularyEntry[]) => VocabularyForm[];
export declare function translationContent(block: ParacosmTranslationBlock, vocabulary?: VocabularyEntry[]): ParacosmDescendent[];
export declare function interlinearContent(lines: InterlinearWord[][], freeTranslation?: LanguageText): ParacosmDescendent[];
export declare const validVocabulary: (value: unknown) => value is VocabularyEntry[];
export declare const validTranslationBlock: (block: ParacosmTranslationBlock) => boolean;
export declare const validInlineTranslation: (node: ParacosmInlineTranslation) => boolean;
export declare function remapTranslationLanguage(node: ParacosmDescendent, ids: ReadonlyMap<number, number>): void;
export {};
