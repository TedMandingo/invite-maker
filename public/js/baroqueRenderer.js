import { getTheme, PRESET_FUNCTIONS } from './themes.js';
import { MUSIC_TRACKS } from './musicList.js';
import { getBlobObjectUrl } from './storage.js';
import { computeBaroqueIdentity } from './baroqueState.js';

const loadedScripts = new Map();
let invSrcPromise = null;

function loadScriptOnce(src) {
  if (loadedScripts.has(src)) return loadedScripts.get(src);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load template bundle: ${src}`));
    document.head.appendChild(s);
  });
  loadedScripts.set(src, p);
  return p;
}

export async function ensureBaroqueTemplateLoaded(slug) {
  if (typeof window !== 'undefined') {
    window.TPLS = window.TPLS || {};
  }
  if (!invSrcPromise) {
    invSrcPromise = loadScriptOnce('./assets/studio/lib/invsrc.js');
  }
  await invSrcPromise;
  if (!window.TPLS?.[slug]) {
    await loadScriptOnce(`./assets/studio/t/${encodeURIComponent(slug)}.js`);
  }
  return {
    tpl: window.TPLS?.[slug] || '',
    invjs: window.INVJS || '',
  };
}

function formatDatePieces(iso) {
  if (!iso) return { wd: 'Saturday', dd: '14', mo: 'February 2027', yr: '2027' };
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return { wd: 'Saturday', dd: '14', mo: 'February 2027', yr: '2027' };
  return {
    wd: d.toLocaleDateString('en-US', { weekday: 'long' }),
    dd: String(d.getDate()).padStart(2, '0'),
    mo: `${d.toLocaleDateString('en-US', { month: 'long' })} ${d.getFullYear()}`,
    yr: String(d.getFullYear()),
  };
}

function formatTime12(time24) {
  if (!time24) return '';
  const [hStr, mStr] = String(time24).split(':');
  let h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return '';
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr || '00'} ${ap}`;
}

function formatFnWhen(date, time) {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  const dPart = Number.isNaN(d.getTime())
    ? date
    : `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}`;
  const tPart = formatTime12(time);
  return tPart ? `${dPart} · ${tPart}` : dPart;
}

function buildCalUrl(bq, title) {
  if (!bq.showAddToCalendar || !bq.mainDate) return '';
  const dStr = bq.mainDate.replace(/-/g, '');
  let start = dStr;
  let end = dStr;
  if (bq.mainTime) {
    const tStr = `${bq.mainTime.replace(/:/g, '')}00`;
    start = `${dStr}T${tStr}`;
    const [hStr, mStr] = bq.mainTime.split(':');
    const eh = String(Math.min(23, (parseInt(hStr, 10) || 19) + 3)).padStart(2, '0');
    end = `${dStr}T${eh}${mStr || '00'}00`;
  }
  const loc = [bq.venueName, bq.venueAddress].filter(Boolean).join(', ');
  const u = new URL('https://calendar.google.com/calendar/render');
  u.searchParams.set('action', 'TEMPLATE');
  u.searchParams.set('text', title);
  u.searchParams.set('dates', `${start}/${end}`);
  if (loc) u.searchParams.set('location', loc);
  if (bq.invitationLine) u.searchParams.set('details', bq.invitationLine);
  return u.toString();
}

