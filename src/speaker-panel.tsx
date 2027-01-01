import * as React from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import type { PluginToolRenderProps } from '@paracosm/plugin';
import { DEFAULT_LANG, LANGUAGES, ipaToSpeechText, pickVoice, wordIndexAt } from './shared/ipa';

interface PanelSettings {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  keepBrackets?: boolean;
}

/**
 * The host may re-evaluate and remount the panel renderer on every update, which
 * would reset React state to its initial value on each keystroke. Persist every
 * field in a browser-global store so a remount restores the current values.
 */
function usePersistent<T>(key: string, initial: T): [T, (value: T) => void] {
  const w = window as unknown as { __ipaTtsStore?: Record<string, unknown> };
  const store = (w.__ipaTtsStore ??= {});
  const [value, setValue] = React.useState<T>((store[key] as T | undefined) ?? initial);
  const set = (next: T) => {
    store[key] = next;
    setValue(next);
  };
  return [value, set];
}

/**
 * Left-panel IPA speaker. Runs in the browser, so it can use the Web Speech API.
 * Preferences registered by the worker arrive via dialog `data` when the speaker
 * is opened with the keyboard shortcut.
 */
export default function IpaSpeaker({ data, onClose }: PluginToolRenderProps) {
  const initial = (data ?? {}) as PanelSettings;
  const [ipa, setIpa] = usePersistent('ipa', '/həˈloʊ wɜːld/');
  const [lang, setLang] = usePersistent('lang', initial.lang ?? DEFAULT_LANG);
  const [voiceURI, setVoiceURI] = usePersistent('voiceURI', '');
  const [rate, setRate] = usePersistent('rate', initial.rate ?? 1);
  const [pitch, setPitch] = usePersistent('pitch', initial.pitch ?? 1);
  const [volume, setVolume] = usePersistent('volume', initial.volume ?? 1);
  const [keepBrackets, setKeepBrackets] = usePersistent('keepBrackets', initial.keepBrackets ?? false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = React.useState(false);
  const [activeWord, setActiveWord] = React.useState(-1);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  React.useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis!.getVoices());
    load();
    window.speechSynthesis!.onvoiceschanged = load;
    return () => {
      window.speechSynthesis!.onvoiceschanged = null;
    };
  }, [supported]);

  const speechText = ipaToSpeechText(ipa, lang, { keepBrackets });
  const words = speechText.split(/\s+/).filter((w) => w.length > 0);

  const speak = () => {
    if (!supported || !speechText) return;
    const synth = window.speechSynthesis!;
    synth.cancel();
    const utterance = new window.SpeechSynthesisUtterance!(speechText);
    utterance.lang = lang;
    const voice = voices.find((v) => v.voiceURI === voiceURI) ?? pickVoice(voices, lang);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.onboundary = (event) => setActiveWord(wordIndexAt(speechText, event.charIndex));
    utterance.onend = () => {
      setSpeaking(false);
      setActiveWord(-1);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setActiveWord(-1);
    };
    setSpeaking(true);
    synth.speak(utterance);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis!.cancel();
    setSpeaking(false);
    setActiveWord(-1);
  };

  const languageOptions = LANGUAGES.some((l) => l.bcp47 === lang)
    ? LANGUAGES
    : [...LANGUAGES, { bcp47: lang, label: `Custom (${lang})`, map: {} as never }];

  return (
    <Stack spacing={1.5} sx={{ p: 1 }}>
      <Typography variant="subtitle2">IPA Speaker</Typography>
      {!supported && (
        <Alert severity="warning">This browser does not support the Web Speech API, so playback is unavailable.</Alert>
      )}
      <TextField
        label="IPA transcription"
        multiline
        minRows={2}
        fullWidth
        value={ipa}
        onChange={(e) => setIpa(e.target.value)}
        placeholder="/həˈloʊ/"
      />
      <TextField select fullWidth label="Language" value={lang} onChange={(e) => setLang(e.target.value)} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }}>
        {languageOptions.map((l) => (
          <option key={l.bcp47} value={l.bcp47}>
            {l.label}
          </option>
        ))}
      </TextField>
      <TextField
        select
        fullWidth
        label="Voice"
        value={voiceURI}
        onChange={(e) => setVoiceURI(e.target.value)}
        SelectProps={{ native: true }} InputLabelProps={{ shrink: true }}
      >
        <option value="">Auto (best match for language)</option>
        {voices.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} ({v.lang})
          </option>
        ))}
      </TextField>
      <Stack direction="row" spacing={1}>
        <TextField
          type="number"
          label="Rate"
          value={rate}
          inputProps={{ min: 0.5, max: 2, step: 0.1 }}
          onChange={(e) => setRate(Number(e.target.value))}
        />
        <TextField
          type="number"
          label="Pitch"
          value={pitch}
          inputProps={{ min: 0, max: 2, step: 0.1 }}
          onChange={(e) => setPitch(Number(e.target.value))}
        />
        <TextField
          type="number"
          label="Volume"
          value={volume}
          inputProps={{ min: 0, max: 1, step: 0.1 }}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </Stack>
      <FormControlLabel
        control={<Checkbox checked={keepBrackets} onChange={(e) => setKeepBrackets(e.target.checked)} />}
        label="Keep IPA brackets when speaking"
      />
      <Stack direction="row" spacing={1}>
        <Button variant="contained" disabled={!supported || speaking || !speechText} onClick={speak}>
          Speak
        </Button>
        <Button variant="outlined" disabled={!speaking} onClick={stop}>
          Stop
        </Button>
        <Button onClick={onClose}>Close</Button>
      </Stack>
      {speechText && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            Heard as: {speechText}
          </Typography>
          <Typography variant="body2">
            {words.map((w, i) => (
              <Box key={i} component="span" sx={i === activeWord ? { fontWeight: 700, textDecoration: 'underline' } : undefined}>
                {w}{' '}
              </Box>
            ))}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}
