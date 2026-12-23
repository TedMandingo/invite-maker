import { THEMES, OTL_THEMES, getTheme } from './themes.js';
import { isSponsaliaSlug } from './sponsaliaCatalog.js';
import {
  SPONSALIA_AI_CHIPS,
  createInitialSponsaliaState,
  normalizeSponsaliaState,
  computeSponsaliaIdentity,
  mergeAiPatchIntoSponsalia,
  renderSponsaliaLeftPanel,
  renderSponsaliaRightInspector,
} from './sponsaliaMaker.js';
import { compileSponsaliaHtml } from './sponsaliaRenderer.js';
import {
  WIDGET_CATALOG,
  createDefaultState,
  normalizeState,
  switchOccasion,
  computeIdentityParts,
} from './state.js';
import {
  createInitialLuxuryState,
  normalizeLuxuryState,
  ensureLuxuryExtras,
  buildLuxuryScenes,
  renderLuxuryLeftPanel,
  renderLuxuryInspector,
  getLuxuryTemplatesByCategory,
  mergeAiPatchIntoLuxury,
  compileLuxuryDocument,
} from './luxuryMaker.js';
import {
  loadDraft,
  saveDraft,
  clearDraft,
  putBlob,
  getBlobObjectUrl,
  loadPendingOrder,
  savePendingOrder,
  savePaidReceipt,
  getActiveProjectId,
  setActiveProjectId,
  loadAiSettings,
} from './storage.js';
import {
  renderLeftWidgetsPanel,
  renderLeftGuidePanel,
  renderRightWidgetInspector,
  renderRightStyleMediaInspector,
  renderRightPublishQaInspector,
} from './formBuilder.js';
import { compileInvitationHtml } from './inviteCompiler.js';
import {
  openAiSettingsModal,
  openQuickPromptModal,
  openFontModal,
  openAddFunctionModal,
  openDressModal,
  openPhotoCropModal,
  openMusicModal,
  openTrimModal,
  openOgModal,
  openRsvpInboxModal,
  openDownloadFlow,
} from './modals.js';
import { icon } from './icons.js';
import { initUiMode, renderUiModeSwitcher, applyUiMode, getSavedUiMode } from './themeMode.js';
import { buildBaroqueHtmlAsync } from './baroqueRenderer.js';
import {
  createBaroqueState,
  normalizeBaroqueState,
  switchBaroqueEventType,
  resolveBaroqueThemeSlug,
  getBaroqueSections,
  getBaroqueFaithDefaults,
  computeBaroqueIdentity,
} from './baroqueState.js';
import { renderBaroqueLeftPane, renderBaroqueRightInspector } from './baroqueMaker.js';
import {
  openBaroqueFontModal,
  openBaroqueAddFunctionModal,
  openBaroqueDressModal,
  openBaroquePhotoCropModal,
  openBaroqueMusicModal,
  openBaroqueOgModal,
  openBaroqueDownloadFlow,
} from './baroqueModals.js';

const studioSel = document.getElementById('studioSel');
const luxSel = document.getElementById('luxSel');
const studioSelMobile = document.getElementById('studioSelMobile');
const luxSelMobile = document.getElementById('luxSelMobile');
const studioSelWrap = document.getElementById('studioSelWrap');
const luxSelWrap = document.getElementById('luxSelWrap');
const studioSelWrapMobile = document.getElementById('studioSelWrapMobile');
const luxSelWrapMobile = document.getElementById('luxSelWrapMobile');
const makerMinBtn = document.getElementById('makerMinBtn');
const makerBaroqueBtn = document.getElementById('makerBaroqueBtn');
const makerLuxBtn = document.getElementById('makerLuxBtn');
const makerMinMobileBtn = document.getElementById('makerMinMobileBtn');
const makerBaroqueMobileBtn = document.getElementById('makerBaroqueMobileBtn');
const makerLuxMobileBtn = document.getElementById('makerLuxMobileBtn');

const projTitleInp = document.getElementById('projTitleInp');
const saveStatus = document.getElementById('saveStatus');
const vpPhoneBtn = document.getElementById('vpPhoneBtn');
const vpDesktopBtn = document.getElementById('vpDesktopBtn');
const phoneFrame = document.getElementById('phoneFrame');
const aiPromptQuickBtn = document.getElementById('aiPromptQuickBtn');
const rsvpInboxBtn = document.getElementById('rsvpInboxBtn');
const aiSettingsBtn = document.getElementById('aiSettingsBtn');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');
const playToggle = document.getElementById('playToggle');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const zoomActualBtn = document.getElementById('zoomActualBtn');
const zoomInBtn = document.getElementById('zoomInBtn');
const pvStatus = document.getElementById('pvStatus');
const pvBufA = document.getElementById('pvBufA');
const pvBufB = document.getElementById('pvBufB');
const pvPlay = document.getElementById('pvPlay');

const leftScroll = document.getElementById('leftScroll');
const rightScroll = document.getElementById('rightScroll');
const studioShell = document.getElementById('studioShell');
const mobileBar = document.getElementById('mobileBar');

const aiBarForm = document.getElementById('aiBarForm');
const aiTargetPill = document.getElementById('aiTargetPill');
const aiEditInp = document.getElementById('aiEditInp');
const aiQuickChips = document.getElementById('aiQuickChips');

let state = null;
let lux = null;
let bq = null;
let sp = null;
let activeCategory = 'studio'; // 'studio' | 'luxury'
let activeStudioMaker = 'minimalism'; // 'minimalism' | 'baroque'
let luxDesignFilterCat = 'all'; // 'all' | 'wedding' | 'birthday' | 'card'
let leftTab = 'widgets'; // 'widgets' | 'guide'
let rightTab = 'widget'; // 'widget' | 'style' | 'publish'
let selectedWidget = 'opening';
let selectedLuxScene = 'names';
let bqSection = 'opening';
let bqFaithFilter = 'all';
let spSection = 'hero';
let spSealFilter = 'tutte';
let spSongFilter = 'all';

const resolvedUrls = {};
const luxHtmlCache = {};
let bridgeScriptCache = '';

let adjustingCover = false;
let isPlayMode = false;
let activeBuf = 'A';
let renderToken = 0;
let previewTimer = null;
let projectSaveTimer = null;
let cleanupReadyListener = null;

const isLuxMode = () => activeCategory === 'luxury' && Boolean(lux);
const isBaroqueMode = () => activeCategory === 'studio' && activeStudioMaker === 'baroque' && Boolean(bq);
const isSponsaliaMode = () => activeCategory === 'studio' && activeStudioMaker === 'minimalism' && isSponsaliaSlug(state?.theme) && Boolean(sp);

const BAROQUE_AI_CHIPS = {
  opening: ['Update subtitle to "Save Our Special Day"', 'Switch template to Royal Emerald'],
  couple: ['Update names to Kabir & Meera', 'Make invitation copy formal'],
  cover: ['Make closing warmer'],
  date: ['Set date to March 14, 2027 at 7pm'],
  functions: ['Add Sangeet ceremony', 'Add Cocktail Night'],
  venue: ['Set venue at Taj Lake Palace in Udaipur'],
  photos: ['Switch template to Marigold Mehendi'],
  music: ['Switch template to Peacock Royale'],
  welcome: ['Add blessing line "Please bless us with your presence"'],
  og: ['Update invitation line to "Tap to open your digital invite"'],
};

const AI_CHIPS_BY_WIDGET = {
  opening: ['Switch to Ruby Velvet style', 'Switch to Starlight Vellum'],
  hero: ['Make headline copy formal', 'Make copy short & punchy'],
  letter: ['Make warmer & poetic', 'Shorten to 2 crisp sentences'],
  events: ['Add Sangeet night', 'Add Cocktail Night'],
  dress: ['Suggest spring pastel swatches', 'Suggest black-tie midnight swatches'],
  faq: ['Generate 4 hospitality FAQs'],
  venue: ['Update arrival details note'],
  date: ['Switch to Ruby palette'],
  gallery: ['Switch to Emerald Jharokha'],
  rsvp: ['Make closing warmer'],
};

const LUX_AI_CHIPS = {
  intro: ['Update intro cue to "Break the wax seal"'],
  names: ['Update couple names to Aria & Julian'],
  letter: ['Make warmer & poetic', 'Condense to 2 crisp lines'],
  programme: ['Add Midnight After-Party at 22:00'],
  dress: ['Suggest spring pastel swatches', 'Suggest midnight velvet swatches'],
  faq: ['Generate 3 concise arrival & attire FAQs'],
  venue: ['Refine arrival & valet directions'],
  hud: ['Set Quest title to Ultimate Celebration'],
  rsvp: ['Set decline CTA to "No, I\'m out"'],
  design: ['Use Translucent Vellum card styling', 'Set deep burgundy #4a0915 backdrop'],
};

async function ensureLuxSiteHtml(templateId) {
  if (luxHtmlCache[templateId]) return luxHtmlCache[templateId];
  const res = await fetch(`/assets/luxury/sites/${encodeURIComponent(templateId)}/index.html`);
  if (!res.ok) throw new Error(`Template HTML not found for ${templateId}`);
  const html = await res.text();
  luxHtmlCache[templateId] = html;
  return html;
}

async function ensureBridgeScript() {
  if (bridgeScriptCache) return bridgeScriptCache;
  const res = await fetch('/js/otlBridge.js');
  bridgeScriptCache = res.ok ? await res.text() : '';
  return bridgeScriptCache;
}

