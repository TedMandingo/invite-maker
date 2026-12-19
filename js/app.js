import { THEMES, OTL_THEMES, getTheme } from './themes.js';
import { createInitialState, EVENT_TYPE_META, getFaithDefaults } from './state.js';
import { renderFormSections } from './formRenderer.js';
import {
  openFontModal,
  openDressModal,
  openAddFunctionModal,
  openPhotoCropModal,
  openMusicModal,
  openOgModal,
} from './modals.js';
import { buildInvitationHtmlAsync } from './inviteRenderer.js';
import { triggerDownloadFlow } from './checkout.js';
import { audioEngine } from './audioEngine.js';

function getInitialSlug() {
  const params = new URLSearchParams(window.location.search);
  const t = params.get('t');
  if (THEMES.some((x) => x.slug === t)) return t;
  const otl = OTL_THEMES.find((x) => x.slug === t || x.id === t);
  return otl ? otl.slug : 'rose-garden';
}

let state = createInitialState(getInitialSlug(), 'wedding');
let isPlayingPreview = false;
let renderSeq = 0;
let liveTimer = null;

function scheduleLivePreview(focusSection = null, immediate = false) {
  clearTimeout(liveTimer);
  if (immediate) {
    updateLivePreview(focusSection);
    return;
  }
  liveTimer = setTimeout(() => updateLivePreview(focusSection), 90);
}

const dselDesktop = document.getElementById('dsel');
const dselMobile = document.getElementById('dselMobile');
const sectionsRoot = document.getElementById('sections-root');
const pvLive = document.getElementById('pvLive');
const pvPlay = document.getElementById('pvPlay');
const mPvLive = document.getElementById('mPvLive');
const mPvPlay = document.getElementById('mPvPlay');
const pvStatus = document.getElementById('pvStatus');
const playToggle = document.getElementById('playToggle');
const mPvStatus = document.getElementById('mPvStatus');
const mPlayToggle = document.getElementById('mPlayToggle');
const mobilePreviewModal = document.getElementById('mobilePreviewModal');
const mBadgeEmo = document.getElementById('mBadgeEmo');

function populateThemeSelects() {
  const studioOpts = THEMES.map((t) => `<option value="${t.slug}">${t.name}</option>`).join('');
  const otlOpts = OTL_THEMES.map((t) => `<option value="${t.slug}">${t.name}</option>`).join('');
  const optionsHtml = `
    <optgroup label="Studio Templates (50)">${studioOpts}</optgroup>
    <optgroup label="Luxury Collection (31)">${otlOpts}</optgroup>
  `;
  dselDesktop.innerHTML = optionsHtml;
  dselMobile.innerHTML = optionsHtml;
  dselDesktop.value = state.themeSlug;
  dselMobile.value = state.themeSlug;
}

async function updateLivePreview(focusSection = null) {
  const seq = ++renderSeq;
  const html = await buildInvitationHtmlAsync(state, { mode: 'live', baseHref: window.location.origin + '/invite/' });
  if (seq !== renderSeq) return;
  const writePreserveScroll = (iframe) => {
    let prevScroll = 0;
    try {
      prevScroll = iframe.contentWindow?.scrollY || 0;
    } catch {}
    iframe.srcdoc = html;
    iframe.onload = () => {
      try {
        if (focusSection) {
          iframe.contentWindow.postMessage({ type: 'scrollTo', section: focusSection }, '*');
        } else if (prevScroll > 0) {
          iframe.contentWindow.scrollTo(0, prevScroll);
        }
      } catch {}
    };
  };

  writePreserveScroll(pvLive);
  if (mobilePreviewModal.classList.contains('open')) {
    writePreserveScroll(mPvLive);
  }
}

function scrollPreviewTo(section) {
  if (!section || isPlayingPreview) return;
  try {
    pvLive.contentWindow?.postMessage({ type: 'scrollTo', section }, '*');
    mPvLive.contentWindow?.postMessage({ type: 'scrollTo', section }, '*');
  } catch {}
}