function absPreviewUrl(url) {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:') || /^https?:\/\//i.test(url) || url.startsWith('/')) {
    return url;
  }
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/${url.replace(/^\.\//, '')}`;
}

export async function resolveBaroqueAssetUrls(bq) {
  const resolveSrc = async (src, blobKey) => {
    if (blobKey) {
      const objUrl = await getBlobObjectUrl(blobKey);
      if (objUrl) return objUrl;
    }
    return absPreviewUrl(src);
  };

  const coverSrc = await resolveSrc(bq.cover?.src || '', bq.cover?.blob || '');
  const logoSrc = await resolveSrc(bq.customLogoSrc || '', bq.customLogoBlob || '');
  const photos = [];
  for (let i = 0; i < (bq.photos || []).length; i += 1) {
    const p = bq.photos[i];
    photos.push({
      ...p,
      resolvedSrc: await resolveSrc(p.src || '', p.blob || ''),
    });
  }
  const track = MUSIC_TRACKS.find((t) => t.id === bq.music?.trackId) || MUSIC_TRACKS.find((t) => t.id === 'a-thousand-years') || MUSIC_TRACKS[0];
  let songSrc = await resolveSrc(track?.file || './assets/audio/song.mp3', bq.music?.songBlob || '');
  if (bq.music?.customSrc && !bq.music?.songBlob) {
    songSrc = absPreviewUrl(bq.music.customSrc);
  }
  return { coverSrc, logoSrc, photos, songSrc };
}

export function buildBaroqueInvConfig(bq, { mode = 'edit', isExport = false, assetMap = null, resolved = null }) {
  const id = computeBaroqueIdentity(bq, true);
  const dp = formatDatePieces(bq.mainDate);
  const muParts = [];
  if (bq.mainTimeLabel) muParts.push(bq.mainTimeLabel.trim());
  const t12 = formatTime12(bq.mainTime);
  if (t12) muParts.push(t12);

  const validFns = bq.eventType === 'wedding'
    ? (bq.functions || []).filter((f) => Boolean(f.date))
    : [];
  const events = validFns.map((f) => {
    const preset = PRESET_FUNCTIONS.find((p) => p.id === f.id || p.name === f.name);
    return {
      scene: preset ? preset.scene : 'pheras',
      when: formatFnWhen(f.date, f.time),
      name: f.name,
      place: f.venue || '',
      dress: f.dressCode ? f.dressCode.label : '',
      color: f.dressCode ? f.dressCode.color : '',
    };
  });

  const cx = Math.max(0, Math.min(100, 50 - ((bq.cover?.x || 0) / 80) * 50));
  const cy = Math.max(0, Math.min(100, 50 - ((bq.cover?.y || 0) / 140) * 50));

  const coverSrc = assetMap?.cover
    || resolved?.coverSrc
    || (bq.cover?.src ? (isExport ? `./photos/${bq.cover.src.split('/').pop()}` : absPreviewUrl(bq.cover.src)) : '');

  const logoSrc = assetMap?.logo
    || resolved?.logoSrc
    || bq.customLogoSrc
    || '';

  const photos = (bq.photos || []).map((p, idx) => {
    const src = assetMap?.[`photo_${idx}`]
      || resolved?.photos?.[idx]?.resolvedSrc
      || (isExport ? `./photos/${(p.src || 'p1.jpg').split('/').pop()}` : absPreviewUrl(p.src));
    const px = Math.max(0, Math.min(100, 50 - ((p.x || 0) / 120) * 50));
    const py = Math.max(0, Math.min(100, 50 - ((p.y || 0) / 150) * 50));
    return {
      src,
      pos: `${px.toFixed(1)}% ${py.toFixed(1)}%`,
      zoom: p.scale || 1,
      cap: p.caption || '',
    };
  });

  const enabled = bq.enabledSections || {};
  const showCover = enabled.cover !== false;
  const showMusic = enabled.music !== false && bq.music?.enabled !== false;

  const songUrl = assetMap?.audio
    || resolved?.songSrc
    || (isExport ? './assets/music.mp3' : absPreviewUrl('./assets/audio/song.mp3'));
  const startSec = Number(bq.music?.startSec) || 0;
  const loopLen = Number(bq.music?.loopLen) || 0;

  return {
    _edit: mode === 'edit',
    title: id.title,
    openTitle: bq.openingTitle || 'Shubh Vivaah',
    openSub: bq.openingSub || 'You are invited',
    logoMode: bq.logoMode === 'custom' ? 'png' : bq.logoMode === 'none' ? 'none' : 'default',
    logo: bq.logoMode === 'custom' ? logoSrc : '',
    name1: id.name1,
    name2: id.name2,
    lab1: id.lab1,
    par1: id.par1,
    lab2: id.lab2,
    par2: id.par2,
    together: bq.lineAbove || '',
    invite: bq.invitationLine || '',
    cover: {
      src: showCover ? coverSrc : '',
      x: cx,
      y: cy,
      zoom: bq.cover?.scale || 1,
    },
    dc: {
      wd: dp.wd,
      dd: dp.dd,
      mo: dp.mo,
      yr: dp.yr,
      mu: muParts.join(' · '),
    },
    cal: buildCalUrl(bq, id.title),
    events,
    evHead: 'Wedding Festivities',
    photos,
    storyHead: bq.galleryHeading || '',
    venue: {
      name: (bq.venueName || '').trim(),
      addr: (bq.venueAddress || '').trim(),
      map: (bq.mapsLink || '').trim(),
      dir: (bq.mapsLink || '').trim(),
      city: (bq.cityWord || '').trim().toUpperCase(),
    },
    _addr: (bq.venueAddress || bq.venueName || '').trim(),
    welcome: bq.welcomeMsg || '',
    fam: bq.signOff || '',
    kids: bq.extraLine || '',
    song: showMusic ? songUrl : '',
    songA: startSec,
    songB: loopLen > 0 ? startSec + loopLen : 0,
  };
}

function getOpeningLockCss() {
  return `#scene, #scene[hidden], #scene.open, #scene.ready.open {
    display: block !important;
    opacity: 1 !important;
    visibility: visible !important;
    pointer-events: auto !important;
    z-index: 60 !important;
  }
  #scene .stage, #scene.swoosh .stage {
    transform: translate(-50%, -50%) scale(var(--k, 1)) !important;
    transition: none !important;
  }
  #scene.swoosh .layer.far, #scene.swoosh .layer.near {
    transform: none !important;
    opacity: 1 !important;
  }
  #scene .door.l, #scene.open .door.l {
    transform: rotateY(-112deg) !important;
    transition: none !important;
  }
  #scene .door.r, #scene.open .door.r {
    transform: rotateY(112deg) !important;
    transition: none !important;
  }
  #scene .g-back, #scene .g-names {
    opacity: 1 !important;
    visibility: visible !important;
  }
  #akload { display: none !important; }`;
}

function buildCustomCss(bq, { mode = 'edit', activeSection = '' } = {}) {
  const ns = bq.namesStyle || {};
  const ps = bq.parentsStyle || {};
  const rules = [];
  if (ns.font || ns.bold || ns.italic || ns.color) {
    rules.push(`#n1, #n1 *, #n2, #n2 *, .name, .name *, .names, .names *, .g-names b {
      ${ns.font ? `font-family: ${ns.font} !important;` : ''}
      ${ns.bold ? 'font-weight: 700 !important;' : ''}
      ${ns.italic ? 'font-style: italic !important;' : ''}
      ${ns.color ? `color: ${ns.color} !important; -webkit-text-fill-color: ${ns.color} !important;` : ''}
    }`);
  }
  if (ps.font || ps.bold || ps.italic || ps.color) {
    rules.push(`#p1, #p1 *, #p2, #p2 *, #p1 b, #p2 b, .parents, .parents *, .parent, .parent * {
      ${ps.font ? `font-family: ${ps.font} !important;` : ''}
      ${ps.bold ? 'font-weight: 700 !important;' : ''}
      ${ps.italic ? 'font-style: italic !important;' : ''}
      ${ps.color ? `color: ${ps.color} !important;` : ''}
    }`);
  }
  if (mode === 'edit') {
    rules.push(`
      html.js .front, html.js .fade, html.js .ev, html.js .fl, html.js .fl .cw, html.js .rv, html.js .name .ch {
        opacity: 1 !important;
        filter: none !important;
        transform: none !important;
        scale: 1 !important;
      }
      html.js .after {
        display: grid !important;
      }
      #akload { display: none !important; }
    `);
  }
  const showMusic = bq.enabledSections?.music !== false && bq.music?.enabled !== false;
  rules.push(`
    html, body {
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 auto !important;
      overflow-x: hidden !important;
    }
    html, body, * {
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }
    *::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar {
      width: 0 !important;
      height: 0 !important;
      display: none !important;
    }
    main, main > section, #front, #date, .after, .bye, .details, .venue, .ev-wrap, .story, .reception, .rsvp, .map-box, .dressrow, .akf {
      margin-left: auto !important;
      margin-right: auto !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    main section, .front, .after, .bye, .details, .venue, .details p, .venue .vname, .venue .addr, .dressrow {
      text-align: center !important;
      justify-content: center !important;
    }
    .rbox, #rbox, #evsphere, #sphere {
      margin-left: auto !important;
      margin-right: auto !important;
    }
    ${showMusic ? `
      html body button#music {
        position: fixed !important;
        right: 16px !important;
        left: auto !important;
        bottom: 20px !important;
        top: auto !important;
        z-index: 130 !important;
        width: 44px !important;
        height: 44px !important;
        display: grid !important;
        place-items: center !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
        border-radius: 50% !important;
        box-shadow: 0 6px 18px rgba(0,0,0,0.28), 0 0 0 1.5px rgba(212,175,90,0.65) !important;
      }
    ` : `
      html body button#music { display: none !important; }
    `}
  `);
  const baseTag = rules.length ? `<style id="ak-custom-typog">${rules.join('\n')}</style>` : '';
  const lockTag = mode === 'edit'
    ? `<style id="ak-opening-lock">${activeSection === 'opening' ? getOpeningLockCss() : ''}</style>`
    : '';
  return baseTag + lockTag;
}

