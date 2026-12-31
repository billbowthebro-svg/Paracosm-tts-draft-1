/**
 * Minimal Web Speech API declarations. The plugin worker has no DOM lib, and the
 * host browser provides these globals at runtime in dialog/tool/element renderers.
 */
declare interface SpeechSynthesisEventLike {
  charIndex: number;
  name?: string;
}
declare class SpeechSynthesisUtterance {
  constructor(text?: string);
  text: string;
  lang: string;
  voice: SpeechSynthesisVoice | null;
  volume: number;
  rate: number;
  pitch: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onboundary: ((event: SpeechSynthesisEventLike) => void) | null;
}
declare interface SpeechSynthesisVoice {
  readonly name: string;
  readonly lang: string;
  readonly default: boolean;
  readonly localService: boolean;
  readonly voiceURI: string;
}
declare interface SpeechSynthesis {
  readonly speaking: boolean;
  readonly pending: boolean;
  onvoiceschanged: (() => void) | null;
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
  pause(): void;
  resume(): void;
  getVoices(): SpeechSynthesisVoice[];
}
declare var speechSynthesis: SpeechSynthesis;
interface Window {
  speechSynthesis?: SpeechSynthesis;
  SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance;
}