async function setPlayPreview(play) {
  isPlayingPreview = play;
  audioEngine.stop();

  const updateBar = (statusEl, btnEl) => {
    if (play) {
      statusEl.className = 'pv-pill playing';
      statusEl.innerHTML = '▶ Playing like a guest';
      btnEl.className = 'pv-play stop';
      btnEl.textContent = '■ Stop';
    } else {
      statusEl.className = 'pv-pill live';
      statusEl.innerHTML = '<span class="dot"></span> Live edit';
      btnEl.className = 'pv-play';
      btnEl.textContent = '▶ Play preview';
    }
  };

  updateBar(pvStatus, playToggle);
  updateBar(mPvStatus, mPlayToggle);

  if (play) {
    const playHtml = await buildInvitationHtmlAsync(state, { mode: 'play', baseHref: window.location.origin + '/invite/' });
    if (!isPlayingPreview) return;
    pvPlay.srcdoc = playHtml;
    pvPlay.classList.add('on');
    pvLive.classList.remove('on');

    if (mobilePreviewModal.classList.contains('open')) {
      mPvPlay.srcdoc = playHtml;
      mPvPlay.classList.add('on');
      mPvLive.classList.remove('on');
    }
  } else {
    pvPlay.classList.remove('on');
    pvPlay.srcdoc = 'about:blank';
    pvLive.classList.add('on');

    mPvPlay.classList.remove('on');
    mPvPlay.srcdoc = 'about:blank';
    mPvLive.classList.add('on');
  }
}

function renderAllForm() {
  renderFormSections(sectionsRoot, state, {
    onRerenderForm: () => renderAllForm(),
    onFocusSection: (sec) => scrollPreviewTo(sec),
    onLiveChange: (sec) => {
      if (isPlayingPreview) setPlayPreview(false);
      scheduleLivePreview(sec, false);
    },
    onOpenFontModal: (targetKey) => openFontModal(state, targetKey, () => {
      renderAllForm();
      updateLivePreview('couple');
    }),
    onOpenDressModal: (idx) => openDressModal(state, idx, () => {
      renderAllForm();
      updateLivePreview('functions');
    }),
    onOpenAddFunctionModal: () => openAddFunctionModal(state, () => {
      renderAllForm();
      updateLivePreview('functions');
    }),
    onOpenPhotoCropModal: (idx) => openPhotoCropModal(state, idx, () => {
      renderAllForm();
      updateLivePreview('photos');
    }),
    onOpenMusicModal: () => openMusicModal(state, () => {
      renderAllForm();
      updateLivePreview('music');
    }),
    onOpenOgModal: () => openOgModal(state, () => {
      renderAllForm();
    }),
  });
}

