/**
 * Sponsalia Minimalism Maker State, Scrollytelling Left Panel & Contextual Right Inspector.
 * Manages all 34 Sponsalia templates inside the Minimalism category of Invite Studio.
 */
import {
  SPONSALIA_TEMPLATES,
  SPONSALIA_SEALS,
  SPONSALIA_SONGS,
  SPONSALIA_SHARED_PALETTES,
  SPONSALIA_TEMPLATE_PALETTES,
  SPONSALIA_FONT_SETS,
  getSponsaliaTemplate,
} from './sponsaliaCatalog.js';
import { THEMES } from './themes.js';
import { icon } from './icons.js';
import { validateSponsaliaState } from './sponsaliaStateUtil.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const SPONSALIA_SECTIONS = [
  { key: 'opening', title: 'Envelope & Seal Intro', sub: 'Video reveal, ribbon or wax seal', icon: 'sparkles', fixed: true },
  { key: 'hero', title: 'Hero & Couple', sub: 'Names, monogram, date & photo', icon: 'heart', fixed: true },
  { key: 'countdown', title: 'Live Countdown', sub: 'Days, hours, minutes & seconds', icon: 'clock', optional: true },
  { key: 'storia', title: 'Our Story', sub: 'Couple portrait & editorial quote', icon: 'feather', optional: true },
  { key: 'program', title: 'Day Programme', sub: 'Illustrated timeline & schedule', icon: 'list', optional: true },
  { key: 'dresscode', title: 'Dress Code & Swatches', sub: 'Attire guide & 4 colour tones', icon: 'palette', optional: true },
  { key: 'inspo', title: 'Moodboard / Inspo', sub: 'Editorial look & inspiration frame', icon: 'image', optional: true },
  { key: 'travel', title: 'Ceremony & Travel', sub: 'Venues, Google Maps & directions', icon: 'mapPin', optional: true },
  { key: 'gift', title: 'Wedding Gift & IBAN', sub: 'Show/hide IBAN & copy button', icon: 'gift', optional: true },
  { key: 'rsvp', title: 'Party RSVP', sub: 'Per-guest attendance & dietary', icon: 'check', optional: true },
  { key: 'faq', title: 'Q & A Accordion', sub: 'Expandable guest information', icon: 'helpCircle', optional: true },
  { key: 'footer', title: 'Footer & Contact', sub: 'Closing line, names & contact', icon: 'type', fixed: true },
  { key: 'music', title: 'Soundtrack & Palette', sub: '22 curated MP3s, finish & fonts', icon: 'music', fixed: true },
];

export const SPONSALIA_AI_CHIPS = {
  opening: ['Use Burgundy Paper & Bow', 'Switch to Gold Wax Seal'],
  hero: ['Update monogram & romantic subtitle', 'Use Formal Editorial date style'],
  countdown: ['Make countdown heading poetic'],
  storia: ['Write warm Italian-inspired couple story'],
  program: ['Add Welcome Aperitivo at 17:30'],
  dresscode: ['Suggest Sage, Champagne & Ivory swatches'],
  travel: ['Add private shuttle & valet notes'],
  gift: ['Make honeymoon contribution note graceful'],
  rsvp: ['Set deadline note & add guest spot'],
  faq: ['Add dress code & kids attendance Q&A'],
};

const FINISH_LABELS = {
  ricamata: 'Ricamata Lace',
  'a-rilievo': 'A Rilievo Embossed',
  acquerello: 'Watercolour Wash',
  pittura: 'Oil Painting',
};

function deepClone(v) {
  return JSON.parse(JSON.stringify(v));
}

export function createInitialSponsaliaState(slugOrId = 'sponsalia:sponsalia-n1') {
  const tpl = getSponsaliaTemplate(slugOrId);
  const demo = deepClone(tpl.demo || {});
  const order = Array.isArray(demo.layout) && demo.layout.length
    ? demo.layout
    : ['countdown', 'storia', 'program', 'dresscode', 'inspo', 'travel', 'gift', 'rsvp', 'faq'];

  const enabledSections = {};
  SPONSALIA_SECTIONS.forEach((s) => { enabledSections[s.key] = true; });
  if (!demo.inspo?.image) enabledSections.inspo = false;

  return {
    maker: 'sponsalia',
    themeSlug: tpl.slug,
    templateId: tpl.id,
    meta: demo.meta || { monogram: 'E & J', title: tpl.name },
    couple: demo.couple || { nameA: 'Emily', nameB: 'James', pairing: '', weddingDate: '2027-06-19', weddingTime: '16:30' },
    hero: demo.hero || { eyebrow: 'Together with their families', kicker: '', place: 'Oxfordshire · England', dateLong: 'Saturday, June 19, 2027', image: tpl.defaultHeroImage || '' },
    countdown: demo.countdown || { eyebrow: 'The countdown', title: 'Until we say I do', sotto: 'Oxfordshire · June 19, 2027' },
    storia: demo.storia || { image: '/assets/sponsalia/images/demo/nord/storia.webp', text: 'We met by chance one rainy evening and have not stopped talking since.' },
    inspo: demo.inspo || { image: '' },
    program: demo.program || { title: 'The Programme', kicker: 'Saturday, June 19', displayMode: '', steps: [] },
    dresscode: demo.dresscode || { eyebrow: 'Dress code', title: 'Formal elegance', note: 'Evening attire encouraged.', palette: ['#2b1a20', '#8f5d46', '#d9c5bb', '#f7f1e6'] },
    travel: demo.travel || { title: 'Venue & Getting There', venues: [], notes: [] },
    gift: demo.gift || { eyebrow: 'Wedding gift', title: 'With Love & Gratitude', text: 'Your presence is the greatest gift.', holder: 'Emily & James', iban: 'GB29 NWBK 6016 1331 9268 19', method: 'Bank Transfer · IBAN' },
    rsvp: demo.rsvp || { title: 'RSVP', subtitle: 'Kindly confirm by May 1, 2027.', guests: ['Emily Carter', 'James Bennett'] },
    faq: demo.faq || { title: 'Frequently Asked Questions', items: [] },
    footer: demo.footer || { line: 'We cannot wait to celebrate with you.', names: 'Emily & James', date: '19 · 06 · 2027', contact: 'hello@sponsalia-demo.example' },
    seal: demo.seal || tpl.defaultSeal || 'red',
    song: demo.song || 'canon-in-d',
    customAudioUrl: '',
    variante: demo.variante || tpl.defaultFinish || 'ricamata',
    palette: demo.palette || 'originale',
    paletteCustom: { accent: '#8f1426', deep: '#2b1a20', bg: '#fbf7f2', ink: '#241819' },
    fascia: demo.fascia || 'scura',
    colourway: demo.colourway || 'blu',
    fonts: demo.fonts || 'originale',
    sectionOrder: order,
    enabledSections,
    guideDone: [],
    promptText: '',
  };
}

