import type { PluginAPI, PluginSlashCommand } from '@paracosm/plugin';
import { DEFAULT_LANG, ipaPatternSource, languageMaps, languageOptions } from './shared/ipa';
import speakerPanel from './speaker-panel.tsx?dialog';

const IPA_SUBTYPE = 'ipa-tts:pronunciation';

type IpaElement = NonNullable<PluginSlashCommand['element']>;

function ipaElement(lang: string): IpaElement {
  return {
    type: 'custom-inline-text',
    subtype: IPA_SUBTYPE,
    html: '<span>/həˈloʊ/</span>',
    data: { lang },
    children: [{ text: '/həˈloʊ/' }],
  };
}

/**
 * Self-contained browser renderer for inline IPA elements. The host evaluates this
 * source in the browser, so it cannot close over worker imports; the IPA maps and
 * token pattern are embedded as JSON instead.
 */
function inlineRenderer(): string {
  const maps = JSON.stringify(languageMaps());
  const pattern = JSON.stringify(ipaPatternSource());
  const langs = JSON.stringify(languageOptions());
  return `function IpaPronunciation(props) {
  var React = props.React;
  var components = props.components;
  var element = props.element;
  var updateElement = props.updateElement;
  var readOnly = props.readOnly;
  var configurationReadOnly = props.configurationReadOnly;
  var MAPS = ${maps};
  var PATTERN = new RegExp(${pattern}, 'g');
  var LANGS = ${langs};
  var data = element.data || {};
  var lang = typeof data.lang === 'string' && data.lang ? data.lang : 'en-US';
  var text = (element.children || []).map(function (c) { return c.text || ''; }).join('');
  function mapFor(l) {
    var key = String(l).toLowerCase();
    return MAPS[key] || MAPS[key.split('-')[0]] || MAPS['__universal'];
  }
  function speechText(ipa, l) {
    var map = mapFor(l);
    var t = ipa.replace(/[/[\\]⟨⟩]/g, ' ').replace(PATTERN, function (m) {
      return Object.prototype.hasOwnProperty.call(map, m) ? map[m] : m;
    });
    return t.replace(/\\s+/g, ' ').trim();
  }
  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function speak() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    var raw = text.replace(/\\s+/g, ' ').trim();
    if (!raw) return;
    var synth = window.speechSynthesis;
    synth.cancel();
    var u = new window.SpeechSynthesisUtterance(speechText(raw, lang));
    u.lang = lang;
    var voices = synth.getVoices();
    var base = lang.toLowerCase().split('-')[0];
    var pool = voices.filter(function (v) { return v.lang.toLowerCase() === lang.toLowerCase(); });
    if (!pool.length) pool = voices.filter(function (v) { return v.lang.toLowerCase().split('-')[0] === base; });
    var voice = pool.filter(function (v) { return v.default; })[0] || pool[0];
    if (voice) u.voice = voice;
    synth.speak(u);
  }
  return React.createElement(components.Box, { component: 'span' },
    React.createElement(components.Button, {
      size: 'small',
      variant: 'text',
      disabled: readOnly || !text.trim(),
      onClick: speak,
      title: 'Speak pronunciation',
      sx: { minWidth: 0, px: 0.5, verticalAlign: 'baseline' }
    }, '▶'),
    props.children,
    !configurationReadOnly ? React.createElement('select', {
      value: lang,
      title: 'Pronunciation language',
      onClick: function (e) { e.stopPropagation(); },
      onMouseDown: function (e) { e.stopPropagation(); },
      onChange: function (e) {
        updateElement({ data: Object.assign({}, data, { lang: e.target.value }), html: '<span>' + escapeHtml(text) + '</span>' });
      }
    }, LANGS.map(function (l) {
      return React.createElement('option', { key: l.bcp47, value: l.bcp47 }, l.label);
    })) : null
  );
}`;
}

/** The host injects the API. All imports from @paracosm/plugin are type-only. */
export default function initialize(api: PluginAPI) {
  const language = String(
    api.registerPreference({ id: 'language', label: 'Default pronunciation language', type: 'string', defaultValue: DEFAULT_LANG }),
  );
  api.registerPreference({ id: 'rate', label: 'Speech rate', type: 'number', defaultValue: 1, min: 0.5, max: 2 });
  api.registerPreference({ id: 'pitch', label: 'Speech pitch', type: 'number', defaultValue: 1, min: 0, max: 2 });
  api.registerPreference({ id: 'volume', label: 'Speech volume', type: 'number', defaultValue: 1, min: 0, max: 1 });
  api.registerPreference({
    id: 'keep-brackets',
    label: 'Keep IPA brackets when speaking',
    type: 'boolean',
    defaultValue: false,
  });

  api.registerIcon({
    id: 'speaker',
    name: 'Speaker',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  });

  api.registerComponent({ subtype: IPA_SUBTYPE, render: inlineRenderer() });

  api.registerSlashCommand({
    id: 'ipa',
    label: 'IPA pronunciation',
    description: 'Insert a speakable IPA pronunciation',
    element: ipaElement(language),
  });

  api.registerStyleTool({
    id: 'ipa',
    label: 'Insert IPA pronunciation',
    icon: 'plugin:ipa-tts:speaker',
    element: ipaElement(language),
  });

  api.registerTool({
    id: 'ipa-speaker',
    label: 'IPA Speaker',
    icon: 'plugin:ipa-tts:speaker',
    render: speakerPanel,
  });
  api.registerDialog('ipa-speaker', speakerPanel);

  api.registerKeybinding(
    { id: 'open-speaker', label: 'Open IPA Speaker', shortcut: 'Ctrl+Alt+A', allowInEditor: true },
    () =>
      api.openDialog('ipa-speaker', {
        lang: api.getPreference('language'),
        rate: api.getPreference('rate'),
        pitch: api.getPreference('pitch'),
        volume: api.getPreference('volume'),
        keepBrackets: api.getPreference('keep-brackets'),
      }),
  );
}
