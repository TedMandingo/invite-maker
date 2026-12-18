import { THEMES } from './themes.js';

const grid = document.getElementById('catalogGrid');
const tabFree = document.getElementById('tabFree');
const tabReady = document.getElementById('tabReady');
const paneFree = document.getElementById('pane-free');
const paneReady = document.getElementById('pane-ready');
const nudgeReady = document.getElementById('switchReadyNudge');

let activeFaith = 'all';

function setMethod(mode) {
  const isFree = mode === 'free';
  tabFree.classList.toggle('on', isFree);
  tabReady.classList.toggle('on', !isFree);
  tabFree.setAttribute('aria-selected', String(isFree));
  tabReady.setAttribute('aria-selected', String(!isFree));
  paneFree.hidden = !isFree;
  paneReady.hidden = isFree;
}

tabFree.addEventListener('click', () => setMethod('free'));
tabReady.addEventListener('click', () => setMethod('ready'));
if (nudgeReady) {
  nudgeReady.addEventListener('click', (e) => {
    e.preventDefault();
    setMethod('ready');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const copyBtn = document.getElementById('copyFreePrompt');
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const txt = document.getElementById('freePromptCode').textContent;
    navigator.clipboard?.writeText(txt).catch(() => {});
    copyBtn.textContent = 'Copied!';
    copyBtn.classList.add('done');
    setTimeout(() => {
      copyBtn.textContent = 'Copy prompt';
      copyBtn.classList.remove('done');
    }, 1500);
  });
}

let vidObserver = null;

function renderCatalog() {
  if (vidObserver) vidObserver.disconnect();

  const list = THEMES.map((t, idx) => ({ ...t, idx: idx + 1 })).filter((t) => {
    if (activeFaith === 'all') return true;
    return t.faith === activeFaith || t.faith === 'any';
  });

  grid.innerHTML = list.map((t, i) => {
    const num = String(t.idx).padStart(2, '0');
    const eager = i < 8;
    return `
      <article class="tcard" data-slug="${t.slug}">
        <div class="vid">
          <video
            poster="/invite/v/${t.slug}.jpg"
            ${eager ? `src="/invite/v/${t.slug}.mp4" autoplay` : `data-src="/invite/v/${t.slug}.mp4"`}
            muted
            loop
            playsinline
            preload="${eager ? 'metadata' : 'none'}"
          ></video>
          <span class="num">${num}</span>
          <span class="pill-tag">${num} ${t.name}</span>
        </div>
        <div class="meta">
          <h3>${t.name}</h3>
          <div class="acts">
            <a class="btn" href="/invite/make?t=${t.slug}">Make yours →</a>
            <a class="btn ghost demo" href="/invite/t/${t.slug}" target="_blank" rel="noopener noreferrer">Demo</a>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if ('IntersectionObserver' in window) {
    vidObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const vid = entry.target.querySelector('video');
        if (!vid) return;
        if (entry.isIntersecting) {
          if (!vid.getAttribute('src') && vid.dataset.src) {
            vid.src = vid.dataset.src;
          }
          vid.play().catch(() => {});
        } else if (vid.getAttribute('src')) {
          vid.pause();
        }
      });
    }, { rootMargin: '150px 0px' });

    grid.querySelectorAll('.tcard').forEach((card) => vidObserver.observe(card));
  }
}

document.querySelectorAll('[data-faith]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFaith = btn.getAttribute('data-faith');
    document.querySelectorAll('[data-faith]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    renderCatalog();
  });
});

renderCatalog();
