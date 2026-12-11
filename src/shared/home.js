// The home page: one card for each module.

import { make } from './layout.js';
import { MODULES } from './modules.js';
import { applyLanguage, getLanguage } from './i18n.js';

const cards = MODULES.map(({ id, phase, page }) => {
  const card = make('section', { className: 'card' });
  card.append(make('h2', { key: `name_${id}` }), make('p', { key: `desc_${id}` }));

  if (page) {
    card.append(make('a', { key: 'open', href: page, className: 'open' }));
  } else {
    const status = make('p', { className: 'status' });
    status.append(
      make('span', { key: 'soon' }),
      ' · ',
      make('span', { key: 'phase' }),
      ` ${phase}`,
    );
    card.append(status);
  }
  return card;
});

document.getElementById('module-list').append(...cards);
applyLanguage(getLanguage()); // translate the cards just added