export function normalizeSponsaliaState(raw) {
  if (!raw || typeof raw !== 'object') return createInitialSponsaliaState();
  const base = createInitialSponsaliaState(raw.themeSlug || raw.templateId || 'sponsalia:sponsalia-n1');
  const merged = {
    ...base,
    ...raw,
    meta: { ...base.meta, ...(raw.meta || {}) },
    couple: { ...base.couple, ...(raw.couple || {}) },
    hero: { ...base.hero, ...(raw.hero || {}) },
    countdown: { ...base.countdown, ...(raw.countdown || {}) },
    storia: { ...base.storia, ...(raw.storia || {}) },
    inspo: { ...base.inspo, ...(raw.inspo || {}) },
    program: { ...base.program, ...(raw.program || {}) },
    dresscode: { ...base.dresscode, ...(raw.dresscode || {}) },
    travel: { ...base.travel, ...(raw.travel || {}) },
    gift: { ...base.gift, ...(raw.gift || {}) },
    rsvp: { ...base.rsvp, ...(raw.rsvp || {}) },
    faq: { ...base.faq, ...(raw.faq || {}) },
    footer: { ...base.footer, ...(raw.footer || {}) },
    paletteCustom: { ...base.paletteCustom, ...(raw.paletteCustom || {}) },
    enabledSections: { ...base.enabledSections, ...(raw.enabledSections || {}) },
  };
  if (!Array.isArray(merged.sectionOrder) || !merged.sectionOrder.length) merged.sectionOrder = base.sectionOrder;
  return merged;
}

export function computeSponsaliaIdentity(sp) {
  const n1 = String(sp?.couple?.nameA || 'Emily').trim();
  const n2 = String(sp?.couple?.nameB || 'James').trim();
  const label = n2 ? `${n1} & ${n2}` : n1;
  return {
    name1: n1,
    name2: n2,
    date: sp?.couple?.weddingDate || '2027-06-19',
    title: `${label} · ${getSponsaliaTemplate(sp?.themeSlug).name}`,
  };
}

export { validateSponsaliaState };

export function mergeAiPatchIntoSponsalia(sp, patch = {}) {
  if (!patch || typeof patch !== 'object') return sp;
  if (patch.couple) Object.assign(sp.couple, patch.couple);
  if (patch.groom && !patch.couple?.nameA) sp.couple.nameA = patch.groom;
  if (patch.bride && !patch.couple?.nameB) sp.couple.nameB = patch.bride;
  if (patch.date) sp.couple.weddingDate = patch.date;
  if (sp.couple.nameA && sp.couple.nameB) {
    sp.meta.monogram = `${sp.couple.nameA[0]} & ${sp.couple.nameB[0]}`;
    sp.footer.names = `${sp.couple.nameA} & ${sp.couple.nameB}`;
  }
  if (patch.hero) Object.assign(sp.hero, patch.hero);
  if (patch.venue?.name && sp.travel?.venues?.[0]) {
    sp.travel.venues[0].name = patch.venue.name;
    if (patch.venue.addr) sp.travel.venues[0].address = patch.venue.addr;
  }
  if (patch.venue?.city) sp.hero.place = patch.venue.city;
  if (patch.countdown) Object.assign(sp.countdown, patch.countdown);
  if (patch.storia) Object.assign(sp.storia, patch.storia);
  if (patch.program) {
    if (patch.program.title) sp.program.title = patch.program.title;
    if (Array.isArray(patch.program.steps)) sp.program.steps = patch.program.steps;
  }
  if (patch.dresscode) Object.assign(sp.dresscode, patch.dresscode);
  if (patch.gift) Object.assign(sp.gift, patch.gift);
  if (patch.rsvp) Object.assign(sp.rsvp, patch.rsvp);
  if (patch.faq) Object.assign(sp.faq, patch.faq);
  if (patch.seal) sp.seal = patch.seal;
  if (patch.palette) sp.palette = patch.palette;
  if (patch.variante) sp.variante = patch.variante;
  if (patch.song) sp.song = patch.song;
  if (patch.promptText) sp.promptText = patch.promptText;
  return sp;
}

