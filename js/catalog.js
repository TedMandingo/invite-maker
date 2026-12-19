import { THEMES, OTL_THEMES } from './themes.js';

const grid = document.getElementById('catalogGrid');
const otlGrid = document.getElementById('otlGrid');
const paneStudio = document.getElementById('pane-studio');
const paneOtl = document.getElementById('pane-otl');
const colBtnOtl = document.getElementById('colBtnOtl');
const colBtnStudio = document.getElementById('colBtnStudio');
const langPill = document.getElementById('langPill');

const tabFree = document.getElementById('tabFree');
const tabReady = document.getElementById('tabReady');
const paneFree = document.getElementById('pane-free');
const paneReady = document.getElementById('pane-ready');
const nudgeReady = document.getElementById('switchReadyNudge');

const otlModal = document.getElementById('otlPreviewModal');
const otlModalTitle = document.getElementById('otlModalTitle');
const otlModalSub = document.getElementById('otlModalSub');
const otlModalFrame = document.getElementById('otlModalFrame');
const otlModalDemo = document.getElementById('otlModalDemo');
const otlModalMake = document.getElementById('otlModalMake');
const otlModeSite = document.getElementById('otlModeSite');
const otlModeVideo = document.getElementById('otlModeVideo');

let activeCollection = (window.location.pathname.startsWith('/en') || window.location.hash === '#collection')
  ? 'otl'
  : 'studio';
let activeFaith = 'all';
let otlEvent = 'all';
let otlTrad = 'all';
let otlStyle = 'all';
let lang = 'en';
let vidObserver = null;
let activeModalItem = null;

function setCollection(col) {
  activeCollection = col;
  const isOtl = col === 'otl';
  paneOtl.hidden = !isOtl;
  paneStudio.hidden = isOtl;
  langPill.hidden = !isOtl;
  colBtnOtl.classList.toggle('on', isOtl);
  colBtnStudio.classList.toggle('on', !isOtl);
  colBtnOtl.setAttribute('aria-selected', String(isOtl));
  colBtnStudio.setAttribute('aria-selected', String(!isOtl));
  if (isOtl) renderOtl();
  else renderStudio();
}

colBtnOtl.addEventListener('click', () => setCollection('otl'));
colBtnStudio.addEventListener('click', () => setCollection('studio'));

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

function attachVideoObserver(container) {
  if (vidObserver) vidObserver.disconnect();
  if (!('IntersectionObserver' in window)) return;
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

  container.querySelectorAll('article').forEach((card) => vidObserver.observe(card));
}

function renderStudio() {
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

  attachVideoObserver(grid);
}

function renderOtl() {
  const i18n = {
    en: {
      colOtl: 'Luxury Collection <span>31</span>',
      colStudio: 'Studio Templates <span>50</span>',
      cont: 'Continue my invite',
      evAll: 'All <span>31</span>', evWed: 'Weddings <span>21</span>', evBday: 'Birthdays <span>5</span>', evCard: 'Greeting cards <span>5</span>',
      trAll: 'All traditions', trWest: 'Western &amp; European', trArab: 'Arabic', trInd: 'Indian &amp; South Asian', trMulti: 'Multicultural',
      stAll: 'All styles', stGlit: 'Glitter', stVel: 'Velvet &amp; lace', stClas: 'Classic', stPlay: 'Playful',
    },
    ru: {
      colOtl: 'Люкс коллекция <span>31</span>',
      colStudio: 'Шаблоны студии <span>50</span>',
      cont: 'Продолжить макет',
      evAll: 'Все <span>31</span>', evWed: 'Свадьбы <span>21</span>', evBday: 'Дни рождения <span>5</span>', evCard: 'Открытки <span>5</span>',
      trAll: 'Все традиции', trWest: 'Европейские', trArab: 'Арабские', trInd: 'Индийские', trMulti: 'Мультикультурные',
      stAll: 'Все стили', stGlit: 'Блёстки', stVel: 'Бархат и кружево', stClas: 'Классика', stPlay: 'Игривый',
    },
  }[lang];

  colBtnOtl.innerHTML = i18n.colOtl;
  colBtnStudio.innerHTML = i18n.colStudio;
  const contBtn = document.querySelector('header.top a.btn');
  if (contBtn) contBtn.textContent = i18n.cont;
  const evMap = { all: i18n.evAll, wedding: i18n.evWed, birthday: i18n.evBday, card: i18n.evCard };
  document.querySelectorAll('[data-otl-event]').forEach((b) => { b.innerHTML = evMap[b.getAttribute('data-otl-event')] || b.innerHTML; });
  const trMap = { all: i18n.trAll, western: i18n.trWest, arabic: i18n.trArab, indian: i18n.trInd, multicultural: i18n.trMulti };
  document.querySelectorAll('[data-otl-trad]').forEach((b) => { b.innerHTML = trMap[b.getAttribute('data-otl-trad')] || b.innerHTML; });
  const stMap = { all: i18n.stAll, glitter: i18n.stGlit, velvet: i18n.stVel, classic: i18n.stClas, playful: i18n.stPlay };
  document.querySelectorAll('[data-otl-style]').forEach((b) => { b.innerHTML = stMap[b.getAttribute('data-otl-style')] || b.innerHTML; });

  const list = OTL_THEMES.filter((item) => {
    if (otlEvent !== 'all' && item.event !== otlEvent) return false;
    if (otlTrad !== 'all' && !(item.traditions || []).includes(otlTrad)) return false;
    if (otlStyle !== 'all' && !(item.styles || []).includes(otlStyle)) return false;
    return true;
  });

  const catLabels = {
    en: { wedding: 'WEDDING INVITATION', birthday: 'BIRTHDAY INVITATION', card: 'GREETING CARD' },
    ru: { wedding: 'СВАДЕБНОЕ ПРИГЛАШЕНИЕ', birthday: 'ДЕНЬ РОЖДЕНИЯ', card: 'ОТКРЫТКА' },
  };
  const chooseLabel = lang === 'ru' ? 'Выбрать дизайн' : 'Choose this design';
  const sideLabel = lang === 'ru' ? 'Персонально для вас' : 'Personalised for you';

  otlGrid.innerHTML = list.map((item, idx) => {
    const isPopular = idx === 0 && otlEvent === 'all' && otlTrad === 'all' && otlStyle === 'all';
    const moodText = (item.mood && (item.mood[lang] || item.mood.en)) || '';
    const hasVid = Boolean(item.videoLocal);
    const eager = idx < 6;
    return `
      <article class="otl-card" data-otl-id="${item.id}">
        <div class="otl-stage">
          ${isPopular ? `<span class="otl-pop">MOST POPULAR</span>` : ''}
          <span class="otl-side">${sideLabel}</span>
          <div class="otl-phone">
            ${hasVid ? `
              <video
                poster="${item.coverLocal}"
                ${eager ? `src="${item.videoLocal}" autoplay` : `data-src="${item.videoLocal}"`}
                muted
                loop
                playsinline
                preload="${eager ? 'metadata' : 'none'}"
              ></video>
            ` : `<img src="${item.coverLocal}" alt="${item.name}" loading="lazy" />`}
          </div>
          <button type="button" class="otl-open-btn" data-otl-preview="${item.id}" title="Preview ${item.name}">↗</button>
        </div>
        <div class="otl-head-row">
          <h3>${item.name}</h3>
          <span class="otl-price"><s>$100</s> Website · $${item.price}</span>
        </div>
        <p class="otl-mood">${moodText}</p>
        <div class="otl-cat">${catLabels[lang][item.event] || 'INVITATION'}</div>
        <div class="otl-acts">
          <a class="btn" href="/invite/make?t=${item.slug}">${chooseLabel}</a>
          <a class="btn ghost" href="/invite/otl/sites/${item.id}/" target="_blank" rel="noopener noreferrer">Demo</a>
        </div>
      </article>
    `;
  }).join('');

  otlGrid.querySelectorAll('[data-otl-preview]').forEach((btn) => {
    btn.addEventListener('click', () => openOtlPreview(btn.getAttribute('data-otl-preview')));
  });

  attachVideoObserver(otlGrid);
}