async function initState() {
  const params = new URLSearchParams(window.location.search);
  const tParam = params.get('t');
  const projectParam = params.get('project');
  const activeProjId = projectParam || (!tParam ? getActiveProjectId() : null);

  state = createDefaultState('kumkum-red', 'wedding');

  if (activeProjId) {
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(activeProjId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.state?.mode === 'luxury' || String(data.theme || '').startsWith('otl:')) {
          lux = normalizeLuxuryState(data.state, data.theme);
          activeCategory = 'luxury';
          state.projectId = data.id;
          state.promptText = data.prompt_text || '';
        } else if (data.state?.maker === 'sponsalia' || isSponsaliaSlug(data.theme)) {
          sp = normalizeSponsaliaState(data.state);
          state.theme = sp.themeSlug;
          activeCategory = 'studio';
          activeStudioMaker = 'minimalism';
          state.projectId = data.id;
          state.promptText = data.prompt_text || '';
        } else if (data.state?.mode === 'baroque') {
          bq = normalizeBaroqueState(data.state);
          activeCategory = 'studio';
          activeStudioMaker = 'baroque';
          state.projectId = data.id;
          state.promptText = data.prompt_text || '';
        } else {
          state = normalizeState(data.state);
          activeCategory = 'studio';
          activeStudioMaker = 'minimalism';
          state.projectId = data.id;
        }
        setActiveProjectId(data.id);
      }
    } catch {}
  }

  if (tParam) {
    if (tParam.startsWith('otl:')) {
      lux = createInitialLuxuryState(tParam);
      activeCategory = 'luxury';
      state.projectId = null;
    } else if (isSponsaliaSlug(tParam)) {
      sp = createInitialSponsaliaState(tParam);
      state.theme = sp.themeSlug;
      activeCategory = 'studio';
      activeStudioMaker = 'minimalism';
      state.projectId = null;
    } else if (THEMES.some((t) => t.slug === tParam)) {
      const pickedTheme = getTheme(tParam);
      if (pickedTheme.fromInviteMaker) {
        bq = createBaroqueState(tParam, 'wedding');
        activeCategory = 'studio';
        activeStudioMaker = 'baroque';
      } else {
        state = createDefaultState(tParam, 'wedding');
        activeCategory = 'studio';
        activeStudioMaker = 'minimalism';
      }
      state.projectId = null;
    }
  } else if (!state.projectId && !lux && !bq && !sp) {
    const draft = loadDraft();
    if (draft?.mode === 'luxury') {
      lux = normalizeLuxuryState(draft);
      activeCategory = 'luxury';
    } else if (draft?.maker === 'sponsalia' || isSponsaliaSlug(draft?.themeSlug)) {
      sp = normalizeSponsaliaState(draft);
      state.theme = sp.themeSlug;
      activeCategory = 'studio';
      activeStudioMaker = 'minimalism';
    } else if (draft?.mode === 'baroque') {
      bq = normalizeBaroqueState(draft);
      activeCategory = 'studio';
      activeStudioMaker = 'baroque';
    } else if (draft) {
      state = normalizeState(draft);
      activeCategory = 'studio';
      activeStudioMaker = 'minimalism';
    }
  }

  if (isLuxMode() && !selectedLuxScene) {
    selectedLuxScene = buildLuxuryScenes(lux).scenes[0]?.key || 'names';
  }

  if (!state.projectId) {
    const title = computeCurrentTitle();
    try {
      const payloadState = isLuxMode() ? lux : isBaroqueMode() ? bq : isSponsaliaMode() ? sp : state;
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          theme: isLuxMode() ? lux.themeSlug : isBaroqueMode() ? bq.themeSlug : isSponsaliaMode() ? sp.themeSlug : state.theme,
          event_type: isLuxMode() ? lux.category : isBaroqueMode() ? bq.eventType : isSponsaliaMode() ? 'wedding' : state.type,
          state: payloadState,
        }),
      });
      const created = await res.json();
      if (created.id) {
        state.projectId = created.id;
        setActiveProjectId(created.id);
      }
    } catch {}
  }
}

function computeCurrentTitle() {
  if (isLuxMode()) {
    if (lux.customProjectTitle) return lux.customProjectTitle;
    if (lux.category === 'card') return lux.cardExtras?.headline || lux.noelCard?.title || getTheme(lux.themeSlug).name;
    return lux.hero.secondaryName && lux.category === 'wedding'
      ? `${lux.hero.primaryName} & ${lux.hero.secondaryName}`
      : (lux.hero.primaryName || getTheme(lux.themeSlug).name);
  }
  if (isBaroqueMode()) {
    return bq.customProjectTitle || computeBaroqueIdentity(bq, true).title;
  }
  if (isSponsaliaMode()) {
    return sp.customProjectTitle || computeSponsaliaIdentity(sp).title;
  }
  return state.customProjectTitle || computeIdentityParts(state, true).title;
}

async function resolveAllUploadedBlobs() {
  const keys = [
    state.logo,
    state.decorBlob,
    state.cover?.blob,
    state.openingVideoBlob,
    state.openingPosterBlob,
    state.songBlob,
    ...(state.photos || []).map((p) => p.blob),
  ].filter(Boolean);

  for (const k of keys) {
    if (!resolvedUrls[k]) {
      const url = await getBlobObjectUrl(k);
      if (url) resolvedUrls[k] = url;
    }
  }
}

function populateCategoryDropdowns() {
  const studioGroups = [
    { label: 'Minimalism · Sponsalia', items: THEMES.filter((t) => t.isSponsalia) },
    { label: 'Minimalism · Editorial 3D', items: THEMES.filter((t) => !t.fromInviteMaker && !t.isSponsalia) },
    { label: 'Baroque · Hindu Studio', items: THEMES.filter((t) => t.fromInviteMaker && t.faith === 'hindu') },
    { label: 'Baroque · Christian Studio', items: THEMES.filter((t) => t.fromInviteMaker && t.faith === 'christian') },
    { label: 'Baroque · Muslim Studio', items: THEMES.filter((t) => t.fromInviteMaker && t.faith === 'muslim') },
    { label: 'Baroque · Minimal & Universal', items: THEMES.filter((t) => t.fromInviteMaker && (t.faith === 'minimal' || t.faith === 'any')) },
  ];

  const studioOpts = [
    `<option value="">Default</option>`,
    ...studioGroups
      .filter((g) => g.items.length)
      .map((g) => `<optgroup label="${g.label} (${g.items.length})">${g.items.map((t) => `<option value="${t.slug}">${t.name}</option>`).join('')}</optgroup>`),
  ].join('');

  const luxWeddings = getLuxuryTemplatesByCategory('wedding');
  const luxBirthdays = getLuxuryTemplatesByCategory('birthday');
  const luxCards = getLuxuryTemplatesByCategory('card');
  const mkLux = (arr) => arr.map((t) => `<option value="${t.slug}">${t.name}</option>`).join('');

  const luxOpts = `
    <option value="">Luxury</option>
    <optgroup label="Weddings &amp; Romance (${luxWeddings.length})">${mkLux(luxWeddings)}</optgroup>
    <optgroup label="Birthdays &amp; Celebrations (${luxBirthdays.length})">${mkLux(luxBirthdays)}</optgroup>
    <optgroup label="Greeting Cards &amp; Albums (${luxCards.length})">${mkLux(luxCards)}</optgroup>
  `;

  if (studioSel) studioSel.innerHTML = studioOpts;
  if (studioSelMobile) studioSelMobile.innerHTML = studioOpts;
  if (luxSel) luxSel.innerHTML = luxOpts;
  if (luxSelMobile) luxSelMobile.innerHTML = luxOpts;
  syncCategoryDropdowns();
}

function syncCategoryDropdowns() {
  const isLux = isLuxMode();
  const isBq = isBaroqueMode();
  const sVal = isLux ? '' : isBq ? getTheme(bq.themeSlug).slug : getTheme(state.theme).slug;
  const lVal = isLux ? lux.themeSlug : '';

  if (studioSel) studioSel.value = sVal;
  if (studioSelMobile) studioSelMobile.value = sVal;
  if (luxSel) luxSel.value = lVal;
  if (luxSelMobile) luxSelMobile.value = lVal;

  [studioSelWrap, studioSelWrapMobile].forEach((w) => {
    if (!w) return;
    w.classList.toggle('is-active', !isLux);
    w.classList.toggle('is-dim', isLux);
  });
  [luxSelWrap, luxSelWrapMobile].forEach((w) => {
    if (!w) return;
    w.classList.toggle('is-active', isLux);
    w.classList.toggle('is-dim', !isLux);
  });

  [makerMinBtn, makerMinMobileBtn].forEach((b) => {
    if (!b) return;
    b.classList.toggle('active', !isLux && !isBq);
  });
  [makerBaroqueBtn, makerBaroqueMobileBtn].forEach((b) => {
    if (!b) return;
    b.classList.toggle('active', !isLux && isBq);
  });
  [makerLuxBtn, makerLuxMobileBtn].forEach((b) => {
    if (!b) return;
    b.classList.toggle('active', isLux);
  });
}

function syncProjectMeta() {
  projTitleInp.value = computeCurrentTitle();
}

function persistProject() {
  const payloadState = isLuxMode() ? lux : isBaroqueMode() ? bq : isSponsaliaMode() ? sp : state;
  saveDraft(payloadState);
  saveStatus.textContent = 'Saving...';
  clearTimeout(projectSaveTimer);
  projectSaveTimer = setTimeout(async () => {
    try {
      const title = projTitleInp.value.trim() || computeCurrentTitle();
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: state.projectId || undefined,
          title,
          theme: isLuxMode() ? lux.themeSlug : isBaroqueMode() ? bq.themeSlug : isSponsaliaMode() ? sp.themeSlug : state.theme,
          event_type: isLuxMode() ? lux.category : isBaroqueMode() ? bq.eventType : isSponsaliaMode() ? 'wedding' : state.type,
          prompt_text: state.promptText || '',
          state: payloadState,
        }),
      });
      saveStatus.innerHTML = `${icon('check', 11)} Saved`;
    } catch {
      saveStatus.textContent = 'Local';
    }
  }, 420);
}

function pauseRetiredFrameMedia(ifr) {
  try {
    ifr.contentDocument?.querySelectorAll('audio, video').forEach((m) => m.pause());
  } catch {}
}

