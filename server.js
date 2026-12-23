const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createDatabase } = require('./server/db');
const { createApiHandler } = require('./server/api');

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
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ics': 'text/calendar; charset=utf-8',
};

function serveFileWithRange(req, res, filePath, rootDir) {
  const normalized = path.normalize(filePath);
  if (!normalized.startsWith(rootDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(normalized, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(normalized).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    const range = req.headers.range;

    if (range && (ext === '.mp4' || ext === '.webm' || ext === '.m4a' || ext === '.mp3')) {
      const match = range.match(/bytes=(\d+)-(\d*)/);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
        if (start >= stat.size || start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': mime,
        });
        fs.createReadStream(normalized, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(normalized).pipe(res);
  });
}

function createStudioServer(baseDir = __dirname) {
  const publicDir = path.join(baseDir, 'public');
  const ctx = createDatabase(baseDir);
  const handleApi = createApiHandler(ctx);

  const server = http.createServer(async (req, res) => {
    const rawUrl = req.url || '/';
    const urlPath = rawUrl.split('?')[0];

    if (urlPath.startsWith('/api/')) {
      const handled = await handleApi(req, res, urlPath);
      if (handled !== false) return;
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'API route not found' }));
      return;
    }

    if (urlPath.startsWith('/og/')) {
      const target = path.join(ctx.ogDir, path.basename(urlPath));
      serveFileWithRange(req, res, target, ctx.ogDir);
      return;
    }

    // Serve live published invitations (/p/<slug> or /p/<slug>/<asset>)
    const pubAssetMatch = urlPath.match(/^\/p\/([a-z0-9-]+)\/(.+)$/i);
    if (pubAssetMatch) {
      const slugDir = path.join(ctx.pubDir, pubAssetMatch[1]);
      const target = path.join(slugDir, pubAssetMatch[2]);
      serveFileWithRange(req, res, target, slugDir);
      return;
    }

    const pubMatch = urlPath.match(/^\/p\/([a-z0-9-]+)\/?$/i);
    if (pubMatch) {
      const row = ctx.db.prepare('SELECT html FROM published_invites WHERE slug = ?').get(pubMatch[1]);
      if (!row) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Invitation not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(row.html);
      return;
    }

    // Redirect Luxury site roots without trailing slash so relative CSS/assets resolve
    if (/^\/(?:invite\/otl\/sites|otl\/sites|assets\/luxury\/sites)\/[a-z0-9-]+$/i.test(urlPath)) {
      res.writeHead(302, { Location: `${urlPath}/` });
      res.end();
      return;
    }

    let relPath = decodeURIComponent(urlPath);
    if (relPath === '/' || relPath === '/invite' || relPath === '/invite/' || relPath === '/templates' || relPath === '/invite/index.html') {
      relPath = '/index.html';
    } else if (relPath === '/invite/make' || relPath === '/invite/make/' || relPath === '/make' || relPath === '/editor') {
      relPath = '/make.html';
    } else if (relPath.startsWith('/invite/otl/sites/')) {
      relPath = '/assets/luxury/sites/' + relPath.slice('/invite/otl/sites/'.length);
    } else if (relPath.startsWith('/otl/sites/')) {
      relPath = '/assets/luxury/sites/' + relPath.slice('/otl/sites/'.length);
    } else if (relPath.startsWith('/invite/otl/site-manifests.json') || relPath === '/otl/site-manifests.json') {
      relPath = '/assets/luxury/site-manifests.json';
    } else if (relPath.startsWith('/invite/')) {
      relPath = relPath.slice('/invite'.length);
    }

    if (relPath.endsWith('/')) {
      relPath += 'index.html';
    }

    serveFileWithRange(req, res, path.join(publicDir, relPath), publicDir);
  });

  return { server, ctx };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT || 4175);
  const HOST = process.env.HOST || (process.env.PORT || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
  const { server } = createStudioServer(__dirname);
  server.listen(PORT, HOST, () => {
    console.log(`Invite Studio running at http://${HOST}:${PORT}/invite/`);
  });
}

module.exports = { createStudioServer };
