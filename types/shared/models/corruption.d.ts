// Generated from Paracosm public models. Do not edit by hand.
export declare const corruptionEffects: {
    readonly 'color-split': "Color Split";
    readonly bloom: "Bloom";
    readonly 'ink-blot': "Ink Bleed";
    readonly overprint: "Overprint";
    readonly scramble: "Scramble";
    readonly 'pixel-glitch': "Pixel Glitch";
    readonly eldritch: "Eldritch";
};
export declare const corruptionSeverities: readonly ["Subtle", "Moderate", "Severe"];
export type CorruptionEffect = keyof typeof corruptionEffects | `${string}:${string}`;
export type CorruptionSeverity = 1 | 2 | 3;
export interface TextCorruption {
    effect: CorruptionEffect;
    severity: CorruptionSeverity;
    seed: number;
}
export declare function isTextCorruption(value: unknown): value is TextCorruption;
