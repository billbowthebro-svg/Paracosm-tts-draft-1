/**
 * Shared IPA engine used by the browser renderers (bundled by the devkit build).
 *
 * Browser speech synthesizers speak orthography, not IPA: feeding raw IPA symbols
 * to a voice makes it read them as letters. To be as accurate as possible, each
 * supported language maps IPA segments to a spelling that the matching voice
 * pronounces close to the target sound. Longest tokens are matched first so
 * diphthongs and affricates win over single symbols.
 */

export type IpaMap = Record<string, string>;

/** Stress, length, and prosody marks every language map inherits. */
const BASE_MARKS: IpaMap = {
  'ˈ': '',
  'ˌ': '',
  'ː': '',
  'ˑ': '',
  '‿': '',
  '̩': '',
  'ʰ': '',
  'ʷ': '',
  'ʲ': '',
  '̃': '',
  '̥': '',
  '̤': '',
  '.': ' ',
  '|': ' ',
  '‖': ' ',
  '‽': '',
  '!': '',
  '?': '',
};

/** Generic Latin fallback for languages without a dedicated map. */
const UNIVERSAL: IpaMap = {
  ...BASE_MARKS,
  // consonants
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', q: 'k', m: 'm', n: 'n', 'ŋ': 'ng',
  f: 'f', v: 'v', 'θ': 'th', 'ð': 'dh', s: 's', z: 'z', 'ʃ': 'sh', 'ʒ': 'zh', x: 'ks',
  'ç': 'ch', h: 'h', 'ɹ': 'r', 'ɾ': 'r', 'r': 'r', 'ʁ': 'r', l: 'l', 'ɭ': 'l',
  w: 'w', j: 'y', 'ɰ': 'w', 'ʔ': ', ', 'ɕ': 'sh', 'ʑ': 'zh', 'tʃ': 'ch', 'dʒ': 'j',
  'tɕ': 'ch', 'dʑ': 'j', 'ɲ': 'ny', 'ʎ': 'ly', 'c': 'k', 'ɟ': 'j', 'ɡ': 'g',
  // non-pulmonic consonants: closest pronounceable approximation
  'ʘ': '', 'ǀ': 't', 'ǃ': 'ts', 'ǂ': 'd', 'ǁ': 'l',
  'ɓ': 'b', 'ɗ': 'd', 'ʄ': 'j', 'ɠ': 'g', 'ʛ': 'q',
  'ʼ': '', 'pʼ': 'p', 'tʼ': 't', 'kʼ': 'k', 'qʼ': 'k', 'eʼ': 'e',
  'ʍ': 'w', 'ʋ': 'v', 'ɥ': 'w', 'ɧ': 'sh', 'ʜ': '', 'ʢ': '', 'ʡ': '', 'ʀ': 'r',
  'ħ': 'h', 'ɦ': 'h', 'ƒ': 'f', 'ƃ': 'b', 'ƌ': 'd', 'ƍ': 'd', 'ƕ': 'hv', 'ƞ': 'n',
  'Ɵ': 'o', 'Ơ': 'o', 'ơ': 'o', 'ƣ': 'oy', 'Ʃ': 'sh', 'Ư': 'u', 'ư': 'u', 'Ʊ': 'u',
  'Ʋ': 'v', 'Ƴ': 'y', 'ƶ': 'z', 'ƹ': 'zh', 'Ƽ': 'ts', 'ƽ': 'l', 'ƾ': 't', 'ƿ': 'w',
  'ǅ': 'dz', 'ǆ': 'dz', 'ǉ': 'lj', 'ǌ': 'nj', 'ƛ': 'l', 'ƪ': '',
  // vowels and diphthongs
  i: 'i', 'ɪ': 'i', e: 'e', 'ɛ': 'e', 'æ': 'a', 'ə': 'e', 'ɜ': 'er', 'ɝ': 'er',
  'ʌ': 'a', a: 'a', 'ɑ': 'a', 'ɒ': 'o', 'ɔ': 'o', o: 'o', 'ʊ': 'u', u: 'u',
  y: 'y', 'ʏ': 'y', 'ø': 'oe', 'œ': 'oe', 'ɶ': 'a', 'ɨ': 'i', 'ʉ': 'u', 'ɤ': 'uh', 'ɞ': 'uh', 'ɵ': 'o', 'ɘ': 'e', 'ɚ': 'er',
  'aɪ': 'ai', 'aʊ': 'au', 'ɔɪ': 'oi', 'oʊ': 'ou', 'eɪ': 'ei', 'ɪə': 'ia',
  'eə': 'ea', 'ʊə': 'ua', 'əʊ': 'ou', 'iə': 'ia', 'uə': 'ua',
};

