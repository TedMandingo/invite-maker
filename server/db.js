const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

function normalizeIdentity(name1, name2, date) {
  const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const pair = [norm(name1), norm(name2)].filter(Boolean).sort();
  return `${pair.join('|')}|${norm(date)}`;
}

function initSecret(dataDir) {
  if (process.env.INVITE_STUDIO_SECRET) return process.env.INVITE_STUDIO_SECRET;
  const secretPath = path.join(dataDir, '.studio-secret');
  if (fs.existsSync(secretPath)) {
    return fs.readFileSync(secretPath, 'utf8').trim();
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(secretPath, secret, { mode: 0o600 });
  return secret;
}

function createDatabase(baseDir) {
  const dataDir = path.join(baseDir, 'data');
  const ogDir = path.join(dataDir, 'og');
  const pubDir = path.join(dataDir, 'published');
  fs.mkdirSync(ogDir, { recursive: true });
  fs.mkdirSync(pubDir, { recursive: true });

  const dbPath = path.join(dataDir, 'studio.db');
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      discount_pct INTEGER NOT NULL,
      label TEXT NOT NULL,
      fixed_price INTEGER,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      theme TEXT NOT NULL,
      event_type TEXT NOT NULL,
      prompt_text TEXT DEFAULT '',
      state_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      payment_id TEXT,
      signature TEXT,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      cc TEXT DEFAULT '+91',
      code TEXT DEFAULT '',
      theme TEXT NOT NULL,
      event_type TEXT NOT NULL,
      name1 TEXT NOT NULL,
      name2 TEXT DEFAULT '',
      event_date TEXT NOT NULL,
      ident_key TEXT NOT NULL,
      ident_label TEXT NOT NULL,
      amount INTEGER NOT NULL,
      paid INTEGER NOT NULL DEFAULT 0,
      og_path TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS published_invites (
      slug TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      title TEXT NOT NULL,
      html TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rsvps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invite_id TEXT NOT NULL,
      guest_name TEXT NOT NULL,
      attendance TEXT NOT NULL CHECK(attendance IN ('yes', 'no', 'maybe')),
      guests_count INTEGER NOT NULL DEFAULT 1,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_rsvps_invite_id ON rsvps(invite_id);
    CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects(updated_at DESC);
  `);

  try {
    db.exec('ALTER TABLE promo_codes ADD COLUMN fixed_price INTEGER;');
  } catch {
    // Column already present in migrated DB
  }

  const seedCode = db.prepare(`
    INSERT OR IGNORE INTO promo_codes (code, discount_pct, label, fixed_price, active)
    VALUES (?, ?, ?, ?, 1)
  `);
  seedCode.run('FREE100', 100, '100% Free Sandbox Unlock', 0);
  seedCode.run('FREE', 100, '100% Free Unlock Pass', 0);
  seedCode.run('TEST', 100, 'Test Complimentary Pass', 0);
  seedCode.run('LAUNCH50', 50, '50% Launch Discount', null);
  seedCode.run('LAUNCH100', 33, 'Save ₹100 (₹199 Launch)', 199);
  seedCode.run('SAVE100', 33, 'Save ₹100 (₹199 Unlock)', 199);
  seedCode.run('STUDIO299', 100, 'Studio Demo Complimentary Pass', 0);

  const secret = initSecret(dataDir);

  function signOrder(orderId, paymentId) {
    return crypto
      .createHmac('sha256', secret)
      .update(`${orderId}:${paymentId}`)
      .digest('hex');
  }

  function verifySignature(orderId, paymentId, signature) {
    if (!orderId || !paymentId || !signature) return false;
    const expected = signOrder(orderId, paymentId);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(String(signature), 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  return {
    db,
    dataDir,
    ogDir,
    pubDir,
    BASE_PRICE: 299,
    normalizeIdentity,
    signOrder,
    verifySignature,
  };
}

module.exports = {
  createDatabase,
  normalizeIdentity,
};
