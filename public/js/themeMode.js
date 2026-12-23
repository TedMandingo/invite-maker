import { icon } from './icons.js';

export const UI_MODE_KEY = 'invite-studio-ui-mode';
export const UI_MODES = ['light', 'dark', 'system'];

const MODE_OPTIONS = [
  { id: 'light', label: 'Light', ico: 'sun' },
  { id: 'dark', label: 'Dark', ico: 'moon' },
  { id: 'system', label: 'System', ico: 'monitor' },
];

const listeners = new Set();
let mediaBound = false;

export function normalizeUiMode(mode) {
  return UI_MODES.includes(mode) ? mode : 'system';
}

export function getSavedUiMode() {
  try {
    return normalizeUiMode(globalThis.localStorage?.getItem(UI_MODE_KEY));
  } catch {
    return 'system';
  }
}

export function resolveUiTheme(mode = getSavedUiMode(), prefersDark = null) {
  const m = normalizeUiMode(mode);
  if (m === 'light' || m === 'dark') return m;
  const dark = prefersDark !== null
    ? Boolean(prefersDark)
    : Boolean(globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches);
  return dark ? 'dark' : 'light';
}

function bindSystemListener() {
  if (mediaBound || !globalThis.matchMedia) return;
  mediaBound = true;
  const mq = globalThis.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (getSavedUiMode() === 'system') applyUiMode('system', { persist: false });
  };
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
  else if (typeof mq.addListener === 'function') mq.addListener(onChange);
}

export function applyUiMode(mode, { persist = true } = {}) {
  const m = normalizeUiMode(mode);
  const resolved = resolveUiTheme(m);

  if (persist) {
    try { globalThis.localStorage?.setItem(UI_MODE_KEY, m); } catch {}
  }
  const root = globalThis.document?.documentElement;
  if (root) {
    root.dataset.uiMode = m;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  }
  syncAllModeSwitchers(m);
  listeners.forEach((fn) => fn({ mode: m, resolved }));
  return { mode: m, resolved };
}

export function onUiModeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function syncAllModeSwitchers(activeMode) {
  const doc = globalThis.document;
  if (!doc) return;
  doc.querySelectorAll('[data-ui-mode-opt]').forEach((btn) => {
    const active = btn.dataset.uiModeOpt === activeMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

export function renderUiModeSwitcher(container, { compact = false } = {}) {
  if (!container) return;
  const current = getSavedUiMode();
  container.classList.add('mode-switch');
  if (compact) container.classList.add('compact');
  container.setAttribute('role', 'group');
  container.setAttribute('aria-label', 'Interface color mode');
  container.innerHTML = MODE_OPTIONS.map((opt) => {
    const active = current === opt.id;
    return `
      <button
        type="button"
        class="mode-opt ${active ? 'active' : ''}"
        data-ui-mode-opt="${opt.id}"
        aria-pressed="${active ? 'true' : 'false'}"
        title="${opt.label} mode"
      >
        ${icon(opt.ico, 13)}
        <span class="mode-lbl">${opt.label}</span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('[data-ui-mode-opt]').forEach((btn) => {
    btn.onclick = () => applyUiMode(btn.dataset.uiModeOpt);
  });
}

export function initUiMode() {
  bindSystemListener();
  return applyUiMode(getSavedUiMode(), { persist: false });
}
