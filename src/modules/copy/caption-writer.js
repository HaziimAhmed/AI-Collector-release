// The Caption Writer: reads the form and shows the result.

import '../../shared/layout.js'; // header, menu and page language
import { TEXT, getLanguage } from '../../shared/i18n.js';
import { makeCaptions } from './sample-captions.js';

const form = document.getElementById('caption-form');
const result = document.getElementById('result');
const topicInput = document.getElementById('topic');
const topicError = document.getElementById('topic-error');

let choices = null; // what the user picked at the last "Generate"

// How each caption language is written
const WRITING = {
  arz: { lang: 'ar-EG', dir: 'rtl' },
  msa: { lang: 'ar', dir: 'rtl' },
  en: { lang: 'en', dir: 'ltr' },
};

function paragraph(text, className) {
  const element = document.createElement('p');
  element.textContent = text; // textContent never runs typed text as code
  element.className = className;
  return element;
}

// One caption with its Copy button
function captionCard(text) {
  const words = TEXT[getLanguage()];
  const card = document.createElement('div');
  card.className = 'caption';

  const body = paragraph(text, 'caption-text');
  Object.assign(body, WRITING[choices.captionLanguage]);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary copy';
  button.textContent = words.copy;

  const failure = paragraph('', 'error');
  failure.setAttribute('role', 'alert');
  failure.hidden = true;

  button.addEventListener('click', async () => {
    failure.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = words.copied;
      setTimeout(() => { button.textContent = words.copy; }, 2000);
    } catch {
      // The browser refused access to the clipboard.
      failure.textContent = words.copyFailed;
      failure.hidden = false;
    }
  });

  card.append(body, button, failure);
  return card;
}

// Shows or removes the warning under the topic box.
function warnEmptyTopic(isEmpty) {
  topicError.hidden = !isEmpty;
  if (isEmpty) {
    topicInput.setAttribute('aria-invalid', 'true');
    topicInput.setAttribute('aria-describedby', 'topic-error');
  } else {
    topicInput.removeAttribute('aria-invalid');
    topicInput.removeAttribute('aria-describedby');
  }
}

function showResult() {
  if (!choices) return;
  const words = TEXT[getLanguage()];
  result.hidden = false;

  const title = document.createElement('h3');
  title.textContent = words.results;

  const captions = makeCaptions(choices).map(captionCard);

  result.replaceChildren(title, ...captions, paragraph(words.sampleNote, 'status'));
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stay on the page instead of reloading it
  choices = Object.fromEntries(new FormData(form));
  choices.topic = choices.topic.trim();

  warnEmptyTopic(!choices.topic);
  if (!choices.topic) {
    choices = null;
    result.hidden = true; // do not leave old captions on screen
    topicInput.focus();
    return;
  }
  showResult();
});

// Remove the warning as soon as the user types something.
topicInput.addEventListener('input', () => {
  if (topicInput.value.trim()) warnEmptyTopic(false);
});

// Redraw the captions when the page language changes.
document.addEventListener('app:language', showResult);
