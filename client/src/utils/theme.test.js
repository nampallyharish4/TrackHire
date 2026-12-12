import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DARK_THEME,
  LIGHT_THEME,
  resolveInitialTheme,
  getNextTheme,
} from './theme.js';

test('resolveInitialTheme honors valid stored preference over system preference', () => {
  assert.equal(resolveInitialTheme('dark', false), DARK_THEME);
  assert.equal(resolveInitialTheme('light', true), LIGHT_THEME);
});

test('resolveInitialTheme falls back to system preference when stored value is missing or invalid', () => {
  assert.equal(resolveInitialTheme(null, true), DARK_THEME);
  assert.equal(resolveInitialTheme(undefined, false), LIGHT_THEME);
  assert.equal(resolveInitialTheme('sepia', true), DARK_THEME);
  assert.equal(resolveInitialTheme('', false), LIGHT_THEME);
});

test('getNextTheme toggles cleanly between light and dark', () => {
  assert.equal(getNextTheme(LIGHT_THEME), DARK_THEME);
  assert.equal(getNextTheme(DARK_THEME), LIGHT_THEME);
});