/** English: broad IPA -> pronounceable English spelling for en voices. */
const ENGLISH: IpaMap = {
  ...BASE_MARKS,
  'tʃ': 'ch', 'dʒ': 'j', 'ʃ': 'sh', 'ʒ': 'zh', 'θ': 'th', 'ð': 'th',
  'ŋ': 'ng', 'ɹ': 'r', 'ɾ': 'r', r: 'r', j: 'y', 'ʔ': ', ',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
  f: 'f', v: 'v', s: 's', z: 'z', h: 'h', l: 'l', w: 'w', x: 'k', 'ç': 's',
  'iː': 'ee', 'uː': 'oo', 'ɑː': 'ah', 'ɔː': 'aw', 'ɜː': 'er',
  i: 'ee', 'ɪ': 'i', e: 'e', 'æ': 'a', 'ɑ': 'a', 'ɒ': 'o', 'ɔ': 'aw',
  o: 'o', 'ʊ': 'u', u: 'u', 'ʌ': 'u', 'ə': 'uh', 'ɜ': 'er', 'ɝ': 'er',
  'aɪ': 'igh', 'aʊ': 'ow', 'ɔɪ': 'oy', 'oʊ': 'oh', 'eɪ': 'ay',
  'ɪə': 'eer', 'eə': 'air', 'ʊə': 'oor', 'əʊ': 'oh',
};

/** Spanish: near-phonetic spelling; Spain distinction kept (θ -> z). */
const SPANISH: IpaMap = {
  ...BASE_MARKS,
  'ɲ': 'ñ', 'ʎ': 'll', x: 'j', 'θ': 'z', 'ð': 'd', 'β': 'b', 'ɣ': 'g',
  'tʃ': 'ch', 'ʃ': 'sh', h: '', r: 'r', 'ɾ': 'r', j: 'y', w: 'w',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
  'ŋ': 'ng', f: 'f', v: 'v', s: 's', z: 'z', 'ʒ': 'y', l: 'l',
  i: 'i', e: 'e', a: 'a', o: 'o', u: 'u',
  'aɪ': 'ai', 'aʊ': 'au', 'eɪ': 'ei', 'oʊ': 'ou', 'ɔɪ': 'oi', 'uɪ': 'ui',
};

/** French spelling for fr voices. */
const FRENCH: IpaMap = {
  ...BASE_MARKS,
  'ʃ': 'ch', 'ʒ': 'j', 'ŋ': 'ng', 'ɲ': 'gn', 'ʁ': 'r', r: 'r',
  'ɥ': 'ui', j: 'y', w: 'w', h: 'h',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
  f: 'f', v: 'v', s: 's', z: 'z', 'θ': 't', 'ð': 'd', l: 'l',
  'ɑ̃': 'an', 'ɛ̃': 'in', 'ɔ̃': 'on', 'œ̃': 'un',
  i: 'i', y: 'u', 'ø': 'eu', 'œ': 'oe', u: 'ou', e: 'e', 'ə': 'e',
  'ɛ': 'è', o: 'o', 'ɔ': 'o', 'ɑ': 'a',
};

/** German spelling for de voices. */
const GERMAN: IpaMap = {
  ...BASE_MARKS,
  x: 'ch', 'ç': 'ch', 'ʃ': 'sch', 'ʁ': 'r', r: 'r', 'ŋ': 'ng', j: 'j', w: 'w',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
  f: 'f', v: 'w', s: 's', z: 's', h: 'h', l: 'l',
  'iː': 'ie', 'yː': 'ü', 'uː': 'u', 'oː': 'o', 'ɛː': 'e', 'aː': 'a',
  i: 'i', y: 'ü', 'ø': 'ö', 'ʏ': 'ü', u: 'u', e: 'e', 'ɛ': 'e',
  'œ': 'ö', o: 'o', 'ɔ': 'o', a: 'a', 'ɑ': 'a', 'ə': 'e',
  'aɪ': 'ei', 'aʊ': 'au', 'ɔɪ': 'eu',
};

