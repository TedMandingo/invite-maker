import { THEMES, OTL_THEMES, getTheme } from './themes.js';
import { createInitialState, EVENT_TYPE_META, getFaithDefaults } from './state.js';
import { renderFormSections } from './formRenderer.js';
import {
  createInitialLuxuryState,
  renderLuxuryFormSections,
  getLuxuryCategory,
  getLuxuryTemplatesByCategory,
} from './luxuryMaker.js';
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

function resolveInitialConfig() {
  const params = new URLSearchParams(window.location.search);
  const t = params.get('t') || params.get('luxury') || '';
  if (t) {
    const otl = OTL_THEMES.find((x) => x.slug === t || x.id === t);
    if (otl) return { mode: 'luxury', studioSlug: 'rose-garden', luxurySlug: otl.slug };
    if (THEMES.some((x) => x.slug === t)) return { mode: 'studio', studioSlug: t, luxurySlug: 'otl:ruby-hour' };
  }
  return { mode: 'studio', studioSlug: 'rose-garden', luxurySlug: 'otl:ruby-hour' };
}

const bootCfg = resolveInitialConfig();
let activeMode = bootCfg.mode;
let studioState = createInitialState(bootCfg.studioSlug, 'wedding');
let luxuryState = createInitialLuxuryState(bootCfg.luxurySlug);
let isPlayingPreview = false;
let renderSeq = 0;
let liveTimer = null;

function getActiveState() {
  return activeMode === 'luxury' ? luxuryState : studioState;
}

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
const lselDesktop = document.getElementById('lsel');
const lselMobile = document.getElementById('lselMobile');
const designWrap = document.getElementById('designWrap');
const luxuryWrap = document.getElementById('luxuryWrap');
const designWrapMobile = document.getElementById('designWrapMobile');
const luxuryWrapMobile = document.getElementById('luxuryWrapMobile');
const typebarEl = document.querySelector('.typebar');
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
const mBadgeTxt = document.querySelector('.m-badge-txt');

function populateThemeSelects() {
  const studioOpts = [
    `<option value="">Studio (50)…</option>`,
    ...THEMES.map((t) => `<option value="${t.slug}">${t.name}</option>`),
  ].join('');

  const luxWeddings = getLuxuryTemplatesByCategory('wedding');
  const luxBirthdays = getLuxuryTemplatesByCategory('birthday');
  const luxCards = getLuxuryTemplatesByCategory('card');

  const makeOpts = (arr) => arr.map((t) => `<option value="${t.slug}">${t.name}</option>`).join('');
  const luxuryOpts = `
    <option value="">Luxury (31)…</option>
    <optgroup label="Weddings & Romance (${luxWeddings.length})">${makeOpts(luxWeddings)}</optgroup>
    <optgroup label="Birthdays & Celebrations (${luxBirthdays.length})">${makeOpts(luxBirthdays)}</optgroup>
    <optgroup label="Greeting Cards & Albums (${luxCards.length})">${makeOpts(luxCards)}</optgroup>
  `;

  dselDesktop.innerHTML = studioOpts;
  dselMobile.innerHTML = studioOpts;
  lselDesktop.innerHTML = luxuryOpts;
  lselMobile.innerHTML = luxuryOpts;
}

function syncHeaderSelects() {
  const isLux = activeMode === 'luxury';
  dselDesktop.value = isLux ? '' : studioState.themeSlug;
  dselMobile.value = isLux ? '' : studioState.themeSlug;
  lselDesktop.value = isLux ? luxuryState.themeSlug : '';
  lselMobile.value = isLux ? luxuryState.themeSlug : '';

  [designWrap, designWrapMobile].forEach((w) => {
    if (!w) return;
    w.classList.toggle('is-active', !isLux);
    w.classList.toggle('is-dim', isLux);
  });
  [luxuryWrap, luxuryWrapMobile].forEach((w) => {
    if (!w) return;
    w.classList.toggle('is-active', isLux);
    w.classList.toggle('is-dim', !isLux);
  });

  if (typebarEl) typebarEl.hidden = isLux;
  if (isLux) {
    mBadgeEmo.textContent = luxuryState.category === 'card' ? '🎁' : (luxuryState.category === 'birthday' ? '🥂' : '💎');
    if (mBadgeTxt) mBadgeTxt.innerHTML = 'LUXURY<br />MAKER';
  } else {
    const meta = EVENT_TYPE_META[studioState.eventType] || EVENT_TYPE_META.wedding;
    mBadgeEmo.textContent = meta.emo;
    if (mBadgeTxt) mBadgeTxt.innerHTML = 'CUSTOM<br />INVITATION';
  }
}