async function flushLivePreview(scrollTarget = null) {
  const token = ++renderToken;
  let html = '';

  if (isLuxMode()) {
    try {
      const [baseHtml, bridgeScriptText] = await Promise.all([
        ensureLuxSiteHtml(lux.templateId),
        ensureBridgeScript(),
      ]);
      if (token !== renderToken) return;
      html = compileLuxuryDocument(baseHtml, lux, {
        editMode: true,
        originUrl: window.location.origin,
        bridgeScriptText,
        selectedScene: selectedLuxScene,
      });
    } catch {
      return;
    }
  } else if (isBaroqueMode()) {
    try {
      html = await buildBaroqueHtmlAsync(bq, { mode: 'edit', activeSection: bqSection });
      if (token !== renderToken) return;
    } catch {
      return;
    }
  } else if (isSponsaliaMode()) {
    try {
      html = compileSponsaliaHtml(sp, {
        mode: 'live',
        originUrl: window.location.origin,
        selectedSection: spSection,
        inviteId: `sp-${sp.templateId}`,
      });
      if (token !== renderToken) return;
    } catch {
      return;
    }
  } else {
    await resolveAllUploadedBlobs();
    if (token !== renderToken) return;
    html = compileInvitationHtml({
      state,
      mode: 'live',
      resolvedUrls,
      selectedWidget,
    });
  }

  const front = activeBuf === 'A' ? pvBufA : pvBufB;
  const back = activeBuf === 'A' ? pvBufB : pvBufA;

  if (cleanupReadyListener) {
    cleanupReadyListener();
    cleanupReadyListener = null;
  }

  let flipped = false;
  const completeFlip = () => {
    if (flipped || token !== renderToken || isPlayMode) return;
    flipped = true;
    back.classList.add('on');
    front.classList.remove('on');
    pauseRetiredFrameMedia(front);
    activeBuf = activeBuf === 'A' ? 'B' : 'A';
    if (scrollTarget) {
      try {
        if (isLuxMode()) {
          back.contentWindow.postMessage({ type: 'scrollTo', section: selectedLuxScene, selector: scrollTarget }, '*');
        } else if (isBaroqueMode()) {
          back.contentWindow.postMessage({ type: 'scrollTo', section: scrollTarget }, '*');
        } else {
          back.contentWindow.postMessage({ type: 'scrollTo', section: scrollTarget }, '*');
        }
      } catch {}
    }
  };

  const onReady = (e) => {
    if (e.source !== back.contentWindow || !e.data || e.data.type !== 'inviteReady') return;
    window.removeEventListener('message', onReady);
    cleanupReadyListener = null;
    completeFlip();
  };
  const onLoad = () => {
    setTimeout(completeFlip, 90);
  };
  back.addEventListener('load', onLoad, { once: true });
  window.addEventListener('message', onReady);
  cleanupReadyListener = () => {
    window.removeEventListener('message', onReady);
    back.removeEventListener('load', onLoad);
  };
  back.srcdoc = html;
}

function schedulePreview(scrollTarget = null, immediate = false) {
  persistProject();
  clearTimeout(previewTimer);
  if (immediate) {
    flushLivePreview(scrollTarget);
    return;
  }
  previewTimer = setTimeout(() => flushLivePreview(scrollTarget), 200);
}

function scrollActiveCanvasTo(sectionOrSelector, explicitSelector = '') {
  const activeFrame = activeBuf === 'A' ? pvBufA : pvBufB;
  try {
    activeFrame.contentWindow?.postMessage(
      explicitSelector
        ? { type: 'scrollTo', section: sectionOrSelector, selector: explicitSelector }
        : { type: 'scrollTo', section: sectionOrSelector },
      '*'
    );
  } catch {}
}

function updateAiBarContext() {
  if (isLuxMode()) {
    const { scenes } = buildLuxuryScenes(lux);
    const cur = scenes.find((s) => s.key === selectedLuxScene) || scenes[0];
    if (cur) selectedLuxScene = cur.key;
    aiTargetPill.innerHTML = `${icon(cur?.icon || 'crown', 12)} <span>${cur?.title || 'Luxury Scene'}</span>`;
    aiEditInp.placeholder = `Ask AI to refine "${cur?.title || 'this Luxury scene'}"...`;
    const chips = LUX_AI_CHIPS[selectedLuxScene] || ['Make warmer & poetic'];
    aiQuickChips.innerHTML = chips.map((c) => `<button type="button" class="ai-chip" data-ai-chip="${c}">${c}</button>`).join('');
  } else if (isBaroqueMode()) {
    const sections = getBaroqueSections(bq);
    const cur = sections.find((s) => s.key === bqSection) || sections[0];
    if (cur) bqSection = cur.key;
    aiTargetPill.innerHTML = `${icon(cur?.icon || 'sparkles', 12)} <span>Baroque · ${cur?.title || 'Section'}</span>`;
    aiEditInp.placeholder = `Ask AI to refine Baroque "${cur?.title || 'section'}"...`;
    const chips = BAROQUE_AI_CHIPS[bqSection] || ['Make invitation copy formal'];
    aiQuickChips.innerHTML = chips.map((c) => `<button type="button" class="ai-chip" data-ai-chip="${c}">${c}</button>`).join('');
  } else if (isSponsaliaMode()) {
    const secName = spSection || 'hero';
    aiTargetPill.innerHTML = `${icon('sparkles', 12)} <span>Minimalism · ${secName}</span>`;
    aiEditInp.placeholder = `Ask AI to refine "${secName}" section...`;
    const chips = SPONSALIA_AI_CHIPS[spSection] || ['Make copy warmer & timeless'];
    aiQuickChips.innerHTML = chips.map((c) => `<button type="button" class="ai-chip" data-ai-chip="${c}">${c}</button>`).join('');
  } else {
    const w = WIDGET_CATALOG.find((x) => x.key === selectedWidget) || WIDGET_CATALOG[0];
    aiTargetPill.innerHTML = `${icon(w.icon, 12)} <span>${w.title}</span>`;
    aiEditInp.placeholder = 'Ask AI to refine this widget...';
    const chips = AI_CHIPS_BY_WIDGET[selectedWidget] || ['Make warmer & poetic'];
    aiQuickChips.innerHTML = chips.map((c) => `<button type="button" class="ai-chip" data-ai-chip="${c}">${c}</button>`).join('');
  }
  aiQuickChips.querySelectorAll('[data-ai-chip]').forEach((btn) => {
    btn.onclick = () => { aiEditInp.value = btn.dataset.aiChip; aiBarForm.requestSubmit(); };
  });
}

function applyBaroqueThemeChange(newSlug) {
  const prevDefs = getBaroqueFaithDefaults(bq.themeSlug, bq.eventType);
  bq.themeSlug = newSlug;
  const nextDefs = getBaroqueFaithDefaults(newSlug, bq.eventType);
  if (bq.openingTitle === prevDefs.openingTitle) bq.openingTitle = nextDefs.openingTitle;
  if (bq.lineAbove === prevDefs.lineAbove) bq.lineAbove = nextDefs.lineAbove;
  if (bq.invitationLine === prevDefs.invitationLine) bq.invitationLine = nextDefs.invitationLine;
  if (bq.eventType === 'wedding' && bq.functions.length === 1 && !bq.functions[0].date) {
    bq.functions = [nextDefs.defaultFn];
  }
}

function switchMakerMode(targetMaker) {
  if (targetMaker === 'luxury') {
    const fromBq = activeCategory === 'studio' && activeStudioMaker === 'baroque' && Boolean(bq);
    const fromSp = isSponsaliaMode();
    activeCategory = 'luxury';
    if (!lux) {
      lux = createInitialLuxuryState(OTL_THEMES[0]?.slug || 'otl:ruby-hour');
    }
    ensureLuxuryExtras(lux);
    if (lux.category !== 'card') {
      const p1 = fromBq ? (bq.groomName || '') : fromSp ? (sp.couple?.nameA || '') : (state.groom || state.child || state.family || '');
      const p2 = fromBq ? (bq.brideName || '') : fromSp ? (sp.couple?.nameB || '') : (state.type === 'wedding' || state.type === 'engagement' ? (state.bride || '') : '');
      const dt = fromBq ? bq.mainDate : fromSp ? sp.couple?.weddingDate : state.date;
      const vn = fromBq ? bq.venueName : fromSp ? sp.travel?.venues?.[0]?.name : state.venue?.name;
      const va = fromBq ? bq.venueAddress : fromSp ? sp.travel?.venues?.[0]?.address : state.venue?.addr;
      if (p1) { lux.hero.primaryName = p1; lux.dirty.names = true; }
      if (p2 !== undefined && p2 !== '') { lux.hero.secondaryName = p2; lux.dirty.names = true; }
      if (lux.hero.primaryName && lux.hero.secondaryName && lux.category === 'wedding') {
        lux.hero.monogram = `${lux.hero.primaryName[0]} & ${lux.hero.secondaryName[0]}`;
      }
      if (dt) { lux.scheduleDate.mainDate = dt; lux.dirty.date = true; }
      if (vn) { lux.venue.name = vn; lux.dirty.venue = true; }
      if (va) { lux.venue.address = va; lux.dirty.venue = true; }
    }
    selectedLuxScene = buildLuxuryScenes(lux).scenes[0]?.key || 'names';
    const url = new URL(window.location.href);
    url.searchParams.set('t', lux.themeSlug);
    window.history.replaceState({}, '', url.toString());
    if (isPlayMode) togglePlayPreview(true);
    syncCategoryDropdowns();
    renderWorkspace(null, true);
    return;
  }

  activeCategory = 'studio';
  if (targetMaker === 'baroque') {
    activeStudioMaker = 'baroque';
    const nextSlug = resolveBaroqueThemeSlug(state.theme);
    const occ = state.type === 'home' ? 'griha' : (state.type || 'wedding');
    if (!bq) {
      bq = createBaroqueState(nextSlug, occ);
    } else if (bq.themeSlug !== nextSlug) {
      applyBaroqueThemeChange(nextSlug);
    }
    if (state.groom) bq.groomName = state.groom;
    if (state.bride) bq.brideName = state.bride;
    if (state.groomPar) bq.groomParents = state.groomPar;
    if (state.bridePar) bq.brideParents = state.bridePar;
    if (state.child) bq.childName = state.child;
    if (state.childPar) bq.childParents = state.childPar;
    if (state.family) bq.familyName = state.family;
    if (state.hostPar) bq.familyHosts = state.hostPar;
    if (state.date) bq.mainDate = state.date;
    if (state.time) bq.mainTime = state.time;
    if (state.venue?.name) bq.venueName = state.venue.name;
    if (state.venue?.addr) bq.venueAddress = state.venue.addr;
    if (state.venue?.city) bq.cityWord = String(state.venue.city).toUpperCase();
  } else {
    activeStudioMaker = 'minimalism';
    if (bq) {
      if (isSponsaliaSlug(state.theme) || bq.themeSlug) {
        state.theme = bq.themeSlug && !getTheme(bq.themeSlug).fromInviteMaker ? bq.themeSlug : state.theme;
      }
      state.openingFinalColor = getTheme(state.theme).bg;
      if (bq.groomName) state.groom = bq.groomName;
      if (bq.brideName) state.bride = bq.brideName;
      if (bq.groomParents) state.groomPar = bq.groomParents;
      if (bq.brideParents) state.bridePar = bq.brideParents;
      if (bq.childName) state.child = bq.childName;
      if (bq.childParents) state.childPar = bq.childParents;
      if (bq.familyName) state.family = bq.familyName;
      if (bq.familyHosts) state.hostPar = bq.familyHosts;
      if (bq.mainDate) state.date = bq.mainDate;
      if (bq.mainTime) state.time = bq.mainTime;
      if (bq.venueName) state.venue.name = bq.venueName;
      if (bq.venueAddress) state.venue.addr = bq.venueAddress;
      if (bq.cityWord) state.venue.city = bq.cityWord;
    } else if (lux && lux.category !== 'card') {
      if (lux.hero.primaryName) state.groom = lux.hero.primaryName;
      if (lux.hero.secondaryName) state.bride = lux.hero.secondaryName;
      if (lux.scheduleDate.mainDate) state.date = lux.scheduleDate.mainDate;
      if (lux.venue.name) state.venue.name = lux.venue.name;
      if (lux.venue.address) state.venue.addr = lux.venue.address;
    }
    if (isSponsaliaSlug(state.theme) || !THEMES.some((t) => !t.fromInviteMaker && !t.isSponsalia && t.slug === state.theme)) {
      if (!isSponsaliaSlug(state.theme)) state.theme = 'sponsalia:sponsalia-n1';
      if (!sp) sp = createInitialSponsaliaState(state.theme);
      if (state.groom) sp.couple.nameA = state.groom;
      if (state.bride) sp.couple.nameB = state.bride;
      if (sp.couple.nameA && sp.couple.nameB) {
        sp.meta.monogram = `${sp.couple.nameA[0]} & ${sp.couple.nameB[0]}`;
        sp.footer.names = `${sp.couple.nameA} & ${sp.couple.nameB}`;
      }
      if (state.date) sp.couple.weddingDate = state.date;
    }
  }
  const url = new URL(window.location.href);
  url.searchParams.set('t', isBaroqueMode() ? bq.themeSlug : isSponsaliaMode() ? sp.themeSlug : state.theme);
  window.history.replaceState({}, '', url.toString());

  if (isPlayMode) togglePlayPreview(true);
  syncCategoryDropdowns();
  renderWorkspace(isBaroqueMode() ? bqSection : isSponsaliaMode() ? spSection : selectedWidget, true);
}

