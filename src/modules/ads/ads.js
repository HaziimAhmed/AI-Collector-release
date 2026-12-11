// Meta Ads Intelligence: choose a report file and show it as a table.

import { make } from '../../shared/layout.js';
import { TEXT, getLanguage } from '../../shared/i18n.js';
import { readReport } from './report.js';
import { adMetrics, totals, byCampaign, byKind, fillKinds } from './metrics.js';
import { LIMITS, ORDER, suggest, warnings } from './rules.js';

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB is far more than a normal report

const input = document.getElementById('report-file');
const output = document.getElementById('report');
let report = null; // kept only while the page is open
// Your target cost per result, one for each campaign and result type.
// Also kept only while the page is open.
const targets = new Map();
const targetKey = (campaign, kind) => JSON.stringify([campaign, kind]);

// The columns of each table
const KIND_TABLE = ['kind', 'spend', 'results', 'cpr'];
const CAMPAIGN_TABLE = ['campaign', 'kind', 'spend', 'results', 'cpr', 'impressions', 'clicks', 'ctr', 'cpm'];
const AD_TABLE = ['ad', 'campaign', 'kind', 'spend', 'results', 'cpr', 'ctr', 'cpm', 'frequency',
  'adset', 'delivery', 'whatsapp', 'leads', 'impressions', 'reach', 'clicks', 'start', 'end'];
const TOTALS = ['spend', 'impressions', 'clicks', 'ctr', 'cpm', 'whatsapp', 'leads'];

const TWO_DECIMALS = ['spend', 'cpr', 'cpm', 'ctr', 'frequency'];
const MONEY = ['spend', 'cpr', 'cpm'];

function label(key) {
  const words = TEXT[getLanguage()];
  const name = words[`col_${key}`];
  return MONEY.includes(key) && report.currency ? `${name} (${report.currency})` : name;
}

// "—" means the number is unknown or cannot be worked out; it is not zero.
function format(key, row) {
  const words = TEXT[getLanguage()];
  if (key === 'kind') return row.kind ? words[`kind_${row.kind}`] : '—';
  const value = row[key];
  if (value === null || value === '') return '—';
  if (key === 'delivery') return words[`delivery_${value}`] ?? value;
  if (typeof value !== 'number') return value;
  const digits = TWO_DECIMALS.includes(key)
    ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : {};
  return value.toLocaleString('en-US', digits) + (key === 'ctr' ? '%' : '');
}

function table(title, columns, rows) {
  const header = make('tr');
  header.append(...columns.map((key) => make('th', { scope: 'col', text: label(key) })));

  const body = make('tbody');
  for (const row of rows) {
    const line = make('tr');
    for (const key of columns) {
      line.append(make('td', {
        textContent: format(key, row),
        dir: typeof row[key] === 'number' ? 'ltr' : 'auto',
      }));
    }
    body.append(line);
  }

  const head = make('thead');
  head.append(header);
  const element = make('table');
  element.append(head, body);
  const scroller = make('div', { className: 'table-scroll', tabIndex: 0 });
  scroller.append(element);
  return [make('h3', { text: title }), scroller];
}

function totalsList(values) {
  const list = make('dl', { className: 'totals' });
  for (const key of TOTALS) {
    const item = make('div');
    item.append(
      make('dt', { text: label(key) }),
      make('dd', { textContent: format(key, values), dir: 'ltr' }),
    );
    list.append(item);
  }
  return list;
}

// One box for each campaign, to type its target cost per result.
function targetForm(suggestions) {
  const words = TEXT[getLanguage()];
  const lines = byCampaign(report.rows).filter((line) => line.kind);

  const boxes = lines.map((line, index) => {
    const key = targetKey(line.campaign, line.kind);
    const id = `target-${index}`;
    const text = make('label', { htmlFor: id });
    const name = make('bdi', { text: line.campaign });
    let kind = words[`kind_${line.kind}`];
    if (report.currency) kind += ` — ${report.currency}`;
    text.append(name, ` (${kind})`);

    const input = make('input', {
      type: 'number', id, min: '0', step: 'any', inputMode: 'decimal', dir: 'ltr',
      value: targets.get(key) ?? '',
    });
    // Only the suggestions are redrawn, so typing is never interrupted.
    input.addEventListener('input', () => {
      targets.set(key, input.value);
      fillSuggestions(suggestions);
    });

    const box = make('div');
    box.append(text, input);
    return box;
  });

  const form = make('div', { className: 'targets' });
  form.append(...boxes);
  return form;
}