/** Italian: largely phonetic spelling. */
const ITALIAN: IpaMap = {
  ...BASE_MARKS,
  'ʃ': 'sc', 'tʃ': 'ci', 'dʒ': 'gi', 'ɲ': 'gn', 'ʎ': 'gli', 'ŋ': 'ng',
  r: 'r', j: 'i', w: 'u',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'c', g: 'g', m: 'm', n: 'n',
  f: 'f', v: 'v', s: 's', z: 'z', l: 'l',
  i: 'i', e: 'e', 'ɛ': 'e', a: 'a', o: 'o', 'ɔ': 'o', u: 'u',
  'aɪ': 'ai', 'aʊ': 'au', 'ɔɪ': 'oi', 'ɛɪ': 'ei',
};

/** Brazilian Portuguese spelling. */
const PORTUGUESE: IpaMap = {
  ...BASE_MARKS,
  'ɲ': 'nh', 'ʎ': 'lh', 'ʃ': 'ch', 'ʒ': 'j', 'tʃ': 'tch', 'ŋ': 'ng',
  r: 'r', 'ɾ': 'r', j: 'j', w: 'w',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
  f: 'f', v: 'v', s: 's', z: 'z', l: 'l',
  i: 'i', e: 'e', 'ɛ': 'é', a: 'a', 'ɐ': 'a', o: 'o', 'ɔ': 'ó', u: 'u',
  'ɐ̃': 'ã', 'ẽ': 'ẽ', 'ĩ': 'ĩ', 'õ': 'õ', 'ũ': 'ũ',
  'aɪ': 'ai', 'aʊ': 'au', 'ɔɪ': 'oi', 'eɪ': 'ei', 'oʊ': 'ou',
};

/** Japanese IPA -> Hepburn romaji, which ja voices read accurately. */
const JAPANESE: IpaMap = {
  ...BASE_MARKS,
  'tɕ': 'ch', 'ʃ': 'sh', 'ɕ': 'shi', 'dʑ': 'ji', 'tʃ': 'ch', 'dʒ': 'j',
  'ɴ': 'n', 'ɰ': 'w', 'ç': 'h', q: 't', 'ʔ': ', ',
  k: 'k', g: 'g', s: 's', z: 'z', t: 't', d: 'd', n: 'n', h: 'h',
  f: 'f', b: 'b', p: 'p', m: 'm', y: 'y', r: 'r', w: 'w',
  'aː': 'aa', 'iː': 'ii', 'ɯː': 'uu', 'uː': 'uu', 'eː': 'ee', 'oː': 'oo',
  a: 'a', i: 'i', 'ɯ': 'u', u: 'u', e: 'e', o: 'o',
};

export interface LanguageOption {
  bcp47: string;
  label: string;
  map: IpaMap;
}

export const LANGUAGES: LanguageOption[] = [
  { bcp47: 'en-US', label: 'English (US)', map: ENGLISH },
  { bcp47: 'en-GB', label: 'English (UK)', map: ENGLISH },
  { bcp47: 'es-ES', label: 'Spanish (Spain)', map: SPANISH },
  { bcp47: 'es-MX', label: 'Spanish (Mexico)', map: SPANISH },
  { bcp47: 'fr-FR', label: 'French', map: FRENCH },
  { bcp47: 'de-DE', label: 'German', map: GERMAN },
  { bcp47: 'it-IT', label: 'Italian', map: ITALIAN },
  { bcp47: 'pt-BR', label: 'Portuguese (Brazil)', map: PORTUGUESE },
  { bcp47: 'ja-JP', label: 'Japanese', map: JAPANESE },
];

export const UNIVERSAL_MAP = UNIVERSAL;
export const DEFAULT_LANG = 'en-US';

