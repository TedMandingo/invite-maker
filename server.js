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
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.ics': 'text/calendar; charset=utf-8',
};

const WA_FOOTER_SCRIPT = `<script>(function(){var d=document,mn=d.querySelector("main")||d.querySelector(".invitation")||d.querySelector(".page")||d.body;if(!mn||d.querySelector(".akf"))return;var cs=getComputedStyle(d.documentElement),acc=(cs.getPropertyValue("--wine")||"").trim()||"#8a4b55",gold=(cs.getPropertyValue("--gold")||"").trim()||"#c9a362";var ref=d.querySelector(".bye .fam")||d.querySelector(".bye")||d.body,col=getComputedStyle(ref).color,m=(col.match(/\\d+/g)||[0,0,0]).map(Number),dark=m[0]*.3+m[1]*.59+m[2]*.11>150;var css=d.createElement("style");css.textContent=".akf{position:relative;z-index:50;margin:28px auto 0;padding:14px 16px calc(76px + env(safe-area-inset-bottom,0px));max-width:360px;text-align:center;color:"+col+";font:500 11px/1.5 Inter,system-ui,sans-serif;letter-spacing:.02em}.akf .l1{opacity:.78}.akf .l1 b{font-weight:600}.akf .st{color:#f0b93a;letter-spacing:1px;margin-left:4px}.akf .st i{font-style:normal;opacity:.35}.akf .l2{margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.akf .l2 a.lk{color:inherit;opacity:.9;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:5px}.akf .l2 a.mk{display:inline-block;padding:4px 10px;border-radius:999px;background:"+(dark?gold:acc)+";color:"+(dark?"#2a1416":"#fff")+";text-decoration:none;font-weight:700;font-size:10.5px;letter-spacing:.03em}";d.head.appendChild(css);var f=d.createElement("footer");f.className="akf";f.innerHTML='<div class="l1">Trusted by <b>3,566 people</b><span class="st" aria-label="4 out of 5 stars">★★★★<i>★</i></span></div><div class="l2"><a class="lk" href="https://wa.me/254725205996" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" width="15" height="15" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="16" fill="#25D366"/><path fill="#fff" d="M23.3 8.7A10.2 10.2 0 0 0 7.2 21L5.8 26.2l5.3-1.4a10.2 10.2 0 0 0 12.2-16.1zm-7.3 15.6c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.4 8.4 0 1 1 7.2 3.9zm4.6-6.3c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.1-.3.2-.5 0-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.4.1-.2 0-.3 0-.4s-.6-1.4-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg><span>+254725205996</span></a><a class="mk" href="https://wa.me/254725205996" target="_blank" rel="noopener">Make your own</a></div>';if(mn===d.body)d.body.appendChild(f);else mn.insertAdjacentElement("afterend",f);})();</script>`;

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
        .replace('</body>', () => `${WA_FOOTER_SCRIPT}</body>`)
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
  const [urlPath, query = ''] = (req.url || '/').split('?');

  // Standalone Studio template demo route: /invite/t/<slug>
  const demoMatch = urlPath.match(/^\/(?:invite\/)?t\/([a-z0-9-]+)(?:\.html)?$/i);
  if (demoMatch && !urlPath.endsWith('.js')) {
    serveStandaloneDemo(demoMatch[1], res);
    return;
  }

  // OTL site directory redirect when missing trailing slash
  const otlNoSlash = urlPath.match(/^\/(?:invite\/)?otl\/sites\/([a-z0-9-]+)$/i);
  if (otlNoSlash) {
    res.writeHead(302, { Location: `/invite/otl/sites/${otlNoSlash[1]}/` });
    res.end();
    return;
  }

  // OTL site standalone demo injection (centering + WhatsApp footer unless ?raw=1)
  const otlIndexMatch = urlPath.match(/^\/(?:invite\/)?otl\/sites\/([a-z0-9-]+)\/(?:index\.html)?$/i);
  if (otlIndexMatch) {
    const filePath = path.normalize(path.join(ROOT, 'otl', 'sites', otlIndexMatch[1], 'index.html'));
    fs.readFile(filePath, 'utf8', (err, html) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('OTL template not found');
        return;
      }
      if (!query.includes('raw=1')) {
        html = html.replace('</body>', () => `${WA_FOOTER_SCRIPT}</body>`);
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }

  let relPath;
  if (
    urlPath === '/' ||
    urlPath === '/invite' ||
    urlPath === '/invite/' ||
    urlPath === '/invite/index.html' ||
    urlPath === '/en' ||
    urlPath === '/en/'
  ) {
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
