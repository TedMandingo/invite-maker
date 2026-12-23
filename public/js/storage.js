const DRAFT_KEY = 'invite-studio-draft';
const PAID_KEY = 'invite-studio-paid';
const PENDING_KEY = 'invite-studio-pending';
const PROJECT_ID_KEY = 'invite-studio-active-project';
const AI_CFG_KEY = 'invite-studio-ai-cfg';
const DB_NAME = 'invite-studio-blobs';
const STORE_NAME = 'blobs';

let dbPromise = null;
const urlCache = new Map();

function openBlobDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function putBlob(key, blob) {
  const db = await openBlobDb();
  if (urlCache.has(key)) {
    URL.revokeObjectURL(urlCache.get(key));
    urlCache.delete(key);
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve(key);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getBlob(key) {
  if (!key) return null;
  const db = await openBlobDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteBlob(key) {
  if (!key) return;
  if (urlCache.has(key)) {
    URL.revokeObjectURL(urlCache.get(key));
    urlCache.delete(key);
  }
  const db = await openBlobDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getBlobObjectUrl(key) {
  if (!key) return '';
  if (urlCache.has(key)) return urlCache.get(key);
  const blob = await getBlob(key);
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  urlCache.set(key, url);
  return url;
}

export async function blobToUint8Array(blob) {
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.v >= 2 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDraft(state) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {}
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

export function loadPaidReceipt() {
  try {
    return JSON.parse(localStorage.getItem(PAID_KEY) || 'null');
  } catch {
    return null;
  }
}

export function savePaidReceipt(receipt) {
  try {
    if (!receipt) localStorage.removeItem(PAID_KEY);
    else localStorage.setItem(PAID_KEY, JSON.stringify(receipt));
  } catch {}
}

export function loadPendingOrder() {
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
  } catch {
    return null;
  }
}

export function savePendingOrder(pending) {
  try {
    if (!pending) localStorage.removeItem(PENDING_KEY);
    else localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  } catch {}
}

export function getActiveProjectId() {
  try {
    return localStorage.getItem(PROJECT_ID_KEY) || '';
  } catch {
    return '';
  }
}

export function setActiveProjectId(id) {
  try {
    if (!id) localStorage.removeItem(PROJECT_ID_KEY);
    else localStorage.setItem(PROJECT_ID_KEY, id);
  } catch {}
}

export function loadAiSettings() {
  try {
    return JSON.parse(localStorage.getItem(AI_CFG_KEY) || '{"provider":"","apiKey":""}');
  } catch {
    return { provider: '', apiKey: '' };
  }
}

export function saveAiSettings(cfg) {
  try {
    localStorage.setItem(AI_CFG_KEY, JSON.stringify(cfg || { provider: '', apiKey: '' }));
  } catch {}
}
