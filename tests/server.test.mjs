// Checks the web server: pages load, and nothing outside src/ is reachable.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import server from '../server.js';

let app;
let port;

before(async () => {
  app = server.createServer();
  // Port 0 means "any free port", so a running copy of the app is not disturbed.
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  port = app.address().port;
});

after(() => app.close());

// Sends the address exactly as written and returns the status number.
function status(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    http
      .request({ host: '127.0.0.1', port, path, method }, (response) => {
        response.resume();
        resolve(response.statusCode);
      })
      .on('error', reject)
      .end();
  });
}

test('the page and its files load', async () => {
  for (const path of [
    '/',
    '/shared/styles.css',
    '/shared/i18n.js',
    '/shared/modules.js',
    '/shared/layout.js',
    '/shared/home.js',
    '/modules/audience/index.html',
    '/modules/audience/audience.js',
    '/modules/audience/answers.js',
    '/modules/ads/index.html',
    '/modules/ads/ads.js',
    '/modules/ads/report.js',
    '/modules/ads/metrics.js',
    '/modules/ads/rules.js',
    '/modules/copy/index.html',
    '/modules/copy/caption-writer.js',
    '/modules/copy/sample-captions.js',
  ]) {
    assert.equal(await status(path), 200, path);
  }
});

test('missing pages and files outside src/ are refused', async () => {
  for (const path of ['/nope.html', '/../server.js', '/..%2fserver.js', '/..%5cserver.js', '/../docs/PLAN.md', '/../data/README.md', '/data/README.md', '/%E0%A4%A']) {
    assert.equal(await status(path), 404, path);
  }
});

test('only reading is allowed', async () => {
  assert.equal(await status('/', 'POST'), 405);
});