function showOtlModalMedia(mode) {
  if (!activeModalItem) return;
  const isSite = mode === 'site' || !activeModalItem.videoLocal;
  otlModeSite.setAttribute('aria-pressed', String(isSite));
  otlModeVideo.setAttribute('aria-pressed', String(!isSite));
  otlModeVideo.disabled = !activeModalItem.videoLocal;

  if (isSite) {
    otlModalFrame.innerHTML = `<iframe src="/invite/otl/sites/${activeModalItem.id}/" title="${activeModalItem.name} preview"></iframe>`;
  } else {
    otlModalFrame.innerHTML = `<video src="${activeModalItem.videoLocal}" poster="${activeModalItem.coverLocal}" controls autoplay loop playsinline></video>`;
  }
}

function openOtlPreview(id) {
  const item = OTL_THEMES.find((x) => x.id === id);
  if (!item) return;
  activeModalItem = item;
  otlModalTitle.textContent = item.name;
  otlModalSub.textContent = (item.mood && (item.mood[lang] || item.mood.en)) || '';
  otlModalDemo.href = `/invite/otl/sites/${item.id}/`;
  otlModalMake.href = `/invite/make?t=${item.slug}`;
  showOtlModalMedia('site');
  otlModal.hidden = false;
}

document.getElementById('otlModalClose').addEventListener('click', () => {
  otlModal.hidden = true;
  otlModalFrame.innerHTML = '';
});
otlModal.addEventListener('click', (e) => {
  if (e.target === otlModal) {
    otlModal.hidden = true;
    otlModalFrame.innerHTML = '';
  }
});
otlModeSite.addEventListener('click', () => showOtlModalMedia('site'));
otlModeVideo.addEventListener('click', () => showOtlModalMedia('video'));

document.querySelectorAll('[data-faith]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFaith = btn.getAttribute('data-faith');
    document.querySelectorAll('[data-faith]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderStudio();
  });
});

document.querySelectorAll('[data-otl-event]').forEach((btn) => {
  btn.addEventListener('click', () => {
    otlEvent = btn.getAttribute('data-otl-event');
    document.querySelectorAll('[data-otl-event]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderOtl();
  });
});
document.querySelectorAll('[data-otl-trad]').forEach((btn) => {
  btn.addEventListener('click', () => {
    otlTrad = btn.getAttribute('data-otl-trad');
    document.querySelectorAll('[data-otl-trad]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderOtl();
  });
});
document.querySelectorAll('[data-otl-style]').forEach((btn) => {
  btn.addEventListener('click', () => {
    otlStyle = btn.getAttribute('data-otl-style');
    document.querySelectorAll('[data-otl-style]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderOtl();
  });
});

document.querySelectorAll('[data-lang]').forEach((btn) => {
  btn.setAttribute('aria-pressed', String(btn.classList.contains('on')));
  btn.addEventListener('click', () => {
    lang = btn.getAttribute('data-lang');
    document.querySelectorAll('[data-lang]').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('on', act);
      b.setAttribute('aria-pressed', String(act));
    });
    renderOtl();
  });
});

setCollection(activeCollection);
