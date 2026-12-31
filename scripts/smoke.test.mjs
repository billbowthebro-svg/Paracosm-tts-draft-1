import { test } from 'node:test';
import assert from 'node:assert/strict';
import initialize from '../dist/main.mjs';

function mockApi() {
  const registrations = { preferences: [], tools: [], dialogs: [], components: [], keybindings: [], slashCommands: [], styleTools: [], icons: [] };
  const noop = () => {};
  const api = {
    registrations,
    registerPreference: (p) => { registrations.preferences.push(p); return p.defaultValue; },
    getPreference: (id) => registrations.preferences.find((p) => p.id === id)?.defaultValue,
    registerIcon: (i) => registrations.icons.push(i),
    registerComponent: (c) => registrations.components.push(c),
    registerStyleTool: (t) => registrations.styleTools.push(t),
    registerTool: (t) => registrations.tools.push(t),
    registerDialog: (id, render) => registrations.dialogs.push({ id, render }),
    registerSlashCommand: (c) => registrations.slashCommands.push(c),
    registerKeybinding: (k, cb) => registrations.keybindings.push({ ...k, callback: cb }),
    openDialog: (id, data) => { registrations.opened = { id, data }; },
    logger: { debug: noop, info: noop, warn: noop, error: noop },
  };
  return api;
}

test('the compiled plugin registers the speaker UI and a speakable IPA element', () => {
  const api = mockApi();
  initialize(api);
  const { registrations } = api;

  assert.deepEqual(registrations.preferences.map((p) => p.id), ['language', 'rate', 'pitch', 'volume', 'keep-brackets']);
  assert.equal(registrations.tools.length, 1);
  assert.equal(registrations.tools[0].id, 'ipa-speaker');
  assert.equal(typeof registrations.tools[0].render, 'string');
  assert.equal(registrations.dialogs.length, 1);
  assert.equal(registrations.dialogs[0].id, 'ipa-speaker');
  assert.equal(registrations.components.length, 1);
  assert.equal(registrations.components[0].subtype, 'ipa-tts:pronunciation');
  assert.equal(registrations.slashCommands.length, 1);
  assert.equal(registrations.styleTools.length, 1);

  const element = registrations.slashCommands[0].element;
  assert.equal(element.type, 'custom-inline-text');
  assert.equal(element.subtype, 'ipa-tts:pronunciation');
  assert.equal(element.data.lang, 'en-US');
  assert.equal(element.children[0].text, '/həˈloʊ/');
});

test('the inline renderer source is self-contained and speaks mapped IPA', () => {
  const api = mockApi();
  initialize(api);
  const source = api.registrations.components[0].render;
  // Evaluate in a fresh function scope, as the host does in the browser.
  const render = new Function(`return (${source})`)();
  assert.equal(typeof render, 'function');

  const spoken = [];
  const utterances = [];
  globalThis.window = {
    speechSynthesis: {
      cancel() {},
      getVoices: () => [{ name: 'Test', lang: 'en-US', default: true, voiceURI: 'test', localService: true }],
      speak(u) { spoken.push(u.text); },
    },
    SpeechSynthesisUtterance: class {
      constructor(text) { this.text = text; this.lang = ''; this.voice = null; utterances.push(this); }
    },
  };
  try {
    const element = {
      type: 'custom-inline-text',
      subtype: 'ipa-tts:pronunciation',
      html: '<span>/həˈloʊ/</span>',
      data: { lang: 'en-US' },
      children: [{ text: '/həˈloʊ/' }],
    };
    const updates = [];
    const rendered = render({
      React: { createElement: (type, props, ...children) => ({ type, props, children }) },
      components: { Box: 'Box', Button: 'Button' },
      element,
      updateElement: (changes) => updates.push(changes),
      readOnly: false,
      configurationReadOnly: false,
      children: ['/həˈloʊ/'],
    });
    const [button] = rendered.children;
    button.props.onClick();
    assert.deepEqual(spoken, ['huhloh']);
    assert.equal(utterances[0].lang, 'en-US');
    assert.equal(utterances[0].voice.voiceURI, 'test');
  } finally {
    delete globalThis.window;
  }
});

test('the keyboard shortcut opens the speaker dialog with preference values', () => {
  const api = mockApi();
  initialize(api);
  const binding = api.registrations.keybindings[0];
  assert.equal(binding.id, 'open-speaker');
  assert.equal(binding.allowInEditor, true);
  binding.callback({ userId: 'user-1' });
  assert.equal(api.registrations.opened.id, 'ipa-speaker');
  assert.equal(api.registrations.opened.data.lang, 'en-US');
  assert.equal(api.registrations.opened.data.rate, 1);
});