function buildBaroqueEditorListener(bq, songUrl, isExport, activeSection = '') {
  const orderJson = JSON.stringify(bq.sectionOrder || ['date', 'functions', 'venue', 'photos', 'welcome']);
  const enabledJson = JSON.stringify(bq.enabledSections || {});
  const openingLockCssJson = JSON.stringify(getOpeningLockCss());
  return `<script>
(function(){
  var order = ${orderJson};
  var enabled = ${enabledJson};
  var activeSec = ${JSON.stringify(activeSection || '')};
  var openingLockCss = ${openingLockCssJson};
  function syncOpeningStage(show) {
    var sc = document.getElementById('scene');
    var lock = document.getElementById('ak-opening-lock');
    if (lock) lock.textContent = show ? openingLockCss : '';
    if (!sc) return;
    if (show) {
      sc.hidden = false;
      sc.classList.remove('swoosh', 'gone');
      sc.classList.add('ready', 'open');
      sc.style.setProperty('display', 'block', 'important');
      sc.style.setProperty('opacity', '1', 'important');
      sc.style.setProperty('pointer-events', 'auto', 'important');
      sc.style.setProperty('z-index', '60', 'important');
    } else {
      sc.style.setProperty('opacity', '0', 'important');
      sc.style.setProperty('pointer-events', 'none', 'important');
      sc.style.removeProperty('display');
      sc.classList.add('gone');
      sc.hidden = true;
    }
  }
  function applyLayout() {
    var mainEl = document.querySelector('main');
    var getSec = function(key) {
      if (key === 'date') return document.getElementById('date');
      if (key === 'functions') return (document.getElementById('evsphere') || {}).closest && document.getElementById('evsphere').closest('section');
      if (key === 'venue') return (document.getElementById('map') || {}).closest && document.getElementById('map').closest('section');
      if (key === 'photos') return (document.getElementById('sphere') || {}).closest && document.getElementById('sphere').closest('section');
      if (key === 'welcome') {
        var rsvp = document.getElementById('rsvp');
        if (rsvp && rsvp.closest && rsvp.closest('section')) return rsvp.closest('section');
        var bye = document.querySelector('.bye');
        return (bye && bye.closest && bye.closest('section')) || bye;
      }
      return null;
    };
    if (mainEl) {
      order.forEach(function(k) {
        var el = getSec(k);
        if (!el) return;
        mainEl.appendChild(el);
        if (enabled[k] === false) {
          el.setAttribute('hidden', '');
          el.style.display = 'none';
        }
      });
      var akf = mainEl.querySelector('.akf') || document.querySelector('.akf');
      if (akf) mainEl.insertAdjacentElement('afterend', akf);
    }
    var scrollFix = document.getElementById('ak-live-scrollbar-fix') || document.createElement('style');
    scrollFix.id = 'ak-live-scrollbar-fix';
    scrollFix.textContent = 'html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar,html::-webkit-scrollbar,body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}';
    document.head.appendChild(scrollFix);
    if (enabled.music === false) {
      var mbtn = document.getElementById('music');
      if (mbtn) mbtn.style.display = 'none';
    } else {
      var liveStyle = document.getElementById('ak-live-audio-fix') || document.createElement('style');
      liveStyle.id = 'ak-live-audio-fix';
      liveStyle.textContent = 'html body button#music{position:fixed!important;right:16px!important;left:auto!important;bottom:20px!important;top:auto!important;z-index:130!important;width:44px!important;height:44px!important;display:grid!important;place-items:center!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;border-radius:50%!important;box-shadow:0 6px 18px rgba(0,0,0,0.28),0 0 0 1.5px rgba(212,175,90,0.65)!important;}';
      document.head.appendChild(liveStyle);
    }
    if (!${isExport}) syncOpeningStage(activeSec === 'opening');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyLayout);
  else setTimeout(applyLayout, 0);
  ${isExport ? '' : `
  window.addEventListener('message', function(e){
    var d = e.data;
    if (!d || d.type !== 'scrollTo') return;
    var sec = d.section;
    if (sec === 'opening') {
      syncOpeningStage(true);
      return;
    }
    syncOpeningStage(false);
    var target = null;
    if (sec === 'couple' || sec === 'cover') target = document.getElementById('front') || document.body;
    else if (sec === 'date') target = document.getElementById('date');
    else if (sec === 'functions') target = document.getElementById('evsphere') || document.getElementById('after');
    else if (sec === 'photos') target = document.getElementById('sphere');
    else if (sec === 'venue') target = document.getElementById('map');
    else if (sec === 'welcome' || sec === 'og') target = document.querySelector('.bye');
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  var a = document.getElementById('bgm');
  if (a && ${JSON.stringify(songUrl || '')}) {
    a.src = ${JSON.stringify(songUrl || '')};
  }
  `}
})();
</script>`;
}

export async function buildBaroqueHtmlAsync(bq, { mode = 'edit', isExport = false, assetMap = null, includeFontLinks = true, activeSection = '' } = {}) {
  const { tpl, invjs } = await ensureBaroqueTemplateLoaded(bq.themeSlug);
  const resolved = !isExport ? await resolveBaroqueAssetUrls(bq) : null;
  const inv = buildBaroqueInvConfig(bq, { mode, isExport, assetMap, resolved });
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const customCss = buildCustomCss(bq, { mode, activeSection });
  const fontTags = isExport
    ? (assetMap?.fontCss ? `<link rel="stylesheet" href="${assetMap.fontCss}" />` : '')
    : (includeFontLinks
      ? [
          `<link rel="stylesheet" href="${origin}/assets/fonts/studio-fonts.css" />`,
          `<link rel="stylesheet" href="${origin}/assets/fonts/ui-fonts.css" />`,
          `<link rel="stylesheet" href="${origin}/assets/fonts/baroque-fonts.css" />`,
        ].join('\n')
      : '');

  let html = tpl.replace('<!--BASE-->', () => `${fontTags}\n${customCss}`);

  if (isExport) {
    html = html
      .replace(/photos\/p([1-6])\.jpg/g, './photos/p$1.jpg')
      .replace(/(src=["'])song\.mp3(["'])/g, () => `$1${assetMap?.audio || './assets/music.mp3'}$2`);
  } else {
    html = html
      .replace(/photos\/p([1-6])\.jpg/g, `${origin}/assets/images/photos/p$1.jpg`)
      .replace(/(src=["'])song\.mp3(["'])/g, () => `$1${inv.song || `${origin}/assets/audio/song.mp3`}$2`);
  }

  const safeInvJson = JSON.stringify(inv).replace(/<\/script>/gi, '<\\/script>');
  const safeInvJs = String(invjs).replace(/<\/script>/gi, '<\\/script>');
  const listener = buildBaroqueEditorListener(bq, inv.song, isExport, activeSection);
  const invBlock = `<script>window.INV=${safeInvJson};</script>\n<script>${safeInvJs}</script>\n${listener}`;

  html = html.includes('<!--INV-->')
    ? html.replace('<!--INV-->', () => invBlock)
    : html.replace('</body>', () => `${invBlock}\n</body>`);

  return html;
}
