// Checks that the page, its two languages and the captions agree.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { TEXT } from '../src/shared/i18n.js';
import { MODULES } from '../src/shared/modules.js';
import { SAMPLES } from '../src/modules/copy/sample-captions.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../src/modules/copy/index.html');

// The choices offered by one drop-down list on the page
function options(id) {
  const list = html.match(new RegExp(`<select id="${id}"[\\s\\S]*?</select>`))[0];
  return [...list.matchAll(/value="(\w+)"/g)].map((match) => match[1]);
}

test('English and Arabic have the same words, none empty', () => {
  assert.deepEqual(Object.keys(TEXT.ar).sort(), Object.keys(TEXT.en).sort());
  for (const language of ['en', 'ar']) {
    for (const [key, value] of Object.entries(TEXT[language])) {
      assert.ok(value.trim(), `${language}.${key} is empty`);
    }
  }
});

test('every translatable text on the page has a translation', () => {
  for (const [, key] of html.matchAll(/data-i18n="(\w+)"/g)) {
    assert.ok(TEXT.en[key] && TEXT.ar[key], `missing translation: ${key}`);
  }
});

test('every language and tone on the form has sample captions', () => {
  assert.deepEqual(options('captionLanguage').sort(), Object.keys(SAMPLES).sort());
  for (const language of options('captionLanguage')) {
    assert.deepEqual(options('tone').sort(), Object.keys(SAMPLES[language]).sort());
  }
});

test('the ads page has its words in both languages', () => {
  for (const [, key] of read('../src/modules/ads/index.html').matchAll(/data-i18n="(\w+)"/g)) {
    assert.ok(TEXT.en[key] && TEXT.ar[key], `missing translation: ${key}`);
  }
});

test('every module has a name and description in both languages', () => {
  for (const { id } of MODULES) {
    for (const language of ['en', 'ar']) {
      assert.ok(TEXT[language][`name_${id}`] && TEXT[language][`desc_${id}`], `${language}: ${id}`);
    }
  }
});

test('every menu link leads to a page that exists', () => {
  for (const { page } of MODULES.filter((module) => module.page)) {
    assert.ok(existsSync(new URL(`../src${page}`, import.meta.url)), page);
  }
});

test('Git ignores files put in the private data folder', () => {
  const root = new URL('..', import.meta.url);
  // "check-ignore" fails (and so fails this test) if the file is not ignored.
  execFileSync('git', ['check-ignore', '-q', 'data/leads.csv'], { cwd: root });
  execFileSync('git', ['check-ignore', '-q', 'data/meta/report.xlsx'], { cwd: root });
});