function switchCategoryMode(targetCat, preferredSlug = '') {
  if (targetCat === 'luxury') {
    activeCategory = 'luxury';
    const slug = preferredSlug.startsWith('otl:') ? preferredSlug : (lux?.themeSlug || OTL_THEMES[0].slug);
    if (!lux || (preferredSlug && lux.themeSlug !== slug)) {
      lux = createInitialLuxuryState(slug);
      selectedLuxScene = buildLuxuryScenes(lux).scenes[0]?.key || 'names';
    }
  } else {
    activeCategory = 'studio';
    if (preferredSlug && !preferredSlug.startsWith('otl:')) {
      switchStudioTemplate(preferredSlug);
      return;
    }
  }
  if (isPlayMode) togglePlayPreview(true);
  syncCategoryDropdowns();
  renderWorkspace(null, true);
}

function switchLuxuryTemplate(themeSlug) {
  if (!themeSlug) return;
  activeCategory = 'luxury';
  lux = createInitialLuxuryState(themeSlug);
  selectedLuxScene = buildLuxuryScenes(lux).scenes[0]?.key || 'names';
  const url = new URL(window.location.href);
  url.searchParams.set('t', themeSlug);
  window.history.replaceState({}, '', url.toString());
  if (isPlayMode) togglePlayPreview(true);
  syncCategoryDropdowns();
  renderWorkspace(null, true);
}

function switchStudioTemplate(themeSlug) {
  if (!themeSlug) return;
  const themeObj = getTheme(themeSlug);
  activeCategory = 'studio';

  // Route the 50 Studio Templates to Baroque, 34 Sponsalia + 5 bespoke stages to Minimalism
  if (themeObj.fromInviteMaker) {
    activeStudioMaker = 'baroque';
    if (!bq) {
      bq = createBaroqueState(themeSlug, state.type === 'home' ? 'griha' : (state.type || 'wedding'));
    } else {
      applyBaroqueThemeChange(themeSlug);
    }
    state.theme = themeSlug;
  } else if (isSponsaliaSlug(themeSlug)) {
    activeStudioMaker = 'minimalism';
    state.theme = themeSlug;
    const prevSp = sp;
    sp = createInitialSponsaliaState(themeSlug);
    if (prevSp) {
      sp.couple.nameA = prevSp.couple?.nameA || sp.couple.nameA;
      sp.couple.nameB = prevSp.couple?.nameB || sp.couple.nameB;
      sp.couple.weddingDate = prevSp.couple?.weddingDate || sp.couple.weddingDate;
      sp.meta.monogram = `${sp.couple.nameA[0]} & ${sp.couple.nameB[0]}`;
      sp.footer.names = `${sp.couple.nameA} & ${sp.couple.nameB}`;
    } else if (state.groom || state.bride) {
      sp.couple.nameA = state.groom || sp.couple.nameA;
      sp.couple.nameB = state.bride || sp.couple.nameB;
      sp.meta.monogram = `${sp.couple.nameA[0]} & ${sp.couple.nameB[0]}`;
      sp.footer.names = `${sp.couple.nameA} & ${sp.couple.nameB}`;
      if (state.date) sp.couple.weddingDate = state.date;
    }
  } else {
    activeStudioMaker = 'minimalism';
    state.theme = themeSlug;
    state.openingFinalColor = themeObj.bg;
  }

  const url = new URL(window.location.href);
  url.searchParams.set('t', themeSlug);
  window.history.replaceState({}, '', url.toString());

  if (isPlayMode) togglePlayPreview(true);
  syncCategoryDropdowns();
  renderWorkspace(isBaroqueMode() ? bqSection : isSponsaliaMode() ? spSection : selectedWidget, true);
}

function renderLeftPane() {
  const wTabBtn = document.getElementById('lTabWidgets');
  const mTabLeft = document.getElementById('mTabLeft');
  const lbl = isLuxMode() ? 'Scenes' : isBaroqueMode() ? 'Sections' : 'Widgets';
  if (wTabBtn) wTabBtn.innerHTML = `${icon('layers', 13)}<span>${lbl}</span>`;
  if (mTabLeft) mTabLeft.innerHTML = `${icon('layers', 13)}<span>${lbl}</span>`;
  if (leftTab === 'widgets') {
    if (isLuxMode()) {
      selectedLuxScene = renderLuxuryLeftPanel({
        root: leftScroll,
        lux,
        selectedScene: selectedLuxScene,
        onSwitchCategory: (cat) => {
          const list = getLuxuryTemplatesByCategory(cat);
          if (list.length) switchLuxuryTemplate(list[0].slug);
        },
        onSelectScene: (key, sel) => {
          const prevScene = selectedLuxScene;
          selectedLuxScene = key;
          rightTab = 'widget';
          document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
          updateAiBarContext();
          renderLeftPane();
          renderRightPane();
          if (prevScene === 'intro' || key === 'intro') {
            flushLivePreview(key);
          } else if (sel) {
            scrollActiveCanvasTo(key, sel);
          }
        },
        onScrollScene: (sel) => scrollActiveCanvasTo(selectedLuxScene, sel),
        onSwitchMaker: (m) => switchMakerMode(m),
        onMoveScene: (key, delta) => {
          ensureLuxuryExtras(lux);
          const idx = lux.sceneOrder.indexOf(key);
          const nextIdx = idx + delta;
          if (idx < 0 || nextIdx < 0 || nextIdx >= lux.sceneOrder.length) return;
          [lux.sceneOrder[idx], lux.sceneOrder[nextIdx]] = [lux.sceneOrder[nextIdx], lux.sceneOrder[idx]];
          lux.dirty.sceneOrder = true;
          renderWorkspace(null, true);
        },
        onToggleScene: (key) => {
          ensureLuxuryExtras(lux);
          const curOn = lux.enabledScenes[key] !== false;
          lux.enabledScenes[key] = !curOn;
          lux.dirty.enabledScenes = true;
          if (key === 'music' && lux.music) lux.music.enabled = !curOn;
          renderWorkspace(null, true);
        },
        onOpenQuickPrompt: () => aiPromptQuickBtn.click(),
        onOpenGuide: () => {
          leftTab = 'guide';
          document.querySelectorAll('[data-left-tab]').forEach((b) => b.classList.toggle('active', b.dataset.leftTab === 'guide'));
          renderLeftPane();
        },
      });
      return;
    }
    if (isBaroqueMode()) {
      renderBaroqueLeftPane({
        root: leftScroll,
        bq,
        activeSection: bqSection,
        onSelectSection: (secKey, scrollCanvas) => {
          bqSection = secKey;
          rightTab = 'widget';
          document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
          renderLeftPane();
          renderRightPane();
          updateAiBarContext();
          if (scrollCanvas) scrollActiveCanvasTo(secKey);
        },
        onSwitchOccasion: (nextType) => {
          switchBaroqueEventType(bq, nextType);
          const secs = getBaroqueSections(bq);
          if (!secs.some((s) => s.key === bqSection)) bqSection = 'couple';
          renderWorkspace(bqSection, true);
        },
        onMoveSection: (key, delta) => {
          const isWed = bq.eventType === 'wedding';
          const visible = bq.sectionOrder.filter((k) => isWed || k !== 'functions');
          const idx = visible.indexOf(key);
          const nextIdx = idx + delta;
          if (idx < 0 || nextIdx < 0 || nextIdx >= visible.length) return;
          const swapKey = visible[nextIdx];
          const a = bq.sectionOrder.indexOf(key);
          const b = bq.sectionOrder.indexOf(swapKey);
          if (a !== -1 && b !== -1) {
            [bq.sectionOrder[a], bq.sectionOrder[b]] = [bq.sectionOrder[b], bq.sectionOrder[a]];
          }
          renderWorkspace(key, true);
        },
        onToggleSection: (key) => {
          bq.enabledSections = bq.enabledSections || {};
          const currentlyOn = key === 'music'
            ? (bq.enabledSections.music !== false && bq.music?.enabled !== false)
            : (bq.enabledSections[key] !== false);
          const nextOn = !currentlyOn;
          bq.enabledSections[key] = nextOn;
          if (key === 'music' && bq.music) bq.music.enabled = nextOn;
          renderWorkspace(key, true);
        },
        onSwitchMaker: (m) => switchMakerMode(m),
        onOpenQuickPrompt: () => aiPromptQuickBtn.click(),
      });
      return;
    }
    if (isSponsaliaMode()) {
      renderSponsaliaLeftPanel({
        root: leftScroll,
        sp,
        selectedSection: spSection,
        onSelectSection: (secKey, scrollCanvas) => {
          spSection = secKey;
          rightTab = 'widget';
          document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
          renderLeftPane();
          renderRightPane();
          updateAiBarContext();
          if (scrollCanvas) scrollActiveCanvasTo(secKey);
        },
        onMoveSection: (key, delta) => {
          const arr = sp.sectionOrder;
          const idx = arr.indexOf(key);
          const nextIdx = idx + delta;
          if (idx < 0 || nextIdx < 0 || nextIdx >= arr.length) return;
          [arr[idx], arr[nextIdx]] = [arr[nextIdx], arr[idx]];
          renderWorkspace(key, true);
        },
        onToggleSection: (key) => {
          sp.enabledSections = sp.enabledSections || {};
          sp.enabledSections[key] = sp.enabledSections[key] === false;
          renderWorkspace(sp.enabledSections[key] ? key : null, true);
        },
        onSwitchMaker: (m) => switchMakerMode(m),
        onOpenQuickPrompt: () => aiPromptQuickBtn.click(),
      });
      return;
    }
    renderLeftWidgetsPanel({ root: leftScroll, state, selectedWidget });
  } else {
    renderLeftGuidePanel({ root: leftScroll, state, lux, isLuxury: isLuxMode() });
  }
  bindLeftEvents();
}