export function mapFor(lang: string): IpaMap {
  const base = lang.toLowerCase().split('-')[0];
  const found =
    LANGUAGES.find((l) => l.bcp47.toLowerCase() === lang.toLowerCase()) ??
    LANGUAGES.find((l) => l.bcp47.toLowerCase().split('-')[0] === base);
  // Layer the universal Latin fallback under the language map so every known
  // IPA symbol gets a pronounceable spelling instead of being spelled out as a letter.
  return found ? { ...UNIVERSAL, ...found.map } : UNIVERSAL;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface SpeakOptions {
  /** Keep /.../ and [...] delimiters instead of stripping them. */
  keepBrackets?: boolean;
}

/**
 * Convert an IPA transcription into text a speech synthesizer pronounces close to
 * the target: strip delimiters, then replace IPA tokens (longest first) with the
 * language-specific spelling from the map.
 */
export function ipaToSpeechText(ipa: string, lang: string, options: SpeakOptions = {}): string {
  const map = mapFor(lang);
  let text = ipa.normalize('NFC');
  if (!options.keepBrackets) text = text.replace(/[/[\]⟨⟩]/g, ' ');
  // Vː (long vowel) -> doubled vowel, which voices read as lengthened
  text = text.replace(/([aeiouyɑɒʌəɜɝɛɪʊøœyʏɶɔɞ])ː/g, '$1$1');
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(keys.map(escapeRegExp).join('|'), 'g');
  text = text.replace(pattern, (token) => map[token] ?? token);
  // Drop any remaining IPA/diacritic glyphs so the synthesizer never spells them out letter by letter.
  text = text.replace(/[ɐ-ʯʰ-˿̀-ͯᴐ-ᶿⱀ-Ɀǀ-ǿƓ-ɏⱠ-Ɀ‿]/gu, '');
  // isolated consonant letters get spelled out by voices; give them a vowel
  text = text.split(/(\s|,)/).map((w) => (/^[bcdfghjklmnpqrstvwxz]$/.test(w) ? (w === 'r' ? 'er' : w === 'l' ? 'el' : w === 'm' ? 'em' : w === 'n' ? 'en' : w + 'uh') : w)).join('');
  return text.replace(/\s+/g, ' ').trim();
}

export interface VoiceLike {
  name: string;
  lang: string;
  default?: boolean;
  voiceURI?: string;
}

/** Pick the best installed voice for a BCP-47 language tag. */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], lang: string): T | undefined {
  const target = lang.toLowerCase();
  const base = target.split('-')[0];
  const exact = voices.filter((v) => v.lang.toLowerCase() === target);
  const sameLanguage = voices.filter((v) => v.lang.toLowerCase().split('-')[0] === base);
  const pool = exact.length > 0 ? exact : sameLanguage;
  return pool.find((v) => v.default) ?? pool[0];
}

/** All language maps keyed by full tag and by base language, plus a universal fallback. */
export function languageMaps(): Record<string, IpaMap> {
  const maps: Record<string, IpaMap> = { __universal: UNIVERSAL };
  for (const l of LANGUAGES) {
    maps[l.bcp47] = l.map;
    maps[l.bcp47.toLowerCase().split('-')[0]] = l.map;
  }
  return maps;
}

/** One alternation pattern over every known IPA token, longest first. */
export function ipaPatternSource(): string {
  const keys = [...new Set(Object.values(languageMaps()).flatMap((m) => Object.keys(m)))];
  keys.sort((a, b) => b.length - a.length);
  return keys.map(escapeRegExp).join('|');
}

export function languageOptions(): { bcp47: string; label: string }[] {
  return LANGUAGES.map((l) => ({ bcp47: l.bcp47, label: l.label }));
}

/** Map a boundary charIndex onto a word index for karaoke-style highlighting. */
export function wordIndexAt(text: string, charIndex: number): number {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  let offset = 0;
  for (let i = 0; i < words.length; i++) {
    const start = text.indexOf(words[i], offset);
    if (start === -1) continue;
    if (charIndex < start + words[i].length) return i;
    offset = start + words[i].length;
  }
  return words.length - 1;
}
