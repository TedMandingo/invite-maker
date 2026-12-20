import { MUSIC_TRACKS, PRESET_FUNCTIONS } from './themes.js';

const tplCache = {};
const otlHtmlCache = {};
let invJsCache = '';
let otlBridgeCache = '';

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-tpl-src="${src}"]`);
    if (existing && existing.dataset.loaded === '1') {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.dataset.tplSrc = src;
    s.onload = () => {
      s.dataset.loaded = '1';
      resolve();
    };
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export async function ensureTemplateLoaded(slug) {
  window.TPLS = window.TPLS || {};
  if (!invJsCache) {
    await loadScriptOnce('./lib/invsrc.js');
    invJsCache = window.INVJS || '';
  }
  if (!tplCache[slug]) {
    if (!window.TPLS[slug]) {
      await loadScriptOnce(`./t/${slug}.js`);
    }
    tplCache[slug] = window.TPLS[slug] || '';
  }
  return { tplHtml: tplCache[slug], invJs: invJsCache };
}

function formatDateParts(dateStr, timeStr, timeLabel) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d.getTime())) return null;
  const wd = d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const dd = String(d.getDate());
  const mo = d.toLocaleDateString('en-US', { month: 'long' });
  const yr = String(d.getFullYear());

  let timeTxt = '';
  if (timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    if (!isNaN(h)) {
      const ap = h >= 12 ? 'pm' : 'am';
      const hr = h % 12 || 12;
      timeTxt = `${hr}:${String(m || 0).padStart(2, '0')} ${ap}`;
    }
  }
  const mu = [timeLabel, timeTxt].filter(Boolean).join(' · ');
  return { wd, dd, mo, yr, mu };
}

function formatEventWhen(dateStr, timeStr) {
  if (!dateStr) return 'ADD A DATE';
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d.getTime())) return dateStr;
  const wk = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dy = d.getDate();
  const mo = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  let t = '';
  if (timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    if (!isNaN(h)) {
      const ap = h >= 12 ? 'PM' : 'AM';
      const hr = h % 12 || 12;
      t = ` · ${hr}:${String(m || 0).padStart(2, '0')} ${ap}`;
    }
  }
  return `${wk} · ${dy} ${mo}${t}`;
}

function buildGoogleCalUrl(state, title) {
  if (!state.mainDate || !state.showAddToCalendar) return '';
  const dt = state.mainDate.replace(/-/g, '');
  const loc = [state.venueName, state.venueAddress].filter(Boolean).join(', ');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dt}/${dt}&location=${encodeURIComponent(loc)}&details=${encodeURIComponent(state.invitationLine || '')}`;
}

function buildStyleOverrides(state) {
  const rules = [];
  const ns = state.namesStyle || {};
  const ps = state.parentsStyle || {};
  if (ns.font) rules.push(`#n1,#n2{font-family:${ns.font}!important}`);
  if (ns.bold) rules.push('#n1,#n2{font-weight:700!important}');
  if (ns.italic) rules.push('#n1,#n2{font-style:italic!important}');
  if (ns.color) rules.push(`#n1,#n2{color:${ns.color}!important;-webkit-text-fill-color:${ns.color}!important}`);

  if (ps.font) rules.push(`#p1,#p2{font-family:${ps.font}!important}`);
  if (ps.bold) rules.push('#p1,#p2{font-weight:700!important}');
  if (ps.italic) rules.push('#p1,#p2{font-style:italic!important}');
  if (ps.color) rules.push(`#p1,#p2{color:${ps.color}!important}`);

  return rules.length ? `<style>${rules.join('')}</style>` : '';
}

