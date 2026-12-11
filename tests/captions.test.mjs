// Checks the sample captions. Run all checks with: node --test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLES, makeCaptions } from '../src/modules/copy/sample-captions.js';

const LANGUAGES = ['arz', 'msa', 'en'];
const TONES = ['professional', 'friendly', 'persuasive', 'luxury'];
const PLATFORMS = ['facebook', 'instagram', 'linkedin'];

test('every combination gives three different captions with the topic', () => {
  for (const captionLanguage of LANGUAGES) {
    for (const tone of TONES) {
      for (const platform of PLATFORMS) {
        const captions = makeCaptions({ topic: 'قهوة Coffee', platform, tone, captionLanguage });
        const where = `${captionLanguage} / ${tone} / ${platform}`;

        assert.equal(captions.length, 3, where);
        assert.equal(new Set(captions).size, 3, where);
        for (const caption of captions) {
          assert.ok(caption.includes('قهوة Coffee'), where);
          assert.ok(!caption.includes('{topic}'), where);
        }
      }
    }
  }
});

test('Instagram and LinkedIn add a hashtag made from the topic', () => {
  for (const platform of ['instagram', 'linkedin']) {
    const [caption] = makeCaptions({ topic: 'Arabic coffee!', platform, tone: 'friendly', captionLanguage: 'en' });
    assert.ok(caption.includes('#Arabic_coffee'), platform);
  }
});

test('a topic made only of symbols does not leave an empty hashtag', () => {
  for (const platform of PLATFORMS) {
    const [caption] = makeCaptions({ topic: '!!!', platform, tone: 'friendly', captionLanguage: 'en' });
    assert.doesNotMatch(caption, /#(\s|$)/, platform);
  }
});

test('"$" in a topic is kept exactly as typed', () => {
  const [caption] = makeCaptions({ topic: 'Save $& $1', platform: 'facebook', tone: 'friendly', captionLanguage: 'en' });
  assert.ok(caption.includes('Save $& $1'));
});

test('Arabic samples have no time-of-day greeting', () => {
  const arabic = JSON.stringify([SAMPLES.arz, SAMPLES.msa]);
  assert.doesNotMatch(arabic, /صباح|مساء/);
});
