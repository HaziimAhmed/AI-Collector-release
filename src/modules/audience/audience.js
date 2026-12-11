// The project brief page. A brief lives only on the open page, unless the owner
// saves it to a file. Nothing is remembered by the browser or sent anywhere.

import { make, followText } from '../../shared/layout.js'; // also adds header, menu and language
import { TEXT, getLanguage } from '../../shared/i18n.js';
import { FIELDS, cleanBrief, missingFields, isEmpty, toFile, fromFile } from './answers.js';

const MAX_FILE = 100 * 1024; // a brief is far smaller than this
// The date and time keep one project's file from replacing another's. Nothing
// about the business goes into the name.
const fileName = () => `project-brief-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.json`;

const form = document.getElementById('brief-form');
const summary = document.getElementById('summary');
const status = document.getElementById('brief-status');
const fileInput = document.getElementById('brief-file');

let checked = null; // the brief at the last "Check my brief"
let unsaved = false; // typed text that is not in any file

const words = () => TEXT[getLanguage()];
const current = () => cleanBrief(Object.fromEntries(new FormData(form)));

// Shows a message under the buttons, in the page language.
function say(key) {
  if (key) status.dataset.i18n = key;
  else delete status.dataset.i18n;
  status.textContent = key ? words()[key] : '';
}

// Shows or removes the warning under a required field.
function warn(id, isMissing) {
  const box = document.getElementById(id);
  document.getElementById(`${id}-error`).hidden = !isMissing;
  if (isMissing) {
    box.setAttribute('aria-invalid', 'true');
    box.setAttribute('aria-describedby', `${id}-error`);
  } else {
    box.removeAttribute('aria-invalid');
    box.removeAttribute('aria-describedby');
  }
}

// Empties everything, so nothing from one project can reach the next.
function startEmpty() {
  form.reset();
  for (const { id } of FIELDS) followText(document.getElementById(id));
  fileInput.value = '';
  checked = null;
  unsaved = false;
  summary.hidden = true;
  summary.replaceChildren();
  for (const { id, required } of FIELDS) {
    if (required) warn(id, false);
  }
  say('');
}

const mayDiscard = () => !unsaved || window.confirm(words().aud_discard);

function showSummary() {
  if (!checked) return;
  const text = words();
  summary.hidden = false;

  const list = make('dl', { className: 'answers' });
  for (const { id } of FIELDS) {
    list.append(
      make('dt', { text: text[`aud_${id}`] }),
      // textContent never runs typed text as code
      make('dd', { textContent: checked[id] || text.aud_noAnswer, dir: checked[id] ? 'auto' : '' }),
    );
  }
  list.append(
    make('dt', { text: text.aud_nameInSearch }),
    make('dd', { text: checked.nameInSearch ? text.aud_yes : text.aud_no }),
  );

  const missing = missingFields(checked).length;
  summary.replaceChildren(
    make('h3', { text: text.aud_summaryTitle }),
    make('p', { className: missing ? 'error' : '', text: missing ? text.aud_incomplete : text.aud_complete }),
    list,
    make('p', { className: 'status', text: text.aud_summaryNote }),
  );
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stay on the page instead of reloading it
  checked = current();
  const missing = missingFields(checked);
  for (const { id, required } of FIELDS) {
    if (required) warn(id, missing.includes(id));
  }
  showSummary();
  if (missing.length) document.getElementById(missing[0]).focus();
});

form.addEventListener('input', (event) => {
  unsaved = true;
  say('');
  summary.hidden = true; // it would no longer match what is typed
  checked = null;
  const field = FIELDS.find(({ id }) => id === event.target.id);
  if (field?.required && event.target.value.trim()) warn(field.id, false);
});

document.getElementById('save-brief').addEventListener('click', async () => {
  const brief = current();
  if (isEmpty(brief)) return say('aud_nothing');
  const content = toFile(brief);
  try {
    if (window.showSaveFilePicker) {
      // The browser asks where to put the file.
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName(),
        types: [{ accept: { 'application/json': ['.json'] } }],
      });
      const writer = await handle.createWritable();
      await writer.write(content);
      await writer.close();
      say('aud_saved');
    } else {
      // Other browsers download it.
      const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
      make('a', { href: url, download: fileName() }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say('aud_downloaded');
    }
    unsaved = false;
  } catch (error) {
    if (error.name !== 'AbortError') say('aud_saveFailed'); // AbortError: cancelled
  }
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file) return;
  let brief = null;
  if (file.size <= MAX_FILE) {
    try {
      brief = fromFile(await file.text());
    } catch {
      brief = null;
    }
  }
  fileInput.value = ''; // so the same file can be chosen again
  if (!brief) return say('aud_badFile'); // what is typed stays as it was
  if (!mayDiscard()) return;

  startEmpty(); // the file replaces everything; nothing is mixed
  for (const { id } of FIELDS) {
    const box = document.getElementById(id);
    box.value = brief[id];
    followText(box);
  }
  document.getElementById('nameInSearch').checked = brief.nameInSearch;
  say('aud_opened');
});

document.getElementById('new-brief').addEventListener('click', () => {
  if (!mayDiscard()) return;
  startEmpty();
  document.getElementById('offer').focus();
});

// Some browsers bring old text back after "Back" or a reload. Clear it.
window.addEventListener('pageshow', startEmpty);

// The browser asks before closing a page with unsaved text.
window.addEventListener('beforeunload', (event) => {
  if (unsaved) event.preventDefault();
});

// Redraw the summary when the page language changes.
document.addEventListener('app:language', showSummary);
