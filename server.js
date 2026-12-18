const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PORT = process.env.PORT || 4173;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

function serveStandaloneDemo(slug, res) {
  const tplJsPath = path.normalize(path.join(ROOT, 't', `${slug}.js`));
  if (!tplJsPath.startsWith(path.join(ROOT, 't'))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(tplJsPath, 'utf8', (err, code) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Template not found');
      return;
    }
    try {
      const ctx = { window: {}, TPLS: {} };
      ctx.window = ctx;
      vm.runInNewContext(code, ctx);
      let html = (ctx.TPLS && ctx.TPLS[slug]) || (ctx.window.TPLS && ctx.window.TPLS[slug]) || '';
      if (!html) throw new Error('Empty template');
      const centerFitCss = '<style>.page{max-width:480px;margin-left:auto;margin-right:auto}.in>.head,.in>.rbox,.in>.after,.in>.pulltip,.in>.stack,.in>.rsvp,.in>.bye{margin-left:auto;margin-right:auto}@media (max-width:380px){.in{padding-left:14px!important;padding-right:14px!important}.rbox,.stage{zoom:.9}}</style>';
      html = html
        .replace('<!--BASE-->', () => '<base href="/invite/" />')
        .replace('<!--INV-->', () => '')
        .replace('</head>', () => `${centerFitCss}</head>`)
        .replace(/(src=["'])photos\//g, '$1/invite/images/photos/')
        .replace(/(src=["'])song\.mp3(["'])/g, '$1/invite/audio/song.mp3$2');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (e) {
      console.error('Demo render error:', slug, e);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Template render error');
    }
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // Standalone template demo route: /invite/t/<slug> or /invite/t/<slug>.html
  const demoMatch = urlPath.match(/^\/(?:invite\/)?t\/([a-z0-9-]+)(?:\.html)?$/i);
  if (demoMatch && !urlPath.endsWith('.js')) {
    serveStandaloneDemo(demoMatch[1], res);
    return;
  }

  let relPath;
  if (urlPath === '/' || urlPath === '/invite' || urlPath === '/invite/' || urlPath === '/invite/index.html') {
    relPath = '/catalog.html';
  } else if (urlPath === '/invite/make' || urlPath === '/invite/make.html' || urlPath === '/make') {
    relPath = '/index.html';
  } else if (/^\/(?:invite\/)?t\/photos\//.test(urlPath)) {
    relPath = '/images/photos/' + urlPath.replace(/^\/(?:invite\/)?t\/photos\//, '');
  } else if (/^\/(?:invite\/)?t\/song\.mp3$/.test(urlPath)) {
    relPath = '/audio/song.mp3';
  } else {
    relPath = urlPath.replace(/^\/invite/, '');
  }

  const filePath = path.normalize(path.join(ROOT, relPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Invite Studio running at http://${HOST}:${PORT}/invite/`);
});