export function renderSponsaliaLeftPanel({
  root,
  sp,
  selectedSection = 'hero',
  onSelectSection,
  onMoveSection,
  onToggleSection,
  onSwitchMaker,
  onOpenQuickPrompt,
}) {
  const tpl = getSponsaliaTemplate(sp.themeSlug);
  const optionalOrder = sp.sectionOrder || [];

  const renderCard = (sec, idxNum, isMovable = false) => {
    const isOn = sp.enabledSections?.[sec.key] !== false;
    const isSel = selectedSection === sec.key;
    const posIdx = optionalOrder.indexOf(sec.key);
    return `
      <div class="w-row ${isSel ? 'active' : ''} ${!isOn ? 'disabled' : ''}" data-sp-sec="${esc(sec.key)}">
        <div class="w-row-l">
          <div class="w-idx">${String(idxNum).padStart(2, '0')}</div>
          <div style="min-width:0;">
            <div class="w-name">${icon(sec.icon || 'sparkles', 13)}<span>${esc(sec.title)}</span></div>
            <div class="w-sub">${esc(sec.sub)}</div>
          </div>
        </div>
        ${isMovable ? `
          <div class="w-acts">
            <button type="button" class="icon-btn" title="Move up" data-sp-move="${esc(sec.key)}:-1" ${posIdx <= 0 ? 'disabled' : ''}>${icon('arrowUp', 12)}</button>
            <button type="button" class="icon-btn" title="Move down" data-sp-move="${esc(sec.key)}:1" ${posIdx === optionalOrder.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 12)}</button>
            <button type="button" class="icon-btn" title="${isOn ? 'Hide section' : 'Show section'}" data-sp-toggle="${esc(sec.key)}">${icon(isOn ? 'eye' : 'eyeOff', 12)}</button>
          </div>
        ` : `<div class="w-acts"><span style="font-size:10px;font-weight:700;color:var(--muted);padding-right:4px;">Core</span></div>`}
      </div>
    `;
  };

  let seq = 1;
  const fixedTop = [SPONSALIA_SECTIONS[0], SPONSALIA_SECTIONS[1]].map((s) => renderCard(s, seq++, false)).join('');
  const dynMid = optionalOrder
    .map((k) => SPONSALIA_SECTIONS.find((s) => s.key === k))
    .filter(Boolean)
    .map((s) => renderCard(s, seq++, true))
    .join('');
  const fixedBottom = [SPONSALIA_SECTIONS[11], SPONSALIA_SECTIONS[12]].map((s) => renderCard(s, seq++, false)).join('');

  root.innerHTML = `
    <div class="insp-card" style="padding:12px;">
      <div class="card-kicker" style="display:flex;justify-content:space-between;align-items:center;">
        <span>ACTIVE WIDGET MAKER</span>
        <span style="font-size:10.5px;color:var(--acc);font-weight:700;">${esc(tpl.name)}</span>
      </div>
      <div class="bq-maker-cards">
        <button type="button" class="bq-mcard active" data-sb-maker="minimalism">
          <strong>Minimalism <span class="badge-new">Active</span></strong>
          <small>Sponsalia 34 &amp; Editorial</small>
        </button>
        <button type="button" class="bq-mcard" data-sb-maker="baroque">
          <strong>Baroque</strong>
          <small>50 Studio 3D &amp; crop</small>
        </button>
        <button type="button" class="bq-mcard" data-sb-maker="luxury">
          <strong>Luxury</strong>
          <small>31 Bespoke 8-Step sites</small>
        </button>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 2px 4px;">
      <h3 style="margin:0;font-size:14px;font-weight:800;">Invitation Flow (13)</h3>
      <button type="button" class="btn-soft btn-sm" id="spQuickAiBtn">${icon('sparkles', 12)} AI Fill</button>
    </div>
    <p style="margin:0 2px 10px;font-size:12px;color:var(--muted);">Click any section to live-edit on the canvas.</p>
    <div class="widget-list">
      ${fixedTop}
      ${dynMid}
      ${fixedBottom}
    </div>
  `;

  root.querySelectorAll('[data-sb-maker]').forEach((btn) => {
    btn.onclick = () => onSwitchMaker(btn.dataset.sbMaker);
  });
  const aiBtn = document.getElementById('spQuickAiBtn');
  if (aiBtn && onOpenQuickPrompt) aiBtn.onclick = onOpenQuickPrompt;

  root.querySelectorAll('[data-sp-sec]').forEach((el) => {
    el.onclick = (e) => {
      if (e.target.closest('[data-sp-move],[data-sp-toggle]')) return;
      onSelectSection(el.dataset.spSec, true);
    };
  });
  root.querySelectorAll('[data-sp-move]').forEach((btn) => {
    btn.onclick = () => {
      const [key, deltaStr] = btn.dataset.spMove.split(':');
      onMoveSection(key, Number(deltaStr));
    };
  });
  root.querySelectorAll('[data-sp-toggle]').forEach((btn) => {
    btn.onclick = () => onToggleSection(btn.dataset.spToggle);
  });
}

function getNested(obj, path) {
  return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : ''), obj);
}

function setNested(obj, path, val) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]]) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = val;
}

