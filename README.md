# IPA Pronunciation Speaker (Paracosm plugin)

Speak International Phonetic Alphabet (IPA) transcriptions aloud from Paracosm, as
accurately as the browser's speech synthesizer allows.

## Features

- **IPA Speaker panel** (left panel → *IPA Speaker*) or **Ctrl+Alt+A**: type or paste an
  IPA transcription, pick a language and voice, adjust rate/pitch/volume, and press
  **Speak**. The word being spoken is highlighted as it is read.
- **Inline pronunciations in notes**: the `/IPA pronunciation` slash command or the
  Style Bar button inserts an editable IPA element with a ▶ button and a per-element
  language selector.
- **Accuracy mapping**: browser voices speak orthography, not IPA, so the plugin maps
  IPA segments to language-specific spelling before speaking (longest-token-first, so
  diphthongs and affricates win). Dedicated maps for English (US/UK), Spanish, French,
  German, Italian, Portuguese (BR), and Japanese (Hepburn romaji); other languages fall
  back to a generic Latin mapping. Stress marks, length marks, and tie bars are handled.
- **Preferences**: default language, rate, pitch, volume, and whether to keep IPA
  brackets when speaking.

## Build

Requires Node.js 24+ and pnpm.

```sh
pnpm install
pnpm run package   # -> releases/ipa-tts-1.0.0.zip
```

Install the ZIP through **Plugins** in the Paracosm Server Settings, activate it, and
restart Paracosm.

## How it works

- `src/main.ts` is the worker entry: it registers preferences, the panel tool, dialog,
  keybinding, slash command, Style Bar tool, and the inline element renderer.
- `src/speaker-panel.tsx` is the browser-side speaker UI (bundled via the devkit's
  `?dialog` mechanism) and uses the Web Speech API.
- `src/shared/ipa.ts` is the shared IPA→spelling engine. The inline element renderer is
  a self-contained function source (the host evaluates it in the browser), so the maps
  are embedded into it as JSON at build time.
