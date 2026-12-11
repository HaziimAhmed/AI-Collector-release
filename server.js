// A small web server for AI-Collector.
// It sends the files inside the src/ folder to your browser.
// It uses only what comes with Node.js, so there is nothing to install.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const HOST = '127.0.0.1'; // only this computer can open the app
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, 'src');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

// Turns a web address into a file inside src/.
// Returns null if the address is not allowed.
function findFile(url) {
  let name;
  try {
    name = decodeURIComponent(url.split('?')[0]);
  } catch {
    return null; // badly written address
  }
  if (name === '/') name = '/index.html';

  const file = path.join(ROOT, name);
  const inside = path.relative(ROOT, file);
  // Never allow an address to reach files outside src/.
  if (inside.startsWith('..') || path.isAbsolute(inside)) return null;
  return file;
}

function send(response, status, type, body) {
  response.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store', // always show the newest version
  });
  response.end(body);
}

function createServer() {
  return http.createServer((request, response) => {
    const plain = 'text/plain; charset=utf-8';

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return send(response, 405, plain, 'Method not allowed');
    }

    const file = findFile(request.url);
    const type = file && TYPES[path.extname(file)];
    if (!type) return send(response, 404, plain, 'Page not found');

    fs.readFile(file, (error, content) => {
      if (error) return send(response, 404, plain, 'Page not found');
      send(response, 200, type, content);
    });
  });
}

// Start the server when this file is run with "node server.js".
if (require.main === module) {
  const server = createServer();

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Is AI-Collector already running?`);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  });

  server.listen(PORT, HOST, () => {
    console.log(`AI-Collector is running at http://${HOST}:${PORT}`);
    console.log('Press Ctrl+C to stop it.');
  });
}

module.exports = { createServer };