export function renderSponsaliaRightInspector({
  root,
  sp,
  activeSection = 'hero',
  rightTab = 'widget',
  sealFilter = 'tutte',
  songFilter = 'all',
  onChangeSealFilter,
  onChangeSongFilter,
  onLiveChange,
  onRerender,
  onSwitchTheme,
  onJumpToSection,
  onOpenRsvpInbox,
  onOpenDownload,
  readFileAsDataUrl,
}) {
  const tpl = getSponsaliaTemplate(sp.themeSlug);
  const sealObj = SPONSALIA_SEALS.find((s) => s.id === sp.seal) || SPONSALIA_SEALS[0];

  if (rightTab === 'publish') {
    const missing = validateSponsaliaState(sp);
    const id = computeSponsaliaIdentity(sp);
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('rocket', 14)}</span> Pre-Publish Readiness</h3>
        <p class="insp-sub">${esc(id.title)}</p>
        ${missing.length === 0
          ? `<div class="status-banner ok" style="margin-top:0;">${icon('check', 13)} <span>All required Minimalism invitation details are filled and verified.</span></div>`
          : `<div class="miss-list">${missing.map((m) => `<button type="button" class="miss-item" data-sp-jump="${esc(m.sec)}"><span>${esc(m.label)}</span><span>Fix →</span></button>`).join('')}</div>`
        }
      </div>
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('download', 14)}</span> Guest Replies &amp; Export</h3>
        <div style="display:grid;gap:8px;">
          <button type="button" class="btn-outline" id="spRsvpInboxBtn">${icon('inbox', 14)} Open SQLite RSVP Inbox</button>
          <button type="button" class="btn-primary" id="spExportBtn"><span>Export ZIP &amp; Publish Live</span><span class="btn-circle-ico">${icon('arrowUpRight', 12)}</span></button>
        </div>
        <div class="hint-box">Includes localized CSS, webfonts, seal intro MP4, audio track, and instant <code>/p/&lt;slug&gt;</code> live link.</div>
      </div>
    `;
    root.querySelectorAll('[data-sp-jump]').forEach((b) => { b.onclick = () => onJumpToSection(b.dataset.spJump); });
    const rsvpBtn = document.getElementById('spRsvpInboxBtn');
    if (rsvpBtn) rsvpBtn.onclick = onOpenRsvpInbox;
    const expBtn = document.getElementById('spExportBtn');
    if (expBtn) expBtn.onclick = onOpenDownload;
    return;
  }

  if (rightTab === 'style') {
    const editorial3d = THEMES.filter((t) => !t.fromInviteMaker && !t.isSponsalia);
    const finishes = tpl.finishes && tpl.finishes.length ? tpl.finishes : ['ricamata', 'a-rilievo', 'acquerello', 'pittura'];
    const paletteIds = tpl.palettePresets || ['originale'];
    const customPalettes = SPONSALIA_TEMPLATE_PALETTES[tpl.id] || {};
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('grid', 14)}</span> Minimalism Sponsalia (${SPONSALIA_TEMPLATES.length})</h3>
        <p class="insp-sub">All 34 Sponsalia Minimalism templates synced with localized assets.</p>
        <div class="theme-grid" style="max-height:310px;overflow-y:auto;padding-right:4px;">
          ${SPONSALIA_TEMPLATES.map((t) => `
            <button type="button" class="theme-tile ${t.slug === sp.themeSlug ? 'active' : ''}" data-pick-sp-theme="${esc(t.slug)}" title="${esc(t.name)}">
              ${t.thumb ? `<img src="${esc(t.thumb)}" alt="${esc(t.name)}" style="width:100%;height:78px;object-fit:cover;border-radius:8px;margin-bottom:5px;" loading="lazy" />` : `<div class="theme-swatch" style="background:${esc(t.baseVars['--c-wine-900'] || '#2b1a20')}"></div>`}
              <div class="theme-name">${esc(t.name)}</div>
              <div class="theme-sub">${esc(t.style)}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('sparkles', 14)}</span> Minimalism Editorial 3D (${editorial3d.length})</h3>
        <div class="theme-grid">
          ${editorial3d.map((t) => `
            <button type="button" class="theme-tile" data-pick-min-theme="${esc(t.slug)}">
              <div class="theme-swatch" style="background:linear-gradient(135deg,${esc(t.bg)},${esc(t.accent)})"></div>
              <div class="theme-name">${esc(t.name)}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('palette', 14)}</span> Colour Palette &amp; Finish</h3>
        <div class="field">
          <label>Curated Palettes</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${paletteIds.map((pid) => {
              const pObj = customPalettes[pid] || SPONSALIA_SHARED_PALETTES[pid];
              const accent = pObj?.swatch?.accent || pObj?.vars?.['--c-gold-500'] || tpl.baseVars['--c-wine-900'] || '#6e1628';
              const bg = pObj?.swatch?.bg || pObj?.vars?.['--c-ivory-50'] || tpl.baseVars['--c-ivory-50'] || '#fbf7f2';
              return `
                <button type="button" class="cat-pill ${sp.palette === pid ? 'active' : ''}" data-sp-palette="${esc(pid)}" style="display:inline-flex;align-items:center;gap:5px;">
                  <span style="width:10px;height:10px;border-radius:50%;background:${esc(accent)};border:1px solid rgba(0,0,0,0.2)"></span>
                  <span>${esc(pid === 'originale' ? 'Original' : (pObj?.label || pid))}</span>
                </button>
              `;
            }).join('')}
            <button type="button" class="cat-pill ${sp.palette === 'custom' ? 'active' : ''}" data-sp-palette="custom">Custom</button>
          </div>
          ${sp.palette === 'custom' ? `
            <div class="grid2" style="margin-top:10px;">
              <div class="field"><label>Accent</label><input type="color" class="inp" data-sp-bind="paletteCustom.accent" value="${esc(sp.paletteCustom?.accent || '#8f1426')}" /></div>
              <div class="field"><label>Deep Band</label><input type="color" class="inp" data-sp-bind="paletteCustom.deep" value="${esc(sp.paletteCustom?.deep || '#2b1a20')}" /></div>
              <div class="field"><label>Paper Bg</label><input type="color" class="inp" data-sp-bind="paletteCustom.bg" value="${esc(sp.paletteCustom?.bg || '#fbf7f2')}" /></div>
              <div class="field"><label>Text Ink</label><input type="color" class="inp" data-sp-bind="paletteCustom.ink" value="${esc(sp.paletteCustom?.ink || '#241819')}" /></div>
            </div>
          ` : ''}
        </div>

        <div class="field">
          <label>Paper Texture / Finish</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${finishes.map((fn) => `
              <button type="button" class="seg-btn ${sp.variante === fn ? 'active' : ''}" data-sp-finish="${esc(fn)}">${esc(FINISH_LABELS[fn] || fn)}</button>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <label>Typography Pairing</label>
          <select class="sel" data-sp-bind="fonts">
            ${Object.values(SPONSALIA_FONT_SETS).map((fs) => `<option value="${esc(fs.id)}" ${sp.fonts === fs.id ? 'selected' : ''}>${esc(fs.label || fs.id)}</option>`).join('')}
          </select>
        </div>

        ${tpl.id === 'toile-bleu' ? `
          <div class="field">
            <label>Toile de Jouy Colourway</label>
            <div class="seg">
              ${['blu', 'verde-scuro', 'rosa', 'grafite'].map((cw) => `
                <button type="button" class="seg-btn ${sp.colourway === cw ? 'active' : ''}" data-sp-cw="${cw}">${cw}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    root.querySelectorAll('[data-pick-sp-theme]').forEach((b) => { b.onclick = () => onSwitchTheme(b.dataset.pickSpTheme); });
    root.querySelectorAll('[data-pick-min-theme]').forEach((b) => { b.onclick = () => onSwitchTheme(b.dataset.pickMinTheme); });
    return;
  }

  // Contextual Widget / Section Inspector
  if (activeSection === 'opening') {
    const groups = [
      { id: 'tutte', label: 'All' },
      { id: 'fiocco', label: 'With a bow' },
      { id: 'ceralacca', label: 'Wax seal' },
      { id: 'carta', label: 'Paper' },
      { id: 'scena', label: 'Scene' },
      { id: 'none', label: 'None' },
    ];
    const filteredSeals = SPONSALIA_SEALS.filter((s) => sealFilter === 'tutte' || s.group === sealFilter);
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('sparkles', 14)}</span> Envelope, Ribbon &amp; Seal Intro</h3>
        <p class="insp-sub">Selected: ${esc(sealObj?.label || sp.seal)} ${sealObj?.video ? '· Video ready (click Play preview)' : ''}</p>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
          ${groups.map((g) => `<button type="button" class="cat-pill ${sealFilter === g.id ? 'active' : ''}" data-sp-seal-grp="${g.id}">${esc(g.label)}</button>`).join('')}
        </div>
        <div class="theme-grid" style="max-height:360px;overflow-y:auto;">
          ${filteredSeals.map((s) => `
            <button type="button" class="theme-tile ${sp.seal === s.id ? 'active' : ''}" data-sp-pick-seal="${esc(s.id)}">
              ${s.thumb
                ? `<img src="${esc(s.thumb)}" alt="${esc(s.label)}" style="width:100%;height:68px;object-fit:cover;border-radius:6px;margin-bottom:4px;" loading="lazy" />`
                : `<div class="theme-swatch" style="height:68px;display:grid;place-items:center;font-size:11px;color:var(--muted);">No Video</div>`}
              <div class="theme-name" style="font-size:10.5px;">${esc(s.label)}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    root.querySelectorAll('[data-sp-seal-grp]').forEach((b) => { b.onclick = () => onChangeSealFilter(b.dataset.spSealGrp); });
    root.querySelectorAll('[data-sp-pick-seal]').forEach((b) => {
      b.onclick = () => {
        sp.seal = b.dataset.spPickSeal;
        onRerender();
      };
    });
    return;
  }

  if (activeSection === 'hero') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('heart', 14)}</span> Hero Banner &amp; Couple</h3>
        <div class="grid2">
          <div class="field"><label>Partner 1</label><input class="inp" data-sp-bind="couple.nameA" value="${esc(sp.couple.nameA)}" /></div>
          <div class="field"><label>Partner 2</label><input class="inp" data-sp-bind="couple.nameB" value="${esc(sp.couple.nameB)}" /></div>
        </div>
        <div class="grid2">
          <div class="field"><label>Monogram</label><input class="inp" data-sp-bind="meta.monogram" value="${esc(sp.meta.monogram)}" /></div>
          <div class="field"><label>Wedding Date</label><input type="date" class="inp" data-sp-bind="couple.weddingDate" value="${esc(sp.couple.weddingDate)}" /></div>
        </div>
        <div class="field"><label>Top Eyebrow</label><input class="inp" data-sp-bind="hero.eyebrow" value="${esc(sp.hero.eyebrow)}" /></div>
        <div class="field"><label>Subtitle / Kicker</label><input class="inp" data-sp-bind="hero.kicker" value="${esc(sp.hero.kicker)}" /></div>
        <div class="grid2">
          <div class="field"><label>Long Date Label</label><input class="inp" data-sp-bind="hero.dateLong" value="${esc(sp.hero.dateLong)}" /></div>
          <div class="field"><label>Place / Location</label><input class="inp" data-sp-bind="hero.place" value="${esc(sp.hero.place)}" /></div>
        </div>
        <div class="field">
          <label>Custom Hero Photo <span class="opt">optional upload</span></label>
          <input type="file" id="spHeroFile" accept="image/*" class="inp" />
        </div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'countdown') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('clock', 14)}</span> Countdown Section</h3>
        <div class="field"><label>Eyebrow</label><input class="inp" data-sp-bind="countdown.eyebrow" value="${esc(sp.countdown.eyebrow)}" /></div>
        <div class="field"><label>Headline</label><input class="inp" data-sp-bind="countdown.title" value="${esc(sp.countdown.title)}" /></div>
        <div class="field"><label>Bottom Caption</label><input class="inp" data-sp-bind="countdown.sotto" value="${esc(sp.countdown.sotto)}" /></div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'storia') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('feather', 14)}</span> Our Story</h3>
        <div class="field"><label>Story Paragraph</label><textarea class="txt" rows="4" data-sp-bind="storia.text">${esc(sp.storia.text)}</textarea></div>
        <div class="field"><label>Story Photo Upload</label><input type="file" id="spStoriaFile" accept="image/*" class="inp" /></div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'program') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('list', 14)}</span> Programme Timeline</h3>
        <div class="grid2">
          <div class="field"><label>Heading</label><input class="inp" data-sp-bind="program.title" value="${esc(sp.program.title)}" /></div>
          <div class="field"><label>Kicker</label><input class="inp" data-sp-bind="program.kicker" value="${esc(sp.program.kicker)}" /></div>
        </div>
        <div class="field">
          <label>Timeline Layout</label>
          <select class="sel" data-sp-bind="program.displayMode">
            ${[['', 'Template Default'], ['timeline', 'Classic Split Grid'], ['illustrato', 'Illustrated Doodles'], ['spina', 'Spine Timeline'], ['miniature', 'Miniatures List']].map(([v, l]) =>
              `<option value="${v}" ${(sp.program.displayMode || '') === v ? 'selected' : ''}>${l}</option>`
            ).join('')}
          </select>
        </div>
        <div style="display:grid;gap:8px;margin-top:8px;">
          ${(sp.program.steps || []).map((st, idx) => `
            <div class="fn-card">
              <div class="grid2" style="margin-bottom:6px;">
                <input class="inp" data-sp-step="time" data-idx="${idx}" value="${esc(st.time)}" placeholder="16:30" />
                <button type="button" class="btn-outline btn-sm" data-sp-rm-step="${idx}">${icon('x', 12)} Remove</button>
              </div>
              <input class="inp" style="margin-bottom:6px;font-weight:700;" data-sp-step="title" data-idx="${idx}" value="${esc(st.title)}" placeholder="Moment title" />
              <input class="inp" data-sp-step="desc" data-idx="${idx}" value="${esc(st.desc)}" placeholder="Description" />
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn-soft" id="spAddStepBtn" style="width:100%;margin-top:8px;">${icon('plus', 13)} Add Programme Moment</button>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'dresscode') {
    const sw = sp.dresscode.palette || [];
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('palette', 14)}</span> Dress Code &amp; 4 Swatches</h3>
        <div class="field"><label>Eyebrow</label><input class="inp" data-sp-bind="dresscode.eyebrow" value="${esc(sp.dresscode.eyebrow)}" /></div>
        <div class="field"><label>Title</label><input class="inp" data-sp-bind="dresscode.title" value="${esc(sp.dresscode.title)}" /></div>
        <div class="field"><label>Description Note</label><textarea class="txt" data-sp-bind="dresscode.note">${esc(sp.dresscode.note)}</textarea></div>
        <div class="field">
          <label>Colour Swatches</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${sw.map((hex, i) => `<input type="color" data-sp-dress-sw="${i}" value="${esc(hex)}" />`).join('')}
            <button type="button" class="btn-outline btn-sm" id="spAddDressSwBtn">+ Swatch</button>
          </div>
        </div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'inspo') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('image', 14)}</span> Inspiration Photo Frame</h3>
        <p class="insp-sub">Display an atmospheric wedding inspiration moodboard photo.</p>
        <div class="field"><label>Upload Inspiration Image</label><input type="file" id="spInspoFile" accept="image/*" class="inp" /></div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'travel') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('mapPin', 14)}</span> Ceremony, Reception &amp; Directions</h3>
        <div class="field"><label>Section Heading</label><input class="inp" data-sp-bind="travel.title" value="${esc(sp.travel.title)}" /></div>
        ${(sp.travel.venues || []).map((v, idx) => `
          <div class="fn-card">
            <div class="grid2" style="margin-bottom:6px;">
              <input class="inp" data-sp-venue="tag" data-idx="${idx}" value="${esc(v.tag)}" placeholder="Tag" />
              <input class="inp" data-sp-venue="time" data-idx="${idx}" value="${esc(v.time)}" placeholder="16:30" />
            </div>
            <input class="inp" style="margin-bottom:6px;font-weight:700;" data-sp-venue="name" data-idx="${idx}" value="${esc(v.name)}" placeholder="Venue name" />
            <input class="inp" style="margin-bottom:6px;" data-sp-venue="address" data-idx="${idx}" value="${esc(v.address)}" placeholder="Address" />
            <input class="inp" data-sp-venue="mapUrl" data-idx="${idx}" value="${esc(v.mapUrl)}" placeholder="Google Maps URL" />
          </div>
        `).join('')}
        ${(sp.travel.notes || []).map((nt, idx) => `
          <div class="fn-card">
            <input class="inp" style="margin-bottom:4px;font-weight:700;" data-sp-tnote="label" data-idx="${idx}" value="${esc(nt.label)}" placeholder="By car / By train / Parking" />
            <input class="inp" data-sp-tnote="value" data-idx="${idx}" value="${esc(nt.value)}" placeholder="Travel instructions" />
          </div>
        `).join('')}
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'gift') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('gift', 14)}</span> Gift Registry &amp; IBAN</h3>
        <div class="field"><label>Title</label><input class="inp" data-sp-bind="gift.title" value="${esc(sp.gift.title)}" /></div>
        <div class="field"><label>Message</label><textarea class="txt" data-sp-bind="gift.text">${esc(sp.gift.text)}</textarea></div>
        <div class="field"><label>Account Holder</label><input class="inp" data-sp-bind="gift.holder" value="${esc(sp.gift.holder)}" /></div>
        <div class="field"><label>IBAN / Account Number</label><input class="inp" data-sp-bind="gift.iban" value="${esc(sp.gift.iban)}" /></div>
        <div class="field"><label>Payment Method Label</label><input class="inp" data-sp-bind="gift.method" value="${esc(sp.gift.method)}" /></div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'rsvp') {
    const guests = sp.rsvp.guests || [];
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('check', 14)}</span> Party RSVP Configuration</h3>
        <div class="field"><label>Heading</label><input class="inp" data-sp-bind="rsvp.title" value="${esc(sp.rsvp.title)}" /></div>
        <div class="field"><label>Deadline Note</label><textarea class="txt" data-sp-bind="rsvp.subtitle">${esc(sp.rsvp.subtitle)}</textarea></div>
        <div class="field">
          <label>Default Guest Party Members</label>
          ${guests.map((g, i) => `
            <div style="display:flex;gap:6px;margin-bottom:6px;">
              <input class="inp" data-sp-rsvp-guest="${i}" value="${esc(g)}" />
              <button type="button" class="btn-outline btn-sm" data-sp-rm-guest="${i}">${icon('x', 12)}</button>
            </div>
          `).join('')}
          <button type="button" class="btn-soft btn-sm" id="spAddGuestBtn" style="width:100%;">+ Add Party Guest</button>
        </div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'faq') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('helpCircle', 14)}</span> Questions &amp; Answers</h3>
        <div class="field"><label>Section Heading</label><input class="inp" data-sp-bind="faq.title" value="${esc(sp.faq.title)}" /></div>
        ${(sp.faq.items || []).map((it, idx) => `
          <div class="fn-card">
            <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px;">
              <input class="inp" data-sp-faq="q" data-idx="${idx}" value="${esc(it.q)}" placeholder="Question" />
              <button type="button" class="btn-outline btn-sm" data-sp-rm-faq="${idx}">${icon('x', 12)}</button>
            </div>
            <textarea class="txt" data-sp-faq="a" data-idx="${idx}" placeholder="Answer">${esc(it.a)}</textarea>
          </div>
        `).join('')}
        <button type="button" class="btn-soft" id="spAddFaqBtn" style="width:100%;">${icon('plus', 13)} Add Question</button>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  if (activeSection === 'footer') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('type', 14)}</span> Footer &amp; Contact</h3>
        <div class="field"><label>Closing Line</label><input class="inp" data-sp-bind="footer.line" value="${esc(sp.footer.line)}" /></div>
        <div class="field"><label>Couple Signature</label><input class="inp" data-sp-bind="footer.names" value="${esc(sp.footer.names)}" /></div>
        <div class="field"><label>Footer Date Stamp</label><input class="inp" data-sp-bind="footer.date" value="${esc(sp.footer.date)}" /></div>
        <div class="field"><label>Contact Email / Phone</label><input class="inp" data-sp-bind="footer.contact" value="${esc(sp.footer.contact)}" /></div>
      </div>
    `;
    bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl);
    return;
  }

  // Music & Quick Style
  const songCats = [
    { id: 'all', label: 'All (22)' },
    { id: 'romantica', label: 'Romantic' },
    { id: 'elegante', label: 'Elegant' },
    { id: 'festosa', label: 'Festive' },
    { id: 'moderna', label: 'Modern' },
  ];
  const songsShown = SPONSALIA_SONGS.filter((s) => songFilter === 'all' || s.category === songFilter);
  const activeSong = SPONSALIA_SONGS.find((s) => s.id === sp.song) || SPONSALIA_SONGS[0];
  root.innerHTML = `
    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('music', 14)}</span> Sponsalia Soundtrack (${SPONSALIA_SONGS.length})</h3>
      <p class="insp-sub">Selected: ${esc(activeSong?.title || sp.song)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
        ${songCats.map((c) => `<button type="button" class="cat-pill ${songFilter === c.id ? 'active' : ''}" data-sp-song-cat="${c.id}">${esc(c.label)}</button>`).join('')}
      </div>
      <div style="display:grid;gap:6px;max-height:310px;overflow-y:auto;">
        ${songsShown.map((s) => `
          <div class="w-card ${sp.song === s.id ? 'active' : ''}" style="padding:8px 10px;cursor:pointer;" data-sp-pick-song="${esc(s.id)}">
            <div class="w-meta">
              <div class="w-title">${esc(s.title)}</div>
              <div class="w-sub">${esc(s.desc)}</div>
            </div>
            <audio controls preload="none" src="${esc(s.url)}" style="height:28px;max-width:128px;"></audio>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  root.querySelectorAll('[data-sp-song-cat]').forEach((b) => { b.onclick = () => onChangeSongFilter(b.dataset.spSongCat); });
  root.querySelectorAll('[data-sp-pick-song]').forEach((card) => {
    card.onclick = (e) => {
      if (e.target.tagName === 'AUDIO') return;
      sp.song = card.dataset.spPickSong;
      onRerender();
    };
  });
}

function bindRightInputs(root, sp, onLiveChange, onRerender, readFileAsDataUrl) {
  root.querySelectorAll('[data-sp-bind]').forEach((inp) => {
    const h = () => {
      setNested(sp, inp.dataset.spBind, inp.value);
      if (inp.dataset.spBind.startsWith('couple.name') && sp.couple.nameA && sp.couple.nameB) {
        sp.meta.monogram = `${sp.couple.nameA[0]} & ${sp.couple.nameB[0]}`;
        sp.footer.names = `${sp.couple.nameA} & ${sp.couple.nameB}`;
      }
      onLiveChange();
    };
    inp.addEventListener('input', h);
    inp.addEventListener('change', h);
  });

  root.querySelectorAll('[data-sp-palette]').forEach((b) => {
    b.onclick = () => { sp.palette = b.dataset.spPalette; onRerender(); };
  });
  root.querySelectorAll('[data-sp-finish]').forEach((b) => {
    b.onclick = () => { sp.variante = b.dataset.spFinish; onRerender(); };
  });
  root.querySelectorAll('[data-sp-cw]').forEach((b) => {
    b.onclick = () => { sp.colourway = b.dataset.spCw; onRerender(); };
  });

  root.querySelectorAll('[data-sp-step]').forEach((i) => {
    i.oninput = () => { sp.program.steps[Number(i.dataset.idx)][i.dataset.spStep] = i.value; onLiveChange(); };
  });
  root.querySelectorAll('[data-sp-rm-step]').forEach((b) => {
    b.onclick = () => { sp.program.steps.splice(Number(b.dataset.spRmStep), 1); onRerender(); };
  });
  const addStep = document.getElementById('spAddStepBtn');
  if (addStep) addStep.onclick = () => {
    sp.program.steps.push({ time: '18:00', title: 'Reception Toast', desc: 'Drinks & speeches in the garden.' });
    onRerender();
  };

  root.querySelectorAll('[data-sp-dress-sw]').forEach((c) => {
    c.oninput = () => { sp.dresscode.palette[Number(c.dataset.spDressSw)] = c.value; onLiveChange(); };
  });
  const addSw = document.getElementById('spAddDressSwBtn');
  if (addSw) addSw.onclick = () => { sp.dresscode.palette.push('#d9b47c'); onRerender(); };

  root.querySelectorAll('[data-sp-venue]').forEach((i) => {
    i.oninput = () => { sp.travel.venues[Number(i.dataset.idx)][i.dataset.spVenue] = i.value; onLiveChange(); };
  });
  root.querySelectorAll('[data-sp-tnote]').forEach((i) => {
    i.oninput = () => { sp.travel.notes[Number(i.dataset.idx)][i.dataset.spTnote] = i.value; onLiveChange(); };
  });

  root.querySelectorAll('[data-sp-rsvp-guest]').forEach((i) => {
    i.oninput = () => { sp.rsvp.guests[Number(i.dataset.spRsvpGuest)] = i.value; onLiveChange(); };
  });
  root.querySelectorAll('[data-sp-rm-guest]').forEach((b) => {
    b.onclick = () => { sp.rsvp.guests.splice(Number(b.dataset.spRmGuest), 1); onRerender(); };
  });
  const addG = document.getElementById('spAddGuestBtn');
  if (addG) addG.onclick = () => { sp.rsvp.guests.push('Honoured Guest'); onRerender(); };

  root.querySelectorAll('[data-sp-faq]').forEach((i) => {
    i.oninput = () => { sp.faq.items[Number(i.dataset.idx)][i.dataset.spFaq] = i.value; onLiveChange(); };
  });
  root.querySelectorAll('[data-sp-rm-faq]').forEach((b) => {
    b.onclick = () => { sp.faq.items.splice(Number(b.dataset.spRmFaq), 1); onRerender(); };
  });
  const addF = document.getElementById('spAddFaqBtn');
  if (addF) addF.onclick = () => {
    sp.faq.items.push({ q: 'Is there parking on site?', a: 'Complimentary valet parking is available at the main gate.' });
    onRerender();
  };

  if (readFileAsDataUrl) {
    [['spHeroFile', (d) => { sp.hero.image = d; }],
     ['spStoriaFile', (d) => { sp.storia.image = d; sp.enabledSections.storia = true; }],
     ['spInspoFile', (d) => { sp.inspo.image = d; sp.enabledSections.inspo = true; }]].forEach(([id, apply]) => {
      const inp = document.getElementById(id);
      if (inp) inp.onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        apply(await readFileAsDataUrl(f));
        onRerender();
      };
    });
  }
}