function switchTheme(newSlug) {
  const prevDefs = getFaithDefaults(state.themeSlug, state.eventType);
  state.themeSlug = newSlug;
  dselDesktop.value = newSlug;
  dselMobile.value = newSlug;

  const url = new URL(window.location.href);
  url.searchParams.set('t', newSlug);
  window.history.replaceState({}, '', url.toString());

  const themeObj = getTheme(newSlug);
  if (themeObj && themeObj.isOtl && themeObj.event === 'birthday' && state.eventType !== 'birthday') {
    switchEventType('birthday');
    return;
  }
  if (themeObj && themeObj.isOtl && themeObj.event === 'wedding' && state.eventType === 'birthday') {
    switchEventType('wedding');
    return;
  }

  const nextDefs = getFaithDefaults(newSlug, state.eventType);
  if (state.openingTitle === prevDefs.openingTitle) state.openingTitle = nextDefs.openingTitle;
  if (state.lineAbove === prevDefs.lineAbove) state.lineAbove = nextDefs.lineAbove;
  if (state.invitationLine === prevDefs.invitationLine) state.invitationLine = nextDefs.invitationLine;

  // Replace single un-dated default function when switching faith themes
  if (state.eventType === 'wedding' && state.functions.length === 1 && !state.functions[0].date) {
    state.functions = [nextDefs.defaultFn];
  }

  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function switchEventType(newType) {
  const prevMeta = EVENT_TYPE_META[state.eventType];
  const prevFaith = getFaithDefaults(state.themeSlug, state.eventType);
  state.eventType = newType;

  const nextMeta = EVENT_TYPE_META[newType];
  const nextFaith = getFaithDefaults(state.themeSlug, newType);

  if (state.openingTitle === prevFaith.openingTitle || state.openingTitle === prevMeta.openingTitle) {
    state.openingTitle = nextFaith.openingTitle;
  }
  if (state.lineAbove === prevFaith.lineAbove || state.lineAbove === prevMeta.lineAbove) {
    state.lineAbove = nextFaith.lineAbove;
  }
  if (state.invitationLine === prevFaith.invitationLine || state.invitationLine === prevMeta.invitationLine) {
    state.invitationLine = nextFaith.invitationLine;
  }

  document.querySelectorAll('.type-btn').forEach((btn) => {
    const active = btn.getAttribute('data-type') === newType;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  mBadgeEmo.textContent = nextMeta.emo;

  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function resetEditor() {
  state = createInitialState(state.themeSlug, state.eventType);
  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function jumpToField(sec, selector) {
  if (state.collapsed[sec]) {
    state.collapsed[sec] = false;
    renderAllForm();
  }
  const el = document.querySelector(selector);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();
    el.classList.add('error-flash');
    setTimeout(() => el.classList.remove('error-flash'), 1600);
  }
}

// Wire top controls
dselDesktop.addEventListener('change', (e) => switchTheme(e.target.value));
dselMobile.addEventListener('change', (e) => switchTheme(e.target.value));

document.getElementById('newinv').addEventListener('click', resetEditor);
document.getElementById('newinvMobile').addEventListener('click', resetEditor);

document.querySelectorAll('.type-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchEventType(btn.getAttribute('data-type')));
});

playToggle.addEventListener('click', () => setPlayPreview(!isPlayingPreview));
mPlayToggle.addEventListener('click', () => setPlayPreview(!isPlayingPreview));

document.getElementById('go').addEventListener('click', () => triggerDownloadFlow(state, jumpToField));
document.getElementById('fabDownload').addEventListener('click', () => triggerDownloadFlow(state, jumpToField));

document.getElementById('fabPreview').addEventListener('click', () => {
  mobilePreviewModal.classList.add('open');
  mobilePreviewModal.setAttribute('aria-hidden', 'false');
  updatePhoneScales();
  updateLivePreview();
});
document.getElementById('mPreviewClose').addEventListener('click', () => {
  mobilePreviewModal.classList.remove('open');
  mobilePreviewModal.setAttribute('aria-hidden', 'true');
  if (isPlayingPreview) setPlayPreview(false);
});

function updatePhoneScales() {
  const stage = document.querySelector('.phone-stage');
  if (stage && stage.clientWidth && stage.clientHeight) {
    const k = Math.max(0.45, Math.min(0.76, (stage.clientHeight - 8) / 952, (stage.clientWidth - 8) / 454));
    document.documentElement.style.setProperty('--k', k.toFixed(4));
  }
  const mBody = document.querySelector('.mpreview-body');
  if (mBody && mBody.clientWidth && mBody.clientHeight) {
    const mk = Math.max(0.45, Math.min(0.86, (mBody.clientHeight - 16) / 952, (mBody.clientWidth - 16) / 454));
    document.documentElement.style.setProperty('--mk', mk.toFixed(4));
  }
}

window.addEventListener('resize', updatePhoneScales);

// Listen for guest music trigger from Play preview iframe
window.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'guestPlayMusic') {
    audioEngine.playTrack(state.music);
  } else if (e.data.type === 'guestStopMusic') {
    audioEngine.stop();
  }
});

// Boot
populateThemeSelects();
renderAllForm();
requestAnimationFrame(updatePhoneScales);
updateLivePreview();
