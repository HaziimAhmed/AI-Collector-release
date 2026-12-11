// Checks the project brief (step F2): it starts empty and stays private.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT } from '../src/shared/i18n.js';
import { FIELDS, cleanBrief, missingFields, isEmpty, toFile, fromFile } from '../src/modules/audience/answers.js';

const read = (name) => readFileSync(new URL(`../src/modules/audience/${name}`, import.meta.url), 'utf8');
const html = read('index.html');
const code = read('audience.js');

test('the page starts with nothing filled in', () => {
  assert.doesNotMatch(html, /\svalue=|\schecked\b|<option|placeholder=/);
  assert.doesNotMatch(html, /<textarea[^>]*>[^<]+<\/textarea>/);
  assert.match(html, /<form[^>]*autocomplete="off"/);
  assert.ok(isEmpty(cleanBrief({})));
  assert.equal(cleanBrief({}).nameInSearch, false);
});

// If this fails, a project could be remembered and reach the next one.
test('the brief is never stored by the browser', () => {
  assert.doesNotMatch(code + read('answers.js'), /localStorage|sessionStorage|indexedDB|document\.cookie|caches\./);
});

test('the page has no business, place or currency built in', () => {
  const text = Object.entries(TEXT.en).concat(Object.entries(TEXT.ar))
    .filter(([key]) => key.startsWith('aud_'))
    .map(([, value]) => value)
    .join(' ');
  assert.doesNotMatch(text + html, /egypt|cairo|\bEGP\b|whatsapp|real estate|مصر|القاهرة|الجنيه|واتساب|عقار/i);
});

test('the form has every field, and warns for the required ones', () => {
  for (const { id, required, area } of FIELDS) {
    assert.match(html, new RegExp(`<${area ? 'textarea' : 'input type="text"'} id="${id}" name="${id}"`), id);
    assert.equal(html.includes(`id="${id}-error"`), Boolean(required), id);
  }
});

test('missing required answers are listed, and "Unknown" counts as an answer', () => {
  assert.deepEqual(missingFields(cleanBrief({ offer: '  ' })),
    ['offer', 'price', 'buyerPlaces', 'goal', 'response', 'languages']);
  const all = Object.fromEntries(FIELDS.map(({ id }) => [id, 'Unknown']));
  assert.deepEqual(missingFields(cleanBrief(all)), []);
});

test('a saved brief opens again, and only known fields are read', () => {
  const brief = cleanBrief({ offer: ' Test item \n\n second line ', price: '10 units', nameInSearch: 'on' });
  assert.equal(brief.offer, 'Test item\nsecond line');
  assert.deepEqual(fromFile(toFile(brief)), brief);

  const opened = fromFile(JSON.stringify({
    type: 'ai-collector-brief', version: 1,
    brief: { offer: 'x', history: 'old', price: 5, nameInSearch: 'yes' },
  }));
  assert.equal(opened.history, undefined);
  assert.equal(opened.price, '');
  assert.equal(opened.nameInSearch, false);
});

test('other files are refused', () => {
  for (const text of ['', 'not json', 'null', '{}', '{"type":"ai-collector-brief","version":2,"brief":{}}']) {
    assert.equal(fromFile(text), null, text);
  }
});

test('every word of the page exists in both languages', () => {
  const keys = [...html.matchAll(/data-i18n="(\w+)"/g), ...code.matchAll(/(?:text|words\(\))\.(aud_\w+)|say\('(aud_\w+)'\)/g)]
    .map((m) => m[1] || m[2]);
  for (const key of keys.concat(FIELDS.map(({ id }) => `aud_${id}`))) {
    assert.ok(TEXT.en[key] && TEXT.ar[key], `missing translation: ${key}`);
  }
});