function buildInvConfig(state, mode, isExport, assetMap) {
  const track = MUSIC_TRACKS.find((t) => t.id === state.music.trackId) || MUSIC_TRACKS[3] || MUSIC_TRACKS[0];
  const resolveSrc = (key, orig) => (assetMap && assetMap[key] ? assetMap[key] : orig);

  let name1 = '';
  let name2 = '';
  let lab1 = '';
  let par1 = '';
  let lab2 = '';
  let par2 = '';

  if (state.eventType === 'birthday') {
    name1 = state.childName || 'Kiaan';
    lab1 = state.childRelation ? `${state.childRelation} ` : 'Son of ';
    par1 = state.childParents || '';
  } else if (state.eventType === 'griha') {
    name1 = state.familyName || 'The Sharma Family';
    lab1 = state.familyHosts ? 'Hosted by ' : '';
    par1 = state.familyHosts || '';
  } else {
    const groomFirst = state.displayOrder !== 'bride';
    name1 = groomFirst ? (state.groomName || 'Aarav') : (state.brideName || 'Ananya');
    name2 = groomFirst ? (state.brideName || 'Ananya') : (state.groomName || 'Aarav');
    lab1 = groomFirst ? 'Son of ' : 'Daughter of ';
    lab2 = groomFirst ? 'Daughter of ' : 'Son of ';
    par1 = groomFirst ? (state.groomParents || 'Mr. & Mrs. Sharma') : (state.brideParents || 'Mr. & Mrs. Verma');
    par2 = groomFirst ? (state.brideParents || 'Mr. & Mrs. Verma') : (state.groomParents || 'Mr. & Mrs. Sharma');
  }

  const titleNames = name2 ? `${name1} & ${name2}` : name1;
  const fullTitle = `${state.openingTitle || 'You are invited'} · ${titleNames}`;

  const datedFns = state.eventType === 'wedding' ? state.functions.filter((f) => f.date) : [];
  const fnSource = (mode === 'live' && !isExport && state.eventType === 'wedding' && datedFns.length === 0)
    ? state.functions
    : datedFns;

  const events = fnSource.map((fn) => {
    const preset = PRESET_FUNCTIONS.find((p) => p.id === fn.id);
    const sceneKey = preset && ['haldi', 'mehendi', 'sangeet', 'pujan', 'ghat'].includes(preset.scene)
      ? preset.scene
      : 'pheras';
    return {
      scene: sceneKey,
      when: formatEventWhen(fn.date, fn.time),
      name: fn.name,
      place: fn.venue || '',
      dress: fn.dressCode ? fn.dressCode.label : '',
      color: fn.dressCode ? fn.dressCode.color : '',
    };
  });

  const photos = state.photos.map((p, idx) => {
    const px = Math.max(0, Math.min(100, Math.round(50 - ((p.x || 0) / 120) * 35)));
    const py = Math.max(0, Math.min(100, Math.round(50 - ((p.y || 0) / 150) * 35)));
    return {
      src: resolveSrc(`photo_${idx}`, p.src),
      cap: p.caption || '',
      pos: `${px}% ${py}%`,
      zoom: p.scale || 1,
    };
  });

  const covX = Math.max(0, Math.min(100, Math.round(50 - ((state.cover.x || 0) / 80) * 35)));
  const covY = Math.max(0, Math.min(100, Math.round(50 - ((state.cover.y || 0) / 140) * 35)));

  const songUrl = isExport
    ? resolveSrc('audio', track.file)
    : (state.music.customSrc || track.file);

  const songA = Number(state.music.startSec) || 0;
  const songB = state.music.loopLen > 0 ? songA + Number(state.music.loopLen) : 0;

  return {
    _edit: mode === 'live' && !isExport,
    title: fullTitle,
    openTitle: state.openingTitle || 'Shubh Vivaah',
    openSub: state.openingSub ?? 'You are invited',
    logoMode: state.logoMode === 'custom' ? 'png' : (state.logoMode === 'none' ? 'none' : 'ganesha'),
    logo: state.customLogoSrc ? resolveSrc('logo', state.customLogoSrc) : '',
    name1,
    name2,
    lab1,
    par1,
    lab2,
    par2,
    together: state.lineAbove ?? '',
    invite: state.invitationLine ?? '',
    cover: state.cover.src
      ? { src: resolveSrc('cover', state.cover.src), x: covX, y: covY, zoom: state.cover.scale || 1 }
      : null,
    dc: formatDateParts(state.mainDate, state.mainTime, state.mainTimeLabel),
    cal: buildGoogleCalUrl(state, fullTitle),
    events,
    storyHead: state.galleryHeading || 'Our Story',
    photos,
    rec: null,
    venue: {
      name: state.venueName || '',
      addr: state.venueAddress || '',
      city: state.cityWord || '',
      map: state.mapsLink || '',
      dir: state.mapsLink || '',
    },
    welcome: state.welcomeMsg ?? '',
    fam: state.signOff || '',
    kids: state.extraLine || '',
    song: songUrl,
    songA,
    songB,
  };
}