async function renderRightPane() {
  const wTabBtn = document.getElementById('rTabWidget');
  if (wTabBtn) {
    wTabBtn.innerHTML = `${icon('sliders', 13)}<span>${isLuxMode() ? 'Scene' : (isBaroqueMode() || isSponsaliaMode()) ? 'Section' : 'Widget'}</span>`;
  }
  if (isSponsaliaMode()) {
    renderSponsaliaRightInspector({
      root: rightScroll,
      sp,
      activeSection: spSection,
      rightTab,
      sealFilter: spSealFilter,
      songFilter: spSongFilter,
      onChangeSealFilter: (f) => { spSealFilter = f; renderRightPane(); },
      onChangeSongFilter: (f) => { spSongFilter = f; renderRightPane(); },
      onLiveChange: () => {
        syncProjectMeta();
        schedulePreview(spSection, false);
      },
      onRerender: () => renderWorkspace(spSection, true),
      onSwitchTheme: (slug) => switchStudioTemplate(slug),
      onJumpToSection: (secKey) => {
        spSection = secKey;
        rightTab = 'widget';
        document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
        renderLeftPane();
        renderRightPane();
        scrollActiveCanvasTo(secKey);
      },
      onOpenRsvpInbox: () => openRsvpInboxModal({ inviteId: `sp-${sp.templateId}` }),
      onOpenDownload: () => downloadBtn.click(),
      readFileAsDataUrl: (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      }),
    });
    return;
  }
  if (isBaroqueMode()) {
    await renderBaroqueRightInspector({
      root: rightScroll,
      bq,
      activeSection: bqSection,
      rightTab: rightTab === 'style' ? 'design' : rightTab,
      faithFilter: bqFaithFilter,
      currentAppearance: getSavedUiMode(),
      putBlobFn: putBlob,
      onChangeFaithFilter: (f) => { bqFaithFilter = f; renderRightPane(); },
      onSelectSection: (secKey, scrollCanvas) => {
        bqSection = secKey;
        rightTab = 'widget';
        document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
        renderLeftPane();
        renderRightPane();
        updateAiBarContext();
        if (scrollCanvas) scrollActiveCanvasTo(secKey);
      },
      onRerender: () => { renderLeftPane(); renderRightPane(); syncProjectMeta(); },
      onLiveChange: (secKey) => {
        renderLeftPane();
        syncProjectMeta();
        schedulePreview(secKey, false);
      },
      onSwitchTheme: (slug) => switchStudioTemplate(slug),
      onSwitchMaker: (m) => switchMakerMode(m),
      onSetAppearance: (m) => {
        applyUiMode(m, { persist: true });
        renderUiModeSwitcher(document.getElementById('editorThemeSwitcher'));
        renderRightPane();
      },
      onReset: () => resetBtn.click(),
      onOpenFontModal: (targetKey) => openBaroqueFontModal(bq, targetKey, () => renderWorkspace('couple', true)),
      onOpenAddFnModal: () => openBaroqueAddFunctionModal(bq, () => renderWorkspace('functions', true)),
      onOpenDressModal: (idx) => openBaroqueDressModal(bq, idx, () => renderWorkspace('functions', true)),
      onOpenPhotoCropModal: (idx) => openBaroquePhotoCropModal(bq, idx, () => renderWorkspace('photos', true)),
      onOpenMusicModal: () => openBaroqueMusicModal(bq, () => renderWorkspace('music', true)),
      onOpenOgModal: () => openBaroqueOgModal(bq, () => { renderLeftPane(); renderRightPane(); persistProject(); }),
      onOpenDownload: () => downloadBtn.click(),
      onJumpToField: (secKey, selector) => {
        bqSection = secKey;
        rightTab = 'widget';
        document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
        renderLeftPane();
        renderRightPane().then(() => {
          if (selector) {
            const el = document.querySelector(selector);
            if (el) { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          }
        });
      },
    });
    return;
  }
  if (rightTab === 'widget') {
    if (isLuxMode()) {
      renderLuxuryInspector({
        root: rightScroll,
        lux,
        selectedScene: selectedLuxScene,
        callbacks: {
          onRerender: () => renderRightPane(),
          onLiveChange: (dirtyKey, explicitSel) => {
            syncProjectMeta();
            renderLeftPane();
            schedulePreview(explicitSel || selectedLuxScene || '', false);
          },
          onScrollScene: (sel) => scrollActiveCanvasTo(selectedLuxScene, sel),
          onSelectScene: (key, sel) => selectWidget(key, Boolean(sel)),
          onOpenFontModal: () => openFontModal(state, 'n', () => renderWorkspace(null, true), { isLuxury: true, lux }),
          onOpenMusicModal: () => openMusicModal(state, () => renderWorkspace(null, true), null, { isLuxury: true, lux }),
          onResetTemplate: () => {
            lux = createInitialLuxuryState(lux.themeSlug);
            renderWorkspace(null, true);
          },
        },
      });
      return;
    }
    renderRightWidgetInspector({ root: rightScroll, state, selectedWidget, resolvedUrls, adjustingCover });
  } else if (rightTab === 'style') {
    renderRightStyleMediaInspector({
      root: rightScroll,
      state,
      lux,
      isLuxury: isLuxMode(),
      luxFilterCat: luxDesignFilterCat,
    });
    renderUiModeSwitcher(document.getElementById('inspThemeSwitcher'));
  } else {
    renderRightPublishQaInspector({ root: rightScroll, state, lux, isLuxury: isLuxMode() });
  }
  bindRightEvents();
}

async function renderWorkspace(scrollWidget = null, immediatePreview = false) {
  if (!isLuxMode() && !isBaroqueMode()) await resolveAllUploadedBlobs();
  syncProjectMeta();
  syncCategoryDropdowns();
  updateAiBarContext();
  renderLeftPane();
  renderRightPane();
  if (!isPlayMode) schedulePreview(scrollWidget, immediatePreview);
  else persistProject();
}

function selectWidget(widgetKey, scrollCanvas = true) {
  if (isLuxMode()) {
    selectedLuxScene = widgetKey;
    rightTab = 'widget';
    document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
    renderLeftPane();
    renderRightPane();
    updateAiBarContext();
    if (scrollCanvas) scrollActiveCanvasTo(widgetKey);
    return;
  }
  selectedWidget = widgetKey;
  rightTab = 'widget';
  document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
  renderLeftPane();
  renderRightPane();
  updateAiBarContext();
  const activeFrame = activeBuf === 'A' ? pvBufA : pvBufB;
  try {
    activeFrame.contentWindow?.postMessage({ type: 'highlightWidget', widgetKey }, '*');
    if (scrollCanvas && widgetKey !== 'opening') {
      activeFrame.contentWindow?.postMessage({ type: 'scrollTo', section: widgetKey }, '*');
    }
  } catch {}
}

function bindLeftEvents() {
  leftScroll.querySelectorAll('[data-sb-maker]').forEach((btn) => {
    btn.addEventListener('click', () => switchMakerMode(btn.dataset.sbMaker));
  });
  leftScroll.querySelectorAll('[data-sel-widget]').forEach((row) => {
    row.onclick = (e) => {
      if (e.target.closest('[data-move-w], [data-toggle-w]')) return;
      selectWidget(row.dataset.selWidget, true);
    };
  });

  leftScroll.querySelectorAll('[data-move-w]').forEach((btn) => {
    btn.onclick = () => {
      const [key, deltaStr] = btn.dataset.moveW.split(':');
      const delta = Number(deltaStr);
      const arr = state.widgetOrder;
      const idx = arr.indexOf(key);
      const next = idx + delta;
      if (idx < 0 || next < 0 || next >= arr.length) return;
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      renderWorkspace(key, true);
    };
  });

  leftScroll.querySelectorAll('[data-toggle-w]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.toggleW;
      state.enabledWidgets[key] = state.enabledWidgets[key] === false;
      renderWorkspace(state.enabledWidgets[key] ? key : null, true);
    };
  });

  leftScroll.querySelectorAll('[data-guide-step]').forEach((chk) => {
    chk.onchange = () => {
      const s = chk.dataset.guideStep;
      const target = isLuxMode() ? lux : state;
      const set = new Set(target.guideDone || []);
      if (chk.checked) set.add(s);
      else set.delete(s);
      target.guideDone = Array.from(set);
      persistProject();
    };
  });

  leftScroll.querySelectorAll('[data-qa-check]').forEach((chk) => {
    chk.onchange = () => {
      const k = chk.dataset.qaCheck;
      const target = isLuxMode() ? lux : state;
      target.lastCheckQa = target.lastCheckQa || {};
      target.lastCheckQa[k] = chk.checked;
      persistProject();
    };
  });

  leftScroll.querySelectorAll('[data-copy-txt]').forEach((btn) => {
    btn.onclick = () => {
      navigator.clipboard?.writeText(btn.dataset.copyTxt).catch(() => {});
      btn.innerHTML = `${icon('check', 12)} Copied`;
      setTimeout(() => { btn.innerHTML = `${icon('copy', 12)} Copy prompt`; }, 1600);
    };
  });

  leftScroll.querySelectorAll('[data-jump-w]').forEach((btn) => {
    btn.onclick = () => selectWidget(btn.dataset.jumpW, true);
  });

  const regenBtn = document.getElementById('regenWorkflowBtn');
  if (regenBtn) {
    regenBtn.onclick = async () => {
      regenBtn.disabled = true;
      regenBtn.textContent = 'Refreshing...';
      const id = isLuxMode()
        ? { name1: lux.hero.primaryName, name2: lux.hero.secondaryName }
        : computeIdentityParts(state, true);
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: state.promptText || `${isLuxMode() ? lux.category : state.type} for ${id.name1} & ${id.name2}`,
          brief: {
            occasion: isLuxMode() ? lux.category : state.type,
            name1: id.name1,
            name2: id.name2,
            date: isLuxMode() ? lux.scheduleDate.mainDate : state.date,
            venueName: isLuxMode() ? lux.venue.name : state.venue?.name,
            city: state.venue?.city || '',
          },
          themeSlug: isLuxMode() ? lux.themeSlug : state.theme,
          mode: isLuxMode() ? 'luxury' : '',
          aiConfig: loadAiSettings(),
        }),
      });
      const data = await res.json();
      if (data.patch?.aiWorkflow) {
        if (isLuxMode()) lux.aiWorkflow = data.patch.aiWorkflow;
        else state.aiWorkflow = data.patch.aiWorkflow;
      }
      renderLeftPane();
      persistProject();
    };
  }
}