async function updateLivePreview(focusSection = null) {
  const seq = ++renderSeq;
  const active = getActiveState();
  const html = await buildInvitationHtmlAsync(active, { mode: 'live', baseHref: window.location.origin + '/invite/' });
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
    const playHtml = await buildInvitationHtmlAsync(getActiveState(), { mode: 'play', baseHref: window.location.origin + '/invite/' });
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

function openLuxuryFontAdapter() {
  const adapter = {
    themeSlug: luxuryState.themeSlug,
    eventType: luxuryState.category === 'card' ? 'wedding' : luxuryState.category,
    groomName: luxuryState.hero.primaryName,
    brideName: luxuryState.hero.secondaryName,
    childName: luxuryState.hero.primaryName,
    displayOrder: luxuryState.hero.displayOrder === 'b' ? 'bride' : 'groom',
    namesStyle: { ...luxuryState.hero.namesStyle },
  };
  openFontModal(adapter, 'namesStyle', () => {
    luxuryState.hero.namesStyle = { ...adapter.namesStyle };
    luxuryState.dirty.names = true;
    renderAllForm();
    updateLivePreview('names');
  });
}

function openLuxuryMusicAdapter() {
  const adapter = {
    themeSlug: luxuryState.themeSlug,
    music: { ...luxuryState.music },
  };
  openMusicModal(adapter, () => {
    luxuryState.music = { ...adapter.music, useOriginal: false };
    luxuryState.dirty.music = true;
    renderAllForm();
    updateLivePreview('music');
  });
}

function renderAllForm() {
  syncHeaderSelects();
  if (activeMode === 'luxury') {
    renderLuxuryFormSections(sectionsRoot, luxuryState, {
      onRerender: () => renderAllForm(),
      onLiveChange: (sec) => {
        if (isPlayingPreview) setPlayPreview(false);
        scheduleLivePreview(sec, false);
      },
      onSwitchCategory: (cat) => {
        const first = getLuxuryTemplatesByCategory(cat)[0];
        if (first) switchLuxuryTheme(first.slug);
      },
      onOpenFontModal: openLuxuryFontAdapter,
      onOpenMusicModal: openLuxuryMusicAdapter,
    });
    return;
  }

  renderFormSections(sectionsRoot, studioState, {
    onRerenderForm: () => renderAllForm(),
    onFocusSection: (sec) => scrollPreviewTo(sec),
    onLiveChange: (sec) => {
      if (isPlayingPreview) setPlayPreview(false);
      scheduleLivePreview(sec, false);
    },
    onOpenFontModal: (targetKey) => openFontModal(studioState, targetKey, () => {
      renderAllForm();
      updateLivePreview('couple');
    }),
    onOpenDressModal: (idx) => openDressModal(studioState, idx, () => {
      renderAllForm();
      updateLivePreview('functions');
    }),
    onOpenAddFunctionModal: () => openAddFunctionModal(studioState, () => {
      renderAllForm();
      updateLivePreview('functions');
    }),
    onOpenPhotoCropModal: (idx) => openPhotoCropModal(studioState, idx, () => {
      renderAllForm();
      updateLivePreview('photos');
    }),
    onOpenMusicModal: () => openMusicModal(studioState, () => {
      renderAllForm();
      updateLivePreview('music');
    }),
    onOpenOgModal: () => openOgModal(studioState, () => {
      renderAllForm();
    }),
  });
}

function switchStudioTheme(newSlug) {
  if (!newSlug) return;
  const prevDefs = getFaithDefaults(studioState.themeSlug, studioState.eventType);
  activeMode = 'studio';
  studioState.themeSlug = newSlug;

  const url = new URL(window.location.href);
  url.searchParams.set('t', newSlug);
  window.history.replaceState({}, '', url.toString());

  const nextDefs = getFaithDefaults(newSlug, studioState.eventType);
  if (studioState.openingTitle === prevDefs.openingTitle) studioState.openingTitle = nextDefs.openingTitle;
  if (studioState.lineAbove === prevDefs.lineAbove) studioState.lineAbove = nextDefs.lineAbove;
  if (studioState.invitationLine === prevDefs.invitationLine) studioState.invitationLine = nextDefs.invitationLine;

  if (studioState.eventType === 'wedding' && studioState.functions.length === 1 && !studioState.functions[0].date) {
    studioState.functions = [nextDefs.defaultFn];
  }

  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function switchLuxuryTheme(newSlug) {
  if (!newSlug) return;
  const nextFresh = createInitialLuxuryState(newSlug);
  const prev = luxuryState;
  const sameCategory = prev.category === nextFresh.category;

  // Carry over user-edited fields when switching between same-category Luxury templates
  if (sameCategory) {
    if (prev.dirty.names) nextFresh.hero = { ...prev.hero };
    if (prev.dirty.forGuest) nextFresh.forGuest = prev.forGuest;
    if (prev.dirty.letter) nextFresh.letter = { ...prev.letter };
    if (prev.dirty.date) nextFresh.scheduleDate = { ...prev.scheduleDate };
    if (prev.dirty.programme) nextFresh.programme = prev.programme.map((x) => ({ ...x }));
    if (prev.dirty.venue) nextFresh.venue = { ...prev.venue };
    if (prev.dirty.dress) nextFresh.dress = { ...prev.dress, swatches: nextFresh.dress.swatches };
    if (prev.dirty.swatches) nextFresh.dress.swatches = prev.dress.swatches.map((x) => ({ ...x }));
    if (prev.dirty.photos) nextFresh.photos = { ...prev.photos };
    if (prev.dirty.detailsFaq) nextFresh.detailsFaq = prev.detailsFaq.map((x) => ({ ...x }));
    if (prev.dirty.rsvp) nextFresh.rsvp = { ...prev.rsvp };
    if (prev.dirty.cardExtras) nextFresh.cardExtras = { ...prev.cardExtras };
    if (prev.dirty.music) nextFresh.music = { ...prev.music };
    nextFresh.dirty = { ...prev.dirty };
  }

  activeMode = 'luxury';
  luxuryState = nextFresh;

  const url = new URL(window.location.href);
  url.searchParams.set('t', newSlug);
  window.history.replaceState({}, '', url.toString());

  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function switchEventType(newType) {
  if (activeMode === 'luxury') return;
  const prevMeta = EVENT_TYPE_META[studioState.eventType];
  const prevFaith = getFaithDefaults(studioState.themeSlug, studioState.eventType);
  studioState.eventType = newType;

  const nextMeta = EVENT_TYPE_META[newType];
  const nextFaith = getFaithDefaults(studioState.themeSlug, newType);

  if (studioState.openingTitle === prevFaith.openingTitle || studioState.openingTitle === prevMeta.openingTitle) {
    studioState.openingTitle = nextFaith.openingTitle;
  }
  if (studioState.lineAbove === prevFaith.lineAbove || studioState.lineAbove === prevMeta.lineAbove) {
    studioState.lineAbove = nextFaith.lineAbove;
  }
  if (studioState.invitationLine === prevFaith.invitationLine || studioState.invitationLine === prevMeta.invitationLine) {
    studioState.invitationLine = nextFaith.invitationLine;
  }

  document.querySelectorAll('.typebar .type-btn').forEach((btn) => {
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
  if (activeMode === 'luxury') {
    luxuryState = createInitialLuxuryState(luxuryState.themeSlug);
  } else {
    studioState = createInitialState(studioState.themeSlug, studioState.eventType);
  }
  if (isPlayingPreview) setPlayPreview(false);
  renderAllForm();
  updateLivePreview();
}

function jumpToField(sec, selector) {
  const st = getActiveState();
  if (st.collapsed[sec]) {
    st.collapsed[sec] = false;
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

// Wire top controls: DESIGN dropdown vs LUXURY dropdown
dselDesktop.addEventListener('change', (e) => switchStudioTheme(e.target.value));
dselMobile.addEventListener('change', (e) => switchStudioTheme(e.target.value));
lselDesktop.addEventListener('change', (e) => switchLuxuryTheme(e.target.value));
lselMobile.addEventListener('change', (e) => switchLuxuryTheme(e.target.value));

document.getElementById('newinv').addEventListener('click', resetEditor);
document.getElementById('newinvMobile').addEventListener('click', resetEditor);

document.querySelectorAll('.typebar .type-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchEventType(btn.getAttribute('data-type')));
});

playToggle.addEventListener('click', () => setPlayPreview(!isPlayingPreview));
mPlayToggle.addEventListener('click', () => setPlayPreview(!isPlayingPreview));

document.getElementById('go').addEventListener('click', () => triggerDownloadFlow(getActiveState(), jumpToField));
document.getElementById('fabDownload').addEventListener('click', () => triggerDownloadFlow(getActiveState(), jumpToField));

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

window.addEventListener('message', (e) => {
  if (!e.data) return;
  const active = getActiveState();
  if (e.data.type === 'guestPlayMusic') {
    audioEngine.playTrack(active.music);
  } else if (e.data.type === 'guestStopMusic') {
    audioEngine.stop();
  }
});

// Boot
populateThemeSelects();
renderAllForm();
requestAnimationFrame(updatePhoneScales);
updateLivePreview();