export async function buildInvitationHtmlAsync(state, options = {}) {
  const { mode = 'live', isExport = false, assetMap = null, baseHref = '' } = options;

  if (state.mode === 'luxury' || state.themeSlug.startsWith('otl:')) {
    const id = state.templateId || state.themeSlug.slice(4);
    if (!otlHtmlCache[id]) {
      const res = await fetch(`./otl/sites/${id}/index.html?raw=1`);
      otlHtmlCache[id] = await res.text();
    }
    if (!otlBridgeCache) {
      const res = await fetch('./js/otlBridge.js');
      otlBridgeCache = await res.text();
    }

    const resolveUrl = (key, raw) => (assetMap && assetMap[key] ? assetMap[key] : raw);
    let C;
    let luxPayload = null;

    if (state.mode === 'luxury') {
      const p1 = state.hero?.displayOrder === 'b' ? state.hero.secondaryName : state.hero?.primaryName;
      const p2 = state.hero?.displayOrder === 'b' ? state.hero.primaryName : state.hero?.secondaryName;
      const titleName = state.category === 'card'
        ? (state.cardExtras?.headline || 'Luxury Greeting Card')
        : (state.category === 'birthday' ? (state.hero?.milestoneHeadline || p1 || 'Celebration') : `${p1 || ''} & ${p2 || ''}`.replace(/^\s*&\s*|\s*&\s*$/g, ''));
      const dt = state.scheduleDate?.mainDate || '';
      const calTitle = titleName || 'Luxury Invitation';
      const loc = [state.venue?.name, state.venue?.address].filter(Boolean).join(', ');
      const cal = (dt && state.scheduleDate?.showCalendar)
        ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(calTitle)}&dates=${dt.replace(/-/g, '')}/${dt.replace(/-/g, '')}&location=${encodeURIComponent(loc)}&details=${encodeURIComponent(state.hero?.subtitle || '')}`
        : '';

      const track = MUSIC_TRACKS.find((t) => t.id === state.music?.trackId) || MUSIC_TRACKS[0];
      const songUrl = state.music?.useOriginal
        ? ''
        : (isExport ? resolveUrl('audio', track.file) : (state.music?.customSrc || track.file));

      C = {
        _edit: mode === 'live' && !isExport,
        title: titleName,
        name1: p1 || '',
        name2: p2 || '',
        dc: formatDateParts(dt, state.scheduleDate?.mainTime || '', ''),
        cal,
        venue: {
          name: state.venue?.name || '',
          addr: state.venue?.address || '',
          map: state.venue?.mapsLink || '',
        },
        song: songUrl,
        _dirtySong: Boolean(state.music && !state.music.useOriginal && songUrl),
        _namesStyle: state.hero?.namesStyle || null,
      };

      luxPayload = {
        ...state,
        _edit: mode === 'live' && !isExport,
        photos: {
          ...state.photos,
          portraitSrc: state.photos?.portraitSrc ? resolveUrl('luxPortrait', state.photos.portraitSrc) : '',
          venueSrc: state.photos?.venueSrc ? resolveUrl('luxVenue', state.photos.venueSrc) : '',
        },
      };
    } else {
      C = buildInvConfig(state, mode, isExport, assetMap);
      C._dirtyNames = Boolean(state.groomName.trim() || state.brideName.trim() || state.childName.trim() || state.familyName.trim());
      C._dirtyDate = Boolean(state.mainDate);
      C._dirtyVenue = Boolean(state.venueName.trim() || state.venueAddress.trim());
      C._dirtyWelcome = Boolean(state.welcomeMsg && state.welcomeMsg !== 'We look forward to welcoming you');
      C._dirtyInvite = Boolean(state.invitationLine && state.invitationLine !== 'request the pleasure of your company at their wedding');
      C._dirtySong = Boolean(state.music && (state.music.customSrc || state.music.trackId !== 'a-thousand-years'));
      C._namesStyle = state.namesStyle;
    }

    const baseTag = !isExport ? `<base href="${window.location.origin}/invite/otl/sites/${id}/" />` : '';
    const luxScript = luxPayload ? `<script>window.LUX=${JSON.stringify(luxPayload)};</script>` : '';
    const injectHead = `${baseTag}<script>window.INV=${JSON.stringify(C)};</script>${luxScript}<script>${otlBridgeCache}</script>`;
    return otlHtmlCache[id].replace(/<head([^>]*)>/i, (m) => `${m}${injectHead}`);
  }

  const { tplHtml, invJs } = await ensureTemplateLoaded(state.themeSlug);
  const C = buildInvConfig(state, mode, isExport, assetMap);

  const scrollSyncScript = !isExport ? `
    <script>
      window.addEventListener('message', function(e) {
        if (!e.data || e.data.type !== 'scrollTo') return;
        var map = {
          opening: '#front',
          couple: '#front',
          cover: '#front',
          date: '#date',
          functions: '#evsphere',
          photos: '#sphere',
          venue: '#map',
          welcome: '.bye'
        };
        var sel = map[e.data.section] || '#front';
        var el = document.querySelector(sel);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    </script>
  ` : '';

  const invInjection = `<script>window.INV=${JSON.stringify(C)};</script><script>${invJs}</script>${scrollSyncScript}`;
  const baseTag = baseHref && !isExport ? `<base href="${baseHref}" />` : '';
  const ogSrc = state.og.dataUrl
    ? (assetMap && assetMap.og ? assetMap.og : state.og.dataUrl)
    : (assetMap && assetMap.og ? assetMap.og : (state.og.defaultSrc || './images/photos/p6.jpg'));
  const ogMeta = `<meta property="og:title" content="${C.title.replace(/"/g, '&quot;')}" /><meta property="og:image" content="${ogSrc}" />`;
  const styleOverrides = buildStyleOverrides(state);

  const centerFitCss = `<style>
    .page{max-width:480px;margin-left:auto;margin-right:auto}
    .in>.head,.in>.rbox,.in>.after,.in>.pulltip,.in>.stack,.in>.rsvp,.in>.bye{margin-left:auto;margin-right:auto}
    @media (max-width:380px){
      .in{padding-left:14px!important;padding-right:14px!important}
      .rbox,.stage{zoom:.9}
    }
  </style>`;

  let html = tplHtml
    .replace('<!--BASE-->', () => baseTag)
    .replace('<!--INV-->', () => invInjection)
    .replace('</head>', () => `${ogMeta}${centerFitCss}${styleOverrides}</head>`);

  if (!isExport) {
    html = html
      .replace(/(src=["'])photos\//g, '$1./images/photos/')
      .replace(/(src=["'])song\.mp3(["'])/g, '$1./audio/song.mp3$2')
      .replace('</head>', () => '<style>html,body{scrollbar-width:none;-ms-overflow-style:none}::-webkit-scrollbar{display:none}</style></head>');
  }

  return html;
}