function suggestionCard({ ad, target, action, reason }) {
  const words = TEXT[getLanguage()];
  const card = make('div', { className: `advice advice-${action}` });

  const head = make('p', { className: 'advice-head' });
  head.append(
    make('strong', { className: 'verdict', text: words[`action_${action}`] }),
    ' ',
    make('bdi', { text: ad.ad || '—' }),
  );

  const campaign = make('p', { className: 'advice-campaign' });
  campaign.append(make('bdi', { text: ad.campaign }));

  const numbers = ['spend', 'results', 'cpr']
    .map((key) => `${label(key)}: ${format(key, ad)}`);
  if (target > 0) {
    numbers.push(`${words.target}: ${target.toLocaleString('en-US', { maximumFractionDigits: 2 })}`);
  }

  card.append(
    head,
    campaign,
    make('p', { text: words[`reason_${reason}`] }),
    make('p', { className: 'advice-numbers', text: numbers.join(' · ') }),
  );
  for (const warning of warnings(ad)) {
    card.append(make('p', { className: 'warning', text: words[`warn_${warning}`] }));
  }
  return card;
}

function fillSuggestions(container) {
  const words = TEXT[getLanguage()];
  const items = fillKinds(report.rows).map((row) => {
    const ad = adMetrics(row);
    const target = Number(targets.get(targetKey(ad.campaign, ad.kind)));
    return { ad, target, ...suggest(ad, target) };
  });
  items.sort((a, b) => ORDER.indexOf(a.action) - ORDER.indexOf(b.action));

  const counts = ORDER
    .map((action) => [action, items.filter((item) => item.action === action).length])
    .filter(([, count]) => count)
    .map(([action, count]) => `${words[`action_${action}`]}: ${count}`);

  container.replaceChildren(
    make('p', { className: 'advice-counts', text: counts.join(' · ') }),
    ...items.map(suggestionCard),
  );
}

// The rules in words, using the same numbers as rules.js.
function rulesList() {
  const words = TEXT[getLanguage()];
  const list = make('ul', { className: 'rules' });
  for (const action of ['stop', 'keep', 'fix', 'wait']) {
    const text = words[`rule_${action}`].replace(/\{(\w+)\}/g, (_, name) => LIMITS[name]);
    list.append(make('li', { textContent: `${words[`action_${action}`]}: ${text}` }));
  }
  return list;
}

function show() {
  if (!report) return;
  const words = TEXT[getLanguage()];
  output.hidden = false;

  if (report.error) {
    let message = words[`error_${report.error}`];
    if (report.missing) message += ` ${report.missing.map((key) => words[`col_${key}`]).join(', ')}`;
    output.replaceChildren(make('p', { className: 'error', text: message }));
    return;
  }

  let summary = `${words.rowsRead} ${report.rows.length}`;
  if (report.skipped) summary += ` · ${words.rowsSkipped} ${report.skipped}`;

  const suggestions = make('div', { ariaLive: 'polite' });
  fillSuggestions(suggestions);

  output.replaceChildren(
    make('p', { text: summary }),
    make('h3', { text: words.titleTargets }),
    make('p', { text: words.targetHelp }),
    targetForm(suggestions),
    make('h3', { text: words.titleAdvice }),
    make('p', { className: 'status', text: words.adviceNote }),
    rulesList(),
    suggestions,
    make('h3', { text: words.titleTotals }),
    totalsList(totals(report.rows)),
    ...table(words.titleKinds, KIND_TABLE, byKind(report.rows)),
    ...table(words.titleCampaigns, CAMPAIGN_TABLE, byCampaign(report.rows)),
    ...table(words.titleAds, AD_TABLE, report.rows.map(adMetrics)),
    make('p', { className: 'status', text: words.reachNote }),
  );
}

input.addEventListener('change', async () => {
  const file = input.files[0];
  if (!file) return;

  const fileName = document.getElementById('file-name');
  delete fileName.dataset.i18n; // a file name is never translated
  fileName.textContent = file.name;

  targets.clear(); // a new report starts with empty targets

  if (file.size > MAX_SIZE) {
    report = { error: 'size' };
  } else {
    try {
      report = readReport(await file.text());
    } catch {
      report = { error: 'read' };
    }
  }
  show();
});

// Redraw the table when the page language changes.
document.addEventListener('app:language', show);