function setNested(obj, path, val) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i += 1) cur = cur[parts[i]];
  cur[parts[parts.length - 1]] = val;
}

function bindRightEvents() {
  rightScroll.querySelectorAll('[data-switch-maker]').forEach((btn) => {
    btn.onclick = () => switchMakerMode(btn.dataset.switchMaker);
  });
  rightScroll.querySelectorAll('[data-editor-cat]').forEach((btn) => {
    btn.onclick = () => switchCategoryMode(btn.dataset.editorCat);
  });

  rightScroll.querySelectorAll('[data-lux-filt]').forEach((btn) => {
    btn.onclick = () => {
      luxDesignFilterCat = btn.dataset.luxFilt;
      renderRightPane();
    };
  });

  rightScroll.querySelectorAll('[data-pick-lux]').forEach((btn) => {
    btn.onclick = () => switchLuxuryTemplate(btn.dataset.pickLux);
  });

  const btnDesignLuxMusic = document.getElementById('btnDesignLuxMusic');
  if (btnDesignLuxMusic) {
    btnDesignLuxMusic.onclick = () => openMusicModal(state, () => renderWorkspace(null, true), null, { isLuxury: true, lux });
  }

  rightScroll.querySelectorAll('[data-bind]').forEach((inp) => {
    const h = () => {
      setNested(state, inp.dataset.bind, inp.value);
      syncProjectMeta();
      schedulePreview(selectedWidget, false);
    };
    inp.addEventListener('input', h);
    inp.addEventListener('change', h);
  });

  rightScroll.querySelectorAll('[data-bind-bool]').forEach((chk) => {
    chk.onchange = () => {
      setNested(state, chk.dataset.bindBool, chk.checked);
      renderWorkspace(selectedWidget, true);
    };
  });

  rightScroll.querySelectorAll('[data-type]').forEach((btn) => {
    btn.onclick = () => {
      switchOccasion(state, btn.dataset.type);
      renderWorkspace('hero', true);
    };
  });

  rightScroll.querySelectorAll('[data-pick-theme]').forEach((btn) => {
    btn.onclick = () => switchStudioTemplate(btn.dataset.pickTheme);
  });

  rightScroll.querySelectorAll('[data-logo-mode]').forEach((b) => { b.onclick = () => { state.logoMode = b.dataset.logoMode; renderWorkspace('opening', true); }; });
  rightScroll.querySelectorAll('[data-open-mode]').forEach((b) => { b.onclick = () => { state.openingMode = b.dataset.openMode; renderWorkspace('opening', true); }; });
  rightScroll.querySelectorAll('[data-letter-style]').forEach((b) => { b.onclick = () => { state.letterStyle = b.dataset.letterStyle; renderWorkspace('letter', true); }; });
  rightScroll.querySelectorAll('[data-ev-layout]').forEach((b) => { b.onclick = () => { state.eventsLayout = b.dataset.evLayout; renderWorkspace('events', true); }; });
  rightScroll.querySelectorAll('[data-rsvp-mode]').forEach((b) => { b.onclick = () => { state.rsvpMode = b.dataset.rsvpMode; renderWorkspace('rsvp', true); }; });
  rightScroll.querySelectorAll('[data-order]').forEach((b) => { b.onclick = () => { state.order = b.dataset.order; renderWorkspace('hero', true); }; });

  rightScroll.querySelectorAll('[data-font-target]').forEach((b) => { b.onclick = () => openFontModal(state, b.dataset.fontTarget, () => renderWorkspace('hero', true)); });
  rightScroll.querySelectorAll('[data-sty-toggle]').forEach((b) => {
    b.onclick = () => {
      const [who, prop] = b.dataset.styToggle.split('.');
      state.sty[who][prop] = state.sty[who][prop] ? 0 : 1;
      renderWorkspace('hero', true);
    };
  });

  const bindFile = (id, cb) => { const el = document.getElementById(id); if (el) el.onchange = (e) => { const f = e.target.files?.[0]; if (f) cb(f); }; };
  bindFile('inpLogoFile', async (f) => { state.logo = await putBlob(`logo-${Date.now()}`, f); renderWorkspace('opening', true); });
  bindFile('inpOpeningVideo', async (f) => { state.openingVideoBlob = await putBlob(`vid-${Date.now()}`, f); renderWorkspace('opening', true); });
  bindFile('inpOpeningPoster', async (f) => { state.openingPosterBlob = await putBlob(`poster-${Date.now()}`, f); renderWorkspace('opening', true); });
  bindFile('inpCoverFile', async (f) => { const k = await putBlob(`cover-${Date.now()}`, f); state.cover = { from: 'upload', demo: null, blob: k, x: 50, y: 50, zoom: 1 }; renderWorkspace('hero', true); });
  bindFile('inpDecorFile', async (f) => { state.decorBlob = await putBlob(`decor-${Date.now()}`, f); renderWorkspace('hero', true); });

  const rmDecor = document.getElementById('removeDecorBtn');
  if (rmDecor) rmDecor.onclick = () => { state.decorBlob = null; renderWorkspace('hero', true); };
  const togCov = document.getElementById('toggleAdjustCoverBtn');
  if (togCov) togCov.onclick = () => { adjustingCover = !adjustingCover; renderRightPane(); };
  const resetCov = document.getElementById('resetCoverPosBtn');
  if (resetCov) resetCov.onclick = () => { state.cover.x = 50; state.cover.y = 50; state.cover.zoom = 1; renderWorkspace('hero', true); };
  const rmCov = document.getElementById('removeCoverBtn');
  if (rmCov) rmCov.onclick = () => { state.cover = { from: 'none', demo: null, blob: null, x: 50, y: 50, zoom: 1 }; adjustingCover = false; renderWorkspace('hero', true); };

  if (adjustingCover) {
    const box = document.getElementById('coverThumbBox'), img = document.getElementById('coverThumbImg'), rng = document.getElementById('coverZoomRange');
    if (box && img) {
      let dr = false, sx = 0, sy = 0, ox = state.cover.x, oy = state.cover.y;
      box.onpointerdown = (e) => { dr = true; sx = e.clientX; sy = e.clientY; ox = state.cover.x; oy = state.cover.y; box.setPointerCapture(e.pointerId); };
      box.onpointermove = (e) => {
        if (!dr) return;
        state.cover.x = Math.round(Math.max(0, Math.min(100, ox - (e.clientX - sx) * 0.5)));
        state.cover.y = Math.round(Math.max(0, Math.min(100, oy - (e.clientY - sy) * 0.5)));
        img.style.objectPosition = `${state.cover.x}% ${state.cover.y}%`;
        schedulePreview('hero', false);
      };
      box.onpointerup = () => { dr = false; };
    }
    if (rng && img) rng.oninput = (e) => { state.cover.zoom = Number(e.target.value); img.style.transform = `scale(${state.cover.zoom})`; schedulePreview('hero', false); };
  }

  rightScroll.querySelectorAll('[data-ev-field]').forEach((inp) => {
    inp.oninput = () => { state.events[Number(inp.dataset.idx)][inp.dataset.evField] = inp.value; schedulePreview('events', false); };
  });
  rightScroll.querySelectorAll('[data-rm-ev]').forEach((b) => { b.onclick = () => { state.events.splice(Number(b.dataset.rmEv), 1); renderWorkspace('events', true); }; });
  rightScroll.querySelectorAll('[data-dress-idx]').forEach((b) => {
    b.onclick = () => {
      const idx = Number(b.dataset.dressIdx);
      openDressModal(state.events[idx], ({ dress, c1, c2 }) => {
        state.events[idx].dress = dress; state.events[idx].c1 = c1; state.events[idx].c2 = c2;
        renderWorkspace('events', true);
      });
    };
  });
  const addFnBtn = document.getElementById('addFunctionBtn');
  if (addFnBtn) addFnBtn.onclick = () => openAddFunctionModal(state, (fn) => { state.events.push(fn); renderWorkspace('events', true); });

  const galInp = document.getElementById('inpGalleryFiles');
  if (galInp) {
    galInp.onchange = async (e) => {
      for (const file of Array.from(e.target.files || [])) {
        const key = await putBlob(`gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, file);
        state.photos.push({ blob: key, demo: null, cap: '', x: 50, y: 50, zoom: 1 });
      }
      renderWorkspace('gallery', true);
    };
  }
  rightScroll.querySelectorAll('[data-rm-photo]').forEach((b) => { b.onclick = () => { state.photos.splice(Number(b.dataset.rmPhoto), 1); renderWorkspace('gallery', true); }; });
  rightScroll.querySelectorAll('[data-photo-cap]').forEach((i) => { i.oninput = () => { state.photos[Number(i.dataset.photoCap)].cap = i.value; schedulePreview('gallery', false); }; });
  rightScroll.querySelectorAll('[data-adj-photo]').forEach((b) => {
    b.onclick = () => {
      const idx = Number(b.dataset.adjPhoto), p = state.photos[idx], imgUrl = p.blob ? resolvedUrls[p.blob] : `/${p.demo}`;
      openPhotoCropModal({ title: `Adjust photo ${idx + 1}`, imgUrl, x: p.x ?? 50, y: p.y ?? 50, zoom: p.zoom ?? 1, onSave: ({ x, y, zoom }) => { p.x = x; p.y = y; p.zoom = zoom; renderWorkspace('gallery', true); } });
    };
  });

  rightScroll.querySelectorAll('[data-sw-field]').forEach((i) => {
    i.oninput = () => { state.dressSwatches[Number(i.dataset.swIdx)][i.dataset.swField] = i.value; schedulePreview('dress', false); };
  });
  rightScroll.querySelectorAll('[data-rm-sw]').forEach((b) => { b.onclick = () => { state.dressSwatches.splice(Number(b.dataset.rmSw), 1); renderWorkspace('dress', true); }; });
  const addSw = document.getElementById('addSwatchBtn');
  if (addSw) addSw.onclick = () => { state.dressSwatches.push({ label: 'Festive Gold', note: 'Celebration wear', c1: '#b8893d', c2: '#f3d78a' }); renderWorkspace('dress', true); };

  rightScroll.querySelectorAll('[data-faq-field]').forEach((i) => {
    i.oninput = () => { state.faqs[Number(i.dataset.faqIdx)][i.dataset.faqField] = i.value; schedulePreview('faq', false); };
  });
  rightScroll.querySelectorAll('[data-rm-faq]').forEach((b) => { b.onclick = () => { state.faqs.splice(Number(b.dataset.rmFaq), 1); renderWorkspace('faq', true); }; });
  const addFaq = document.getElementById('addFaqBtn');
  if (addFaq) addFaq.onclick = () => { state.faqs.push({ q: 'New question?', a: 'Helpful guest answer.' }); renderWorkspace('faq', true); };

  const musBtn = document.getElementById('openMusicModalBtn');
  if (musBtn) musBtn.onclick = () => openMusicModal(state, () => renderWorkspace(null, true), () => openTrimModal(state, () => renderWorkspace(null, true)));
  const trimBtn = document.getElementById('openTrimModalBtn');
  if (trimBtn) trimBtn.onclick = () => openTrimModal(state, () => renderWorkspace(null, true));
  const ogBtn = document.getElementById('openOgModalBtn');
  if (ogBtn) ogBtn.onclick = () => openOgModal(state, resolvedUrls, () => renderWorkspace(null, false));
  const inspRsvp = document.getElementById('inspRsvpBtn');
  if (inspRsvp) inspRsvp.onclick = () => openRsvpInboxModal(state);
  const inspExp = document.getElementById('inspExportBtn');
  if (inspExp) inspExp.onclick = () => downloadBtn.click();
  rightScroll.querySelectorAll('[data-jump-w]').forEach((b) => { b.onclick = () => selectWidget(b.dataset.jumpW, true); });
}

async function togglePlayPreview(forceStop = false) {
  isPlayMode = forceStop ? false : !isPlayMode;
  pvStatus.classList.toggle('play', isPlayMode);
  pvStatus.innerHTML = isPlayMode ? '<span class="dot"></span> Playing like a guest' : '<span class="dot"></span> Live edit';
  playToggle.innerHTML = isPlayMode ? `${icon('stop', 12)}<span>Stop</span>` : `${icon('play', 12)}<span>Play preview</span>`;

  if (isPlayMode) {
    let html = '';
    if (isLuxMode()) {
      const [baseHtml, bridgeScriptText] = await Promise.all([
        ensureLuxSiteHtml(lux.templateId),
        ensureBridgeScript(),
      ]);
      const playLux = { ...lux, intro: { ...lux.intro, skipOpeningInLive: false } };
      html = compileLuxuryDocument(baseHtml, playLux, {
        editMode: true,
        originUrl: window.location.origin,
        bridgeScriptText,
      });
    } else if (isBaroqueMode()) {
      html = await buildBaroqueHtmlAsync(bq, { mode: 'play' });
    } else if (isSponsaliaMode()) {
      html = compileSponsaliaHtml(sp, {
        mode: 'play',
        originUrl: window.location.origin,
        inviteId: `sp-${sp.templateId}`,
      });
    } else {
      await resolveAllUploadedBlobs();
      html = compileInvitationHtml({ state, mode: 'play', resolvedUrls });
    }
    pvBufA.classList.remove('on');
    pvBufB.classList.remove('on');
    pvPlay.srcdoc = html;
    pvPlay.classList.add('on');
  } else {
    pauseRetiredFrameMedia(pvPlay);
    pvPlay.classList.remove('on');
    pvPlay.srcdoc = '<!doctype html><html></html>';
    (activeBuf === 'A' ? pvBufA : pvBufB).classList.add('on');
    flushLivePreview(isLuxMode() ? '' : isBaroqueMode() ? bqSection : isSponsaliaMode() ? spSection : selectedWidget);
  }
}

[makerMinBtn, makerMinMobileBtn].forEach((b) => {
  b?.addEventListener('click', () => switchMakerMode('minimalism'));
});
[makerBaroqueBtn, makerBaroqueMobileBtn].forEach((b) => {
  b?.addEventListener('click', () => switchMakerMode('baroque'));
});
[makerLuxBtn, makerLuxMobileBtn].forEach((b) => {
  b?.addEventListener('click', () => switchMakerMode('luxury'));
});

[studioSel, studioSelMobile].forEach((sel) => {
  sel?.addEventListener('change', () => {
    if (sel.value) switchStudioTemplate(sel.value);
  });
});

[luxSel, luxSelMobile].forEach((sel) => {
  sel?.addEventListener('change', () => {
    if (sel.value) switchLuxuryTemplate(sel.value);
  });
});

document.querySelectorAll('[data-left-tab]').forEach((btn) => {
  btn.onclick = () => {
    leftTab = btn.dataset.leftTab;
    document.querySelectorAll('[data-left-tab]').forEach((b) => b.classList.toggle('active', b === btn));
    renderLeftPane();
  };
});

document.querySelectorAll('[data-right-tab]').forEach((btn) => {
  btn.onclick = () => {
    rightTab = btn.dataset.rightTab;
    document.querySelectorAll('[data-right-tab]').forEach((b) => b.classList.toggle('active', b === btn));
    renderRightPane();
  };
});

mobileBar.querySelectorAll('[data-mpane]').forEach((btn) => {
  btn.onclick = () => {
    studioShell.setAttribute('data-mobile-pane', btn.dataset.mpane);
    mobileBar.querySelectorAll('[data-mpane]').forEach((b) => b.classList.toggle('active', b === btn));
  };
});

const ZOOM_STEPS = [0.5, 0.6, 0.7, 0.806, 0.9, 1.0, 1.15, 1.3, 1.45];
let previewZoom = null;

function getEffectiveZoom() {
  if (typeof previewZoom === 'number') return previewZoom;
  if (phoneFrame.classList.contains('desktop-mode')) return 1.0;
  phoneFrame.style.removeProperty('--k');
  const raw = parseFloat(getComputedStyle(phoneFrame).getPropertyValue('--k'));
  return Number.isFinite(raw) && raw > 0 ? raw : 0.806;
}

function syncZoomControls() {
  const cur = getEffectiveZoom();
  const isActual = Math.abs(cur - 1.0) < 0.015;
  const pct = Math.round(cur * 100);
  if (zoomActualBtn) {
    zoomActualBtn.classList.toggle('active', isActual);
    zoomActualBtn.setAttribute('aria-pressed', String(isActual));
    zoomActualBtn.title = `Actual size (100% · current ${pct}%)`;
  }
  if (zoomOutBtn) zoomOutBtn.disabled = cur <= ZOOM_STEPS[0] + 0.01;
  if (zoomInBtn) zoomInBtn.disabled = cur >= ZOOM_STEPS[ZOOM_STEPS.length - 1] - 0.01;
}

function applyPreviewZoom(nextScale) {
  previewZoom = nextScale;
  if (phoneFrame.classList.contains('desktop-mode')) {
    phoneFrame.style.removeProperty('--k');
    phoneFrame.style.setProperty('--dz', String(nextScale));
  } else {
    phoneFrame.style.removeProperty('--dz');
    phoneFrame.style.setProperty('--k', String(nextScale));
  }
  syncZoomControls();
}

zoomOutBtn?.addEventListener('click', () => {
  const cur = getEffectiveZoom();
  const prev = [...ZOOM_STEPS].reverse().find((s) => s < cur - 0.015);
  if (prev !== undefined) applyPreviewZoom(prev);
});

zoomInBtn?.addEventListener('click', () => {
  const cur = getEffectiveZoom();
  const next = ZOOM_STEPS.find((s) => s > cur + 0.015);
  if (next !== undefined) applyPreviewZoom(next);
});

zoomActualBtn?.addEventListener('click', () => {
  applyPreviewZoom(1.0);
});

window.addEventListener('resize', () => {
  if (previewZoom === null) syncZoomControls();
});

vpPhoneBtn.onclick = () => {
  vpPhoneBtn.classList.add('active');
  vpDesktopBtn.classList.remove('active');
  phoneFrame.classList.remove('desktop-mode');
  phoneFrame.style.removeProperty('--dz');
  if (typeof previewZoom === 'number') phoneFrame.style.setProperty('--k', String(previewZoom));
  else phoneFrame.style.removeProperty('--k');
  syncZoomControls();
};
vpDesktopBtn.onclick = () => {
  vpDesktopBtn.classList.add('active');
  vpPhoneBtn.classList.remove('active');
  phoneFrame.classList.add('desktop-mode');
  phoneFrame.style.removeProperty('--k');
  if (typeof previewZoom === 'number') phoneFrame.style.setProperty('--dz', String(previewZoom));
  syncZoomControls();
};

projTitleInp.oninput = () => {
  if (isLuxMode()) lux.customProjectTitle = projTitleInp.value;
  else if (isBaroqueMode()) bq.customProjectTitle = projTitleInp.value;
  else if (isSponsaliaMode()) sp.customProjectTitle = projTitleInp.value;
  else state.customProjectTitle = projTitleInp.value;
  persistProject();
};
playToggle.onclick = () => togglePlayPreview(false);
aiSettingsBtn.onclick = openAiSettingsModal;
rsvpInboxBtn.onclick = () => openRsvpInboxModal(isSponsaliaMode() ? { inviteId: `sp-${sp.templateId}` } : state);

aiPromptQuickBtn.onclick = () => {
  openQuickPromptModal(
    state,
    (patch) => {
      if (isLuxMode()) {
        mergeAiPatchIntoLuxury(lux, patch);
        syncCategoryDropdowns();
        renderWorkspace(null, true);
        return;
      }
      if (patch.theme?.startsWith('otl:') || patch.mode === 'luxury') {
        lux = createInitialLuxuryState(patch.theme || 'otl:ruby-hour');
        mergeAiPatchIntoLuxury(lux, patch);
        activeCategory = 'luxury';
        syncCategoryDropdowns();
        renderWorkspace(null, true);
        return;
      }
      const nextThemeObj = patch.theme ? getTheme(patch.theme) : null;
      if (isBaroqueMode() || (nextThemeObj && nextThemeObj.fromInviteMaker)) {
        activeCategory = 'studio';
        activeStudioMaker = 'baroque';
        const occ = patch.type === 'home' ? 'griha' : (patch.type || bq?.eventType || 'wedding');
        bq = bq ? normalizeBaroqueState({ ...bq, themeSlug: patch.theme || bq.themeSlug, eventType: occ }) : createBaroqueState(patch.theme || 'rose-garden', occ);
        if (patch.groom) bq.groomName = patch.groom;
        if (patch.bride) bq.brideName = patch.bride;
        if (patch.child) bq.childName = patch.child;
        if (patch.family) bq.familyName = patch.family;
        if (patch.date) bq.mainDate = patch.date;
        if (patch.time) bq.mainTime = patch.time;
        if (patch.venue?.name) bq.venueName = patch.venue.name;
        if (patch.venue?.addr) bq.venueAddress = patch.venue.addr;
        if (patch.venue?.city) bq.cityWord = String(patch.venue.city).toUpperCase();
        if (patch.letterBody) bq.welcomeMsg = patch.letterBody.slice(0, 160);
        if (patch.letterSignoff) bq.signOff = patch.letterSignoff;
        if (Array.isArray(patch.events) && patch.events.length) {
          bq.functions = patch.events.map((ev) => ({
            id: ev.key || ev.id || 'haldi',
            emo: ev.emo || '✨',
            name: ev.name || 'Ceremony',
            date: ev.date || bq.mainDate,
            time: ev.time || '',
            venue: ev.venue || bq.venueName,
            dressCode: ev.dress ? { label: ev.dress, color: ev.c1 || '#b8893d' } : null,
          }));
        }
        syncCategoryDropdowns();
        renderWorkspace('couple', true);
        return;
      }
      if (isSponsaliaMode() || isSponsaliaSlug(patch.theme) || patch.mode === 'sponsalia') {
        activeCategory = 'studio';
        activeStudioMaker = 'minimalism';
        const targetSlug = isSponsaliaSlug(patch.theme) ? patch.theme : (sp?.themeSlug || 'sponsalia:sponsalia-n1');
        if (!sp || (isSponsaliaSlug(patch.theme) && sp.themeSlug !== targetSlug)) {
          sp = createInitialSponsaliaState(targetSlug);
        }
        state.theme = sp.themeSlug;
        mergeAiPatchIntoSponsalia(sp, patch);
        syncCategoryDropdowns();
        renderWorkspace(spSection, true);
        return;
      }
      Object.assign(state, patch);
      if (patch.venue) state.venue = { ...state.venue, ...patch.venue };
      syncCategoryDropdowns();
      renderWorkspace('hero', true);
    },
    { isLuxury: isLuxMode(), lux }
  );
};

resetBtn.onclick = () => {
  if (!window.confirm('Reset this project back to defaults?')) return;
  const pid = state.projectId;
  if (isLuxMode()) {
    lux = createInitialLuxuryState(lux.themeSlug);
    selectedLuxScene = buildLuxuryScenes(lux).scenes[0]?.key || 'names';
    clearDraft();
    renderWorkspace(null, true);
    return;
  }
  if (isBaroqueMode()) {
    bq = createBaroqueState(bq.themeSlug, bq.eventType);
    clearDraft();
    renderWorkspace('opening', true);
    return;
  }
  if (isSponsaliaMode()) {
    sp = createInitialSponsaliaState(sp.themeSlug);
    clearDraft();
    renderWorkspace('hero', true);
    return;
  }
  state = createDefaultState(state.theme, state.type);
  state.projectId = pid;
  clearDraft();
  renderWorkspace('opening', true);
};

downloadBtn.onclick = () => {
  if (isPlayMode) togglePlayPreview(true);
  if (isBaroqueMode()) {
    openBaroqueDownloadFlow(
      bq,
      async (assetMap) => buildBaroqueHtmlAsync(bq, { mode: 'play', isExport: true, assetMap }),
      (secKey, selector) => {
        bqSection = secKey;
        rightTab = 'widget';
        document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
        renderLeftPane();
        renderRightPane().then(() => {
          studioShell.setAttribute('data-mobile-pane', 'right');
          if (selector) {
            const el = document.querySelector(selector);
            if (el) { el.focus(); el.classList.add('error-flash'); setTimeout(() => el.classList.remove('error-flash'), 1600); }
          }
        });
      }
    );
    return;
  }
  if (isSponsaliaMode()) {
    openDownloadFlow({
      state,
      sponsalia: sp,
      isSponsalia: true,
      resolvedUrls,
      compileExportHtml: async (target) => {
        if (target === 'zip') {
          return compileSponsaliaHtml(sp, { mode: 'play', relativeAssets: true, inviteId: `sp-${sp.templateId}` });
        }
        return compileSponsaliaHtml(sp, { mode: 'play', originUrl: '', relativeAssets: false, inviteId: `sp-${sp.templateId}` });
      },
      onJumpToWidget: (secKey) => {
        spSection = secKey;
        rightTab = 'widget';
        document.querySelectorAll('[data-right-tab]').forEach((t) => t.classList.toggle('active', t.dataset.rightTab === 'widget'));
        renderLeftPane();
        renderRightPane().then(() => {
          studioShell.setAttribute('data-mobile-pane', 'right');
        });
      },
    });
    return;
  }
  openDownloadFlow({
    state,
    lux,
    isLuxury: isLuxMode(),
    resolvedUrls,
    compileExportHtml: async (mode, assetMap) => {
      if (isLuxMode()) {
        const [baseHtml, bridgeScriptText] = await Promise.all([
          ensureLuxSiteHtml(lux.templateId),
          ensureBridgeScript(),
        ]);
        const playLux = { ...lux, intro: { ...lux.intro, skipOpeningInLive: false } };
        return compileLuxuryDocument(baseHtml, playLux, {
          editMode: false,
          originUrl: '',
          bridgeScriptText: '',
        });
      }
      return compileInvitationHtml({ state, mode, resolvedUrls, assetMap });
    },
    onJumpToWidget: (wKey, selector) => {
      selectWidget(wKey, true);
      studioShell.setAttribute('data-mobile-pane', 'right');
      if (selector) setTimeout(() => { document.querySelector(selector)?.focus(); }, 60);
    },
  });
};

aiBarForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const instruction = aiEditInp.value.trim();
  if (!instruction) return;
  const btn = document.getElementById('aiEditBtn');
  btn.disabled = true; btn.textContent = 'Applying...';
  try {
    const res = await fetch('/api/ai/edit-widget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instruction,
        widgetKey: isLuxMode() ? `lux:${selectedLuxScene}` : isBaroqueMode() ? `baroque:${bqSection}` : isSponsaliaMode() ? `sp:${spSection}` : selectedWidget,
        mode: isLuxMode() ? 'luxury' : isBaroqueMode() ? 'baroque' : isSponsaliaMode() ? 'sponsalia' : 'studio',
        state: isLuxMode() ? lux : isBaroqueMode() ? bq : isSponsaliaMode() ? sp : state,
        aiConfig: loadAiSettings(),
      }),
    });
    const data = await res.json();
    if (data.patch) {
      if (isLuxMode()) {
        mergeAiPatchIntoLuxury(lux, data.patch);
        aiEditInp.value = '';
        renderWorkspace(null, true);
      } else if (isBaroqueMode()) {
        Object.assign(bq, data.patch);
        syncCategoryDropdowns();
        aiEditInp.value = '';
        renderWorkspace(bqSection, true);
      } else if (isSponsaliaMode()) {
        mergeAiPatchIntoSponsalia(sp, data.patch);
        syncCategoryDropdowns();
        aiEditInp.value = '';
        renderWorkspace(spSection, true);
      } else {
        Object.assign(state, data.patch);
        syncCategoryDropdowns();
        aiEditInp.value = '';
        renderWorkspace(selectedWidget, true);
      }
    }
  } finally {
    btn.disabled = false; btn.innerHTML = `${icon('sparkles', 13)}<span>Apply</span><span class="btn-circle-ico">${icon('arrowUpRight', 11)}</span>`;
  }
});

window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'selectWidget' && e.data.widgetKey) {
    selectWidget(e.data.widgetKey, false);
  }
});

(async function recoverPending() {
  const pend = loadPendingOrder();
  if (!pend || !pend.order_id || Date.now() - (pend.t || 0) > 15 * 60 * 1000) { savePendingOrder(null); return; }
  try {
    const data = await (await fetch('/api/invite/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: pend.order_id }) })).json();
    if (data.paid) { savePaidReceipt({ order_id: data.order_id, payment_id: data.payment_id, signature: data.signature, key: pend.key }); savePendingOrder(null); }
  } catch {}
})();

function hydrateStudioChrome() {
  initUiMode();
  renderUiModeSwitcher(document.getElementById('editorThemeSwitcher'));

  const slots = [
    ['hubBackBtn', `${icon('arrowLeft', 13)}<span>Hub</span>`],
    ['vpPhoneBtn', `${icon('phone', 13)}<span>Phone</span>`],
    ['vpDesktopBtn', `${icon('monitor', 13)}<span>Desktop</span>`],
    ['aiPromptQuickBtn', `${icon('sparkles', 13)}<span>AI Prompt</span>`],
    ['rsvpInboxBtn', `${icon('inbox', 13)}<span>RSVPs</span>`],
    ['aiSettingsBtn', icon('bot', 15)],
    ['resetBtn', icon('refresh', 14)],
    ['downloadBtn', `<span>Export / Publish</span><span class="btn-circle-ico">${icon('download', 11)}</span>`],
    ['lTabWidgets', `${icon('layers', 13)}<span>Widgets</span>`],
    ['lTabGuide', `${icon('book', 13)}<span>8-Step Guide</span>`],
    ['playToggle', `${icon('play', 12)}<span>Play preview</span>`],
    ['zoomOutBtn', icon('zoomOut', 13)],
    ['zoomInBtn', icon('zoomIn', 13)],
    ['aiEditBtn', `${icon('sparkles', 13)}<span>Apply</span><span class="btn-circle-ico">${icon('arrowUpRight', 11)}</span>`],
    ['rTabWidget', `${icon('sliders', 13)}<span>Widget</span>`],
    ['rTabStyle', `${icon('palette', 13)}<span>Design</span>`],
    ['rTabPublish', `${icon('rocket', 13)}<span>Publish</span>`],
    ['mTabLeft', `${icon('layers', 13)}<span>Widgets</span>`],
    ['mTabCenter', `${icon('eye', 13)}<span>Stage &amp; AI</span>`],
    ['mTabRight', `${icon('sliders', 13)}<span>Inspector</span>`],
  ];
  for (const [id, html] of slots) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
}

// Boot
hydrateStudioChrome();
await initState();
populateCategoryDropdowns();
syncZoomControls();
await renderWorkspace(isLuxMode() ? null : isSponsaliaMode() ? spSection : 'opening', true);
