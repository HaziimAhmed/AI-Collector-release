// Builds the header and menu that every page shares.
// A page says which module it is with <body data-module="...">.

import { applyLanguage, getLanguage } from './i18n.js';
import { MODULES } from './modules.js';

// Creates an element. "key" is the name of its words in i18n.js.
export function make(tag, { key, text, ...properties } = {}) {
  const element = document.createElement(tag);
  Object.assign(element, properties);
  if (key) element.dataset.i18n = key;
  if (text) element.textContent = text;
  return element;
}

// A box with typed text follows the direction of that text. An empty box has
// no direction of its own, so it follows the page: right to left in Arabic.
export function followText(box) {
  if (!box.matches?.('input[type="text"], textarea')) return;
  if (box.value) box.dir = 'auto';
  else box.removeAttribute('dir');
}
document.addEventListener('input', (event) => followText(event.target));

const current = document.body.dataset.module;

function menuItem({ id, page }) {
  const item = make('li');
  if (!page) {
    // Not built yet: shown, but not clickable.
    item.append(make('span', { key: `name_${id}`, className: 'soon' }));
    return item;
  }
  const link = make('a', { key: `name_${id}`, href: page });
  if (id === current) link.setAttribute('aria-current', 'page');
  item.append(link);
  return item;
}

const top = make('div', { className: 'top' });
const title = make('h1');
title.append(make('a', { href: '/index.html', text: 'AI-Collector', className: 'brand' }));
const switchButton = make('button', { type: 'button', id: 'language-switch', className: 'secondary' });
top.append(title, switchButton);

const menu = make('nav');
const list = make('ul');
list.append(menuItem({ id: 'home', page: '/index.html' }), ...MODULES.map(menuItem));
menu.append(list);

document.querySelector('header').append(top, make('p', { key: 'tagline' }), menu);

switchButton.addEventListener('click', () => {
  applyLanguage(getLanguage() === 'en' ? 'ar' : 'en');
});

applyLanguage(getLanguage());
menu.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
