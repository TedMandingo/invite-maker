const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { generateWithAi, editWidgetWithAi } = require('./ai');

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function readBodyBuffer(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  const buf = await readBodyBuffer(req, maxBytes);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON body'), { status: 400 });
  }
}

function escAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function slugify(str) {
  const base = String(str ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 38);
  const rand = crypto.randomBytes(3).toString('hex');
  return `${base || 'invite'}-${rand}`;
}

function injectOgTags(html, { title, description, ogImageUrl, shareUrl }) {
  const metaBlock = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escAttr(title)}" />`,
    `<meta property="og:description" content="${escAttr(description)}" />`,
    ogImageUrl ? `<meta property="og:image" content="${escAttr(ogImageUrl)}" />` : '',
    ogImageUrl ? `<meta property="og:image:width" content="1200" />` : '',
    ogImageUrl ? `<meta property="og:image:height" content="630" />` : '',
    shareUrl ? `<meta property="og:url" content="${escAttr(shareUrl)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escAttr(title)}" />`,
    `<meta name="twitter:description" content="${escAttr(description)}" />`,
    ogImageUrl ? `<meta name="twitter:image" content="${escAttr(ogImageUrl)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n  ');

  if (html.includes('<!--OG_META-->')) {
    return html.replace('<!--OG_META-->', () => metaBlock);
  }
  return html.replace('</head>', () => `  ${metaBlock}\n</head>`);
}

function createApiHandler(ctx) {
  const { db, dataDir, ogDir, pubDir, BASE_PRICE, normalizeIdentity, signOrder, verifySignature } = ctx;
  const publicDir = path.join(path.dirname(dataDir), 'public');

  function calcPrice(codeInput) {
    const clean = String(codeInput ?? '').trim().toUpperCase();
    if (!clean) return { price: BASE_PRICE, code: '', label: '' };
    const row = db
      .prepare('SELECT code, discount_pct, label, fixed_price, active FROM promo_codes WHERE code = ?')
      .get(clean);
    if (!row || !row.active) {
      return { error: 'Invalid or expired promo code' };
    }
    const price = row.fixed_price != null
      ? Math.max(0, Number(row.fixed_price))
      : Math.max(0, Math.round(BASE_PRICE * (1 - row.discount_pct / 100)));
    return { price, code: row.code, label: row.label };
  }

  function getOrigin(req) {
    const proto = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host || 'localhost:4175';
    return `${proto}://${host}`;
  }

  return async function handleApi(req, res, urlPath) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Order, X-Signature',
    };

    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      res.end();
      return true;
    }

    try {
      // --- AI Copilot Routes ---
      if (urlPath === '/api/ai/generate' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await generateWithAi(body);
        return sendJson(res, 200, result, cors);
      }

      if (urlPath === '/api/ai/edit-widget' && req.method === 'POST') {
        const body = await readJsonBody(req);
        if (!body.instruction || !String(body.instruction).trim()) {
          return sendJson(res, 400, { error: 'AI edit instruction is required' }, cors);
        }
        const result = await editWidgetWithAi(body);
        return sendJson(res, 200, result, cors);
      }

      // --- Multi-Project Workspace Routes (Scrollytelling Hub) ---
      if (urlPath === '/api/projects' && req.method === 'GET') {
        const rows = db
          .prepare('SELECT id, title, theme, event_type, prompt_text, created_at, updated_at FROM projects ORDER BY updated_at DESC LIMIT 50')
          .all();
        return sendJson(res, 200, { projects: rows }, cors);
      }

      if (urlPath === '/api/projects' && req.method === 'POST') {
        const body = await readJsonBody(req, 4 * 1024 * 1024);
        const id = String(body.id || `prj_${crypto.randomBytes(5).toString('hex')}`).trim();
        const title = String(body.title || 'Untitled Invitation').trim().slice(0, 120);
        const theme = String(body.theme || 'kumkum-red').trim();
        const eventType = String(body.event_type || 'wedding').trim();
        const promptText = String(body.prompt_text || '').slice(0, 2000);
        const stateJson = typeof body.state === 'string' ? body.state : JSON.stringify(body.state || {});

        db.prepare(`
          INSERT INTO projects (id, title, theme, event_type, prompt_text, state_json, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            theme = excluded.theme,
            event_type = excluded.event_type,
            prompt_text = excluded.prompt_text,
            state_json = excluded.state_json,
            updated_at = datetime('now')
        `).run(id, title, theme, eventType, promptText, stateJson);

        return sendJson(res, 200, { ok: true, id, title }, cors);
      }

      const projMatch = urlPath.match(/^\/api\/projects\/([a-zA-Z0-9_-]+)$/);
      if (projMatch) {
        const projId = projMatch[1];
        if (req.method === 'GET') {
          const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(projId);
          if (!row) return sendJson(res, 404, { error: 'Project not found' }, cors);
          return sendJson(res, 200, { ...row, state: JSON.parse(row.state_json) }, cors);
        }
        if (req.method === 'DELETE') {
          db.prepare('DELETE FROM projects WHERE id = ?').run(projId);
          return sendJson(res, 200, { ok: true }, cors);
        }
      }

      // --- Checkout, Identity-Lock & Unlock Routes ---
      if (urlPath === '/api/invite/code' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const calc = calcPrice(body.code);
        if (calc.error) return sendJson(res, 400, { error: calc.error }, cors);
        return sendJson(res, 200, { price: calc.price, code: calc.code, label: calc.label }, cors);
      }

      if (urlPath === '/api/invite/order' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim();
        const name1 = String(body.name1 || '').trim();
        const name2 = String(body.name2 || '').trim();
        const date = String(body.date || '').trim();
        if (!email || !email.includes('@')) {
          return sendJson(res, 400, { error: 'Valid email is required' }, cors);
        }
        if (!name1 || !date) {
          return sendJson(res, 400, { error: 'Primary name and event date are required' }, cors);
        }

        const calc = calcPrice(body.code);
        if (calc.error) return sendJson(res, 400, { error: calc.error }, cors);

        const orderId = `ord_${crypto.randomBytes(6).toString('hex')}`;
        const identKey = normalizeIdentity(name1, name2, date);
        const identLabel = name2 ? `${name1} & ${name2} (${date})` : `${name1} (${date})`;
        const isFree = calc.price === 0;
        const paymentId = isFree ? `pay_free_${crypto.randomBytes(5).toString('hex')}` : '';
        const signature = isFree ? signOrder(orderId, paymentId) : '';

        db.prepare(`
          INSERT INTO orders (
            order_id, payment_id, signature, email, phone, cc, code,
            theme, event_type, name1, name2, event_date, ident_key, ident_label,
            amount, paid, paid_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          orderId,
          paymentId || null,
          signature || null,
          email,
          String(body.phone || '').trim(),
          String(body.cc || '+91').trim(),
          calc.code,
          String(body.theme || 'kumkum-red'),
          String(body.type || 'wedding'),
          name1,
          name2,
          date,
          identKey,
          identLabel,
          calc.price,
          isFree ? 1 : 0,
          isFree ? new Date().toISOString() : null
        );

        if (isFree) {
          return sendJson(res, 200, {
            free: true,
            order_id: orderId,
            payment_id: paymentId,
            signature,
            amount: 0,
          }, cors);
        }

        return sendJson(res, 200, {
          free: false,
          order_id: orderId,
          payment_session_id: `sess_${crypto.randomBytes(8).toString('hex')}`,
          mode: 'sandbox',
          amount: calc.price,
        }, cors);
      }

      if (urlPath === '/api/invite/status' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const orderId = String(body.order_id || '').trim();
        if (!orderId) return sendJson(res, 400, { error: 'order_id required' }, cors);

        const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);
        if (!order) return sendJson(res, 404, { error: 'Order not found' }, cors);

        if (!order.paid && body.confirm === true) {
          const paymentId = `pay_sbx_${crypto.randomBytes(6).toString('hex')}`;
          const signature = signOrder(orderId, paymentId);
          db.prepare(`
            UPDATE orders SET paid = 1, payment_id = ?, signature = ?, paid_at = ?
            WHERE order_id = ?
          `).run(paymentId, signature, new Date().toISOString(), orderId);
          return sendJson(res, 200, { paid: true, order_id: orderId, payment_id: paymentId, signature }, cors);
        }

        return sendJson(res, 200, {
          paid: Boolean(order.paid),
          order_id: order.order_id,
          payment_id: order.payment_id || '',
          signature: order.signature || '',
        }, cors);
      }

      if (urlPath === '/api/invite/og' && req.method === 'POST') {
        const orderId = String(req.headers['x-order'] || '').trim();
        const sig = String(req.headers['x-signature'] || '').trim();
        if (!orderId || !sig) return sendJson(res, 401, { error: 'Missing order credentials' }, cors);

        const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);
        if (!order || !order.paid || !verifySignature(order.order_id, order.payment_id, sig)) {
          return sendJson(res, 403, { error: 'Invalid or unpaid order signature' }, cors);
        }

        const jpegBuf = await readBodyBuffer(req, 3 * 1024 * 1024);
        if (!jpegBuf.length) return sendJson(res, 400, { error: 'Empty OG image payload' }, cors);

        const safeOrder = orderId.replace(/[^a-zA-Z0-9_-]/g, '');
        const fileName = `${safeOrder}.jpg`;
        fs.writeFileSync(path.join(ogDir, fileName), jpegBuf);
        db.prepare('UPDATE orders SET og_path = ? WHERE order_id = ?').run(fileName, orderId);

        return sendJson(res, 200, {
          ok: true,
          ogImageUrl: `${getOrigin(req)}/og/${fileName}`,
        }, cors);
      }

      if (urlPath === '/api/invite/unlock' && req.method === 'POST') {
        const body = await readJsonBody(req, 32 * 1024 * 1024);
        const orderId = String(body.order_id || '').trim();
        const paymentId = String(body.payment_id || '').trim();
        const signature = String(body.signature || '').trim();

        const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);
        if (!order || !order.paid || !verifySignature(orderId, paymentId, signature)) {
          return sendJson(res, 403, { error: 'Payment verification failed' }, cors);
        }

        const cfg = body.config || {};
        const reqIdent = normalizeIdentity(cfg.name1, cfg.name2, cfg.date);
        if (reqIdent !== order.ident_key) {
          return sendJson(res, 409, {
            error: 'Names and main event date cannot be changed after payment.',
            paid_for: order.ident_label,
          }, cors);
        }

        const html = String(body.html || '');
        if (!html) return sendJson(res, 400, { error: 'Compiled HTML required' }, cors);

        const title = cfg.title || order.ident_label;
        const description = cfg.invite || 'You are warmly invited. Tap to open the invitation.';
        const ogImageUrl = order.og_path ? `${getOrigin(req)}/og/${order.og_path}` : '';

        const existingPub = db.prepare('SELECT slug FROM published_invites WHERE order_id = ?').get(orderId);
        const slug = existingPub ? existingPub.slug : slugify(cfg.name2 ? `${cfg.name1}-${cfg.name2}` : cfg.name1);
        const shareUrl = `${getOrigin(req)}/p/${slug}`;

        const finalHtml = injectOgTags(html, { title, description, ogImageUrl, shareUrl });
        const hostedHtml = /<base\s+href=/i.test(finalHtml)
          ? finalHtml.replace(/<base\s+href=["'][^"']*["'][^>]*>/i, `<base href="/p/${slug}/" />`)
          : finalHtml.replace('<head>', `<head>\n  <base href="/p/${slug}/" />`);

        // For Luxury sites, copy static template manifest files directly on disk so huge videos don't need base64 JSON
        if (pubDir) {
          const targetDir = path.join(pubDir, slug);
          fs.mkdirSync(targetDir, { recursive: true });
          const luxId = String(body.luxurySiteId || '').replace(/[^a-z0-9-]/gi, '');
          if (luxId) {
            const siteSrc = path.join(publicDir, 'assets', 'luxury', 'sites', luxId);
            const manFile = path.join(publicDir, 'assets', 'luxury', 'site-manifests.json');
            if (fs.existsSync(siteSrc) && fs.existsSync(manFile)) {
              try {
                const manifests = JSON.parse(fs.readFileSync(manFile, 'utf8'));
                const files = Array.isArray(manifests[luxId]) ? manifests[luxId] : [];
                for (const relRaw of files) {
                  const rel = path.normalize(String(relRaw)).replace(/^(\.\.(\/|\\|$))+/, '');
                  if (!rel || rel === 'index.html') continue;
                  const srcFile = path.join(siteSrc, rel);
                  const destFile = path.join(targetDir, rel);
                  if (!srcFile.startsWith(siteSrc) || !destFile.startsWith(targetDir)) continue;
                  if (fs.existsSync(srcFile) && fs.statSync(srcFile).isFile()) {
                    fs.mkdirSync(path.dirname(destFile), { recursive: true });
                    fs.copyFileSync(srcFile, destFile);
                  }
                }
              } catch {
                // Non-fatal fallback; client may have included explicit assets
              }
            }
          }

          if (Array.isArray(body.assets)) {
            for (const asset of body.assets) {
              if (!asset || !asset.name || !asset.base64) continue;
              const rel = path.normalize(String(asset.name)).replace(/^(\.\.(\/|\\|$))+/, '');
              const dest = path.join(targetDir, rel);
              if (!dest.startsWith(targetDir)) continue;
              fs.mkdirSync(path.dirname(dest), { recursive: true });
              fs.writeFileSync(dest, Buffer.from(String(asset.base64), 'base64'));
            }
          }
        }

        if (existingPub) {
          db.prepare("UPDATE published_invites SET title = ?, html = ?, updated_at = datetime('now') WHERE slug = ?")
            .run(title, hostedHtml, slug);
        } else {
          db.prepare('INSERT INTO published_invites (slug, order_id, title, html) VALUES (?, ?, ?, ?)')
            .run(slug, orderId, title, hostedHtml);
        }

        return sendJson(res, 200, {
          ok: true,
          html: finalHtml,
          slug,
          shareUrl,
          ogImageUrl,
        }, cors);
      }

      // --- RSVP Endpoints ---
      if (urlPath === '/api/rsvp' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const inviteId = String(body.invite_id || 'default').trim().slice(0, 80);
        const guestName = String(body.name || '').trim().slice(0, 120);
        const attendance = ['yes', 'no', 'maybe'].includes(body.attendance) ? body.attendance : '';
        const guestsCount = Math.max(1, Math.min(20, Number(body.guests || 1) || 1));
        const note = String(body.note || '').trim().slice(0, 500);

        if (!guestName || !attendance) {
          return sendJson(res, 400, { error: 'Guest name and attendance status are required.' }, cors);
        }

        const info = db.prepare(`
          INSERT INTO rsvps (invite_id, guest_name, attendance, guests_count, note)
          VALUES (?, ?, ?, ?, ?)
        `).run(inviteId, guestName, attendance, guestsCount, note);

        return sendJson(res, 201, {
          ok: true,
          id: Number(info.lastInsertRowid),
          invite_id: inviteId,
          guest_name: guestName,
          attendance,
          guests_count: guestsCount,
        }, cors);
      }

      if (urlPath === '/api/rsvps' && req.method === 'GET') {
        const url = new URL(req.url, 'http://localhost');
        const inviteId = String(url.searchParams.get('invite_id') || 'default').trim();
        const rows = db
          .prepare('SELECT id, invite_id, guest_name, attendance, guests_count, note, created_at FROM rsvps WHERE invite_id = ? ORDER BY id DESC LIMIT 200')
          .all(inviteId);
        return sendJson(res, 200, { invite_id: inviteId, rsvps: rows }, cors);
      }

      return false;
    } catch (err) {
      const status = err.status || 500;
      return sendJson(res, status, { error: err.message || 'Internal server error' }, cors);
    }
  };
}

module.exports = { createApiHandler, injectOgTags };
