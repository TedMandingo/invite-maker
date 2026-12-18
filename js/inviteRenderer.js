import { getTheme, MUSIC_TRACKS, PRESET_FUNCTIONS } from './themes.js';

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getEmblemSvg(type, color) {
  if (type === 'cross') {
    return `<svg viewBox="0 0 64 64" width="38" height="38" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">
      <path d="M32 10v44M18 24h28"/>
      <circle cx="32" cy="32" r="28" stroke-opacity="0.35" stroke-width="1.4"/>
    </svg>`;
  }
  if (type === 'crescent') {
    return `<svg viewBox="0 0 64 64" width="38" height="38" fill="${color}">
      <path d="M37 14a18 18 0 1 0 14 29.4A15 15 0 0 1 37 14z"/>
      <polygon points="44,21 45.8,25.5 50.5,25.8 46.8,28.8 48,33.5 44,30.8 40,33.5 41.2,28.8 37.5,25.8 42.2,25.5" />
    </svg>`;
  }
  return `<svg viewBox="0 0 64 64" width="38" height="38" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M32 12c-5 0-9 3.5-9 8.5 0 3.5 2 6.5 5 8-5 2-8 6.5-8 12 0 6 4.5 10 10 10 3.5 0 6-1.5 7-4 1-2.5-.5-5-3-5-1.8 0-3 1.2-3 2.8"/>
    <path d="M23 21c-5-2-9 1-9 6.5 0 4.5 3 8 7 8.5"/>
    <path d="M41 21c5-2 9 1 9 6.5 0 4.5-3 8-7 8.5"/>
    <path d="M27 16c2-2 8-2 10 0"/>
    <circle cx="32" cy="19" r="1.2" fill="${color}"/>
  </svg>`;
}

function getSceneSvgDataUri(sceneType, accent, gold) {
  const palettes = {
    haldi: ['#fff5d6', '#f7c844', '#e09112'],
    mehendi: ['#e6f4ea', '#57a773', '#2e6f46'],
    sangeet: ['#efe8fa', '#9b6ee8', '#522c96'],
    pujan: ['#fff0e6', '#e88b48', '#a64116'],
    ghat: ['#fdf0e6', '#d97b48', '#8c3718'],
    mandap: ['#fbeaf0', '#d46a88', '#8a1f3d'],
    cheers: ['#f0f4fa', '#7896d4', '#2c4a8c'],
  };
  const [c1, c2, c3] = palettes[sceneType] || [ '#f7ecf0', accent, gold ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 240">
    <defs>
      <radialGradient id="rg" cx="50%" cy="42%" r="60%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="65%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </radialGradient>
    </defs>
    <rect width="260" height="240" fill="url(#rg)"/>
    <circle cx="130" cy="105" r="54" fill="#ffffff" opacity="0.24"/>
    <circle cx="70" cy="60" r="18" fill="#ffffff" opacity="0.28"/>
    <circle cx="195" cy="75" r="14" fill="#ffffff" opacity="0.26"/>
    <path d="M92 165 Q130 95 168 165 Z" fill="${c3}" opacity="0.45"/>
    <circle cx="130" cy="96" r="18" fill="#ffffff" opacity="0.65"/>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function buildRosePetalsHtml(roseColor) {
  const rings = [
    { count: 10, r: 58, size: 42, c: '#f9d8e2' },
    { count: 9, r: 44, size: 36, c: '#f2b8c9' },
    { count: 8, r: 30, size: 30, c: roseColor || '#e08ea0' },
    { count: 6, r: 16, size: 22, c: '#c95c80' },
  ];
  return rings.map((ring, ri) =>
    Array.from({ length: ring.count }).map((_, i) => {
      const ang = (360 / ring.count) * i + ri * 17;
      return `<span class="petal" style="--ang:${ang}deg;--dist:${ring.r}px;--sz:${ring.size}px;--pc:${ring.c};"></span>`;
    }).join('')
  ).join('');
}

function formatReadableDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatCompactFnDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d.getTime())) return dateStr;
  const wk = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dy = d.getDate();
  const mo = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  return `${wk} · ${dy} ${mo}`;
}

function formatTime12(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h)) return timeStr;
  const ap = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return `${hr}:${String(m || 0).padStart(2, '0')} ${ap}`;
}

function buildDoorStageHtml(state, theme, logoSrc) {
  const emblemInner = state.logoMode === 'custom' && logoSrc
    ? `<img src="${logoSrc}" alt="Logo" style="width:42px;height:42px;object-fit:contain;border-radius:50%;" />`
    : getEmblemSvg(theme.emblem, theme.gold);

  const tapBtn = `
    <button type="button" id="tapOpenBtn" class="tap-open">
      <span class="tap-ring"><span></span></span>
      <span class="tap-lbl">TAP HERE TO OPEN</span>
    </button>
  `;

  if (theme.doorType === 'pearl') {
    return `
      <div id="doorStage" class="door-stage stage-pearl" hidden>
        <div class="pearl-veil">
          <div class="pearl-arch">
            <div class="pearl-emblem">${emblemInner}</div>
            <div class="door-title">${esc(state.openingTitle)}</div>
            ${state.openingSub ? `<div class="door-sub">${esc(state.openingSub)}</div>` : ''}
            <div class="pearl-bar"><span></span></div>
          </div>
        </div>
        ${tapBtn}
      </div>
    `;
  }

  if (theme.doorType === 'jharo') {
    return `
      <div id="doorStage" class="door-stage stage-jharo" hidden>
        <div class="door-arch jharo-arch">
          <div class="door-panel door-left jharo-lattice"><span class="knob knob-l"></span></div>
          <div class="door-panel door-right jharo-lattice"><span class="knob knob-r"></span></div>
          <div class="jharo-flower-row" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="door-medallion">${emblemInner}</div>
        </div>
        <div class="door-copy">
          <div class="door-title">${esc(state.openingTitle)}</div>
          ${state.openingSub ? `<div class="door-sub">${esc(state.openingSub)}</div>` : ''}
        </div>
        ${tapBtn}
      </div>
    `;
  }

  if (theme.doorType === 'genda') {
    const garlands = Array.from({ length: 8 }).map((_, i) => `<div class="genda-strand" style="--gi:${i};"></div>`).join('');
    return `
      <div id="doorStage" class="door-stage stage-genda" hidden>
        <div class="genda-curtain" aria-hidden="true">${garlands}</div>
        <div class="genda-card">
          <div class="pearl-emblem">${emblemInner}</div>
          <div class="door-title">${esc(state.openingTitle)}</div>
          ${state.openingSub ? `<div class="door-sub">${esc(state.openingSub)}</div>` : ''}
        </div>
        <div class="genda-tap-wrap">${tapBtn}</div>
      </div>
    `;
  }

  if (theme.doorType === 'shagun') {
    return `
      <div id="doorStage" class="door-stage stage-shagun" hidden>
        <div class="door-arch shagun-box">
          <div class="door-panel door-left"><span class="knob knob-l"></span></div>
          <div class="door-panel door-right"><span class="knob knob-r"></span></div>
          <div class="door-medallion">${emblemInner}</div>
        </div>
        <div class="door-copy">
          <div class="door-title">${esc(state.openingTitle)}</div>
          ${state.openingSub ? `<div class="door-sub">${esc(state.openingSub)}</div>` : ''}
        </div>
        ${tapBtn}
      </div>
    `;
  }

  // Default: Rose Garden 'gate'
  return `
    <div id="doorStage" class="door-stage stage-gate" hidden>
      <div class="door-arch">
        <div class="door-panel door-left"><span class="knob knob-l"></span></div>
        <div class="door-panel door-right"><span class="knob knob-r"></span></div>
        <div class="door-floral-rim" aria-hidden="true">
          <span class="rose-dec r1"></span>
          <span class="rose-dec r2"></span>
          <span class="rose-dec r3"></span>
          <span class="rose-dec r4"></span>
          <span class="rose-dec r5"></span>
        </div>
        <div class="door-medallion">${emblemInner}</div>
      </div>
      <div class="door-copy">
        <div class="door-title">${esc(state.openingTitle)}</div>
        ${state.openingSub ? `<div class="door-sub">${esc(state.openingSub)}</div>` : ''}
      </div>
      ${tapBtn}
    </div>
  `;
}

function buildRevealWidgetHtml(state, theme, formattedMainDate) {
  const shortBadge = formattedMainDate ? esc(formattedMainDate.split(',')[0]) : 'Revealed';

  if (theme.revealType === 'ring') {
    return `
      <div class="eyebrow">SAVE THE DATE</div>
      <h2 class="sec-h">Place the Ring</h2>
      <div class="ringbox" id="revealTrigger">
        <div class="rg-slot" id="rgSlot"><span>Drop Ring Here</span></div>
        <button type="button" class="rg-ring" id="rgRing" aria-label="Place the ring">💍</button>
      </div>
      <div class="hint-pill" id="revHint">${state.mainDate ? 'Tap or drag the ring into the box' : 'Add a main date in Section 4'}</div>
    `;
  }

  if (theme.revealType === 'star') {
    const coords = [[22, 32], [50, 14], [78, 30], [72, 68], [46, 84], [24, 65]];
    return `
      <div class="eyebrow">SAVE THE DATE</div>
      <h2 class="sec-h">Connect the Stars</h2>
      <div class="starbox" id="revealTrigger">
        <svg viewBox="0 0 100 100" class="star-svg" id="starSvg"></svg>
        ${coords.map(([x, y], idx) => `
          <button type="button" class="stb" data-star="${idx}" style="left:${x}%;top:${y}%;">✦</button>
        `).join('')}
      </div>
      <div class="hint-pill" id="revHint">${state.mainDate ? 'Tap the stars to connect them' : 'Add a main date in Section 4'}</div>
    `;
  }

  if (theme.revealType === 'dial') {
    const dots = Array.from({ length: 12 }).map((_, i) => {
      const ang = (i * 30 - 90) * (Math.PI / 180);
      const x = 50 + 44 * Math.cos(ang);
      const y = 50 + 44 * Math.sin(ang);
      return `<span class="dl-dot" style="left:${x}%;top:${y}%;"></span>`;
    }).join('');
    return `
      <div class="eyebrow">SAVE THE DATE</div>
      <h2 class="sec-h">Spin the Mandala</h2>
      <div class="dialbox" id="revealTrigger">
        <div class="dl-dots" id="dlDots">${dots}</div>
        <button type="button" class="dial-disc" id="dialDisc" aria-label="Spin the mandala">☸</button>
      </div>
      <div class="hint-pill" id="revHint">${state.mainDate ? 'Tap or rotate the mandala' : 'Add a main date in Section 4'}</div>
    `;
  }

  return `
    <div class="eyebrow">SAVE THE DATE</div>
    <h2 class="sec-h">Let It Bloom</h2>
    <div class="rose-btn" id="revealTrigger" role="button" tabindex="0" aria-label="Let It Bloom">
      <svg class="prg-ring" viewBox="0 0 180 180"><circle id="prgCircle" cx="90" cy="90" r="85" /></svg>
      ${buildRosePetalsHtml(theme.rose)}
      <span class="rose-center">${shortBadge}</span>
    </div>
    <div class="hint-pill" id="revHint">${state.mainDate ? 'Press &amp; hold the rose' : 'Add a main date in Section 4'}</div>
  `;
}

export function buildInvitationHtml(state, options = {}) {
  const { mode = 'live', isExport = false, assetMap = null, baseHref = '' } = options;
  const theme = getTheme(state.themeSlug);
  const track = MUSIC_TRACKS.find((t) => t.id === state.music.trackId) || MUSIC_TRACKS[3] || MUSIC_TRACKS[0];

  const resolveSrc = (key, orig) => (assetMap && assetMap[key] ? assetMap[key] : orig);

  const coverSrc = state.cover.src ? resolveSrc('cover', state.cover.src) : '';
  const logoSrc = state.customLogoSrc ? resolveSrc('logo', state.customLogoSrc) : '';
  const ogSrc = state.og.dataUrl ? resolveSrc('og', state.og.dataUrl) : (state.og.defaultSrc ? resolveSrc('og', state.og.defaultSrc) : coverSrc);

  // Build Hero names + inline parents directly below each name
  let coupleBlockHtml = '';
  if (state.eventType === 'birthday') {
    coupleBlockHtml = `
      <div class="hero-name">${esc(state.childName || 'Kiaan')}</div>
      ${state.childParents ? `<div class="parents-sub"><span class="rel-cap">${esc(state.childRelation.toUpperCase())}</span><div>${esc(state.childParents)}</div></div>` : ''}
    `;
  } else if (state.eventType === 'griha') {
    coupleBlockHtml = `
      <div class="hero-name">${esc(state.familyName || 'The Sharma Family')}</div>
      ${state.familyHosts ? `<div class="parents-sub"><span class="rel-cap">HOSTED BY</span><div>${esc(state.familyHosts)}</div></div>` : ''}
    `;
  } else {
    const groomFirst = state.displayOrder !== 'bride';
    const n1 = groomFirst ? (state.groomName || 'Aarav') : (state.brideName || 'Ananya');
    const n2 = groomFirst ? (state.brideName || 'Ananya') : (state.groomName || 'Aarav');
    const p1 = groomFirst ? state.groomParents : state.brideParents;
    const p2 = groomFirst ? state.brideParents : state.groomParents;
    const r1 = groomFirst ? 'SON OF' : 'DAUGHTER OF';
    const r2 = groomFirst ? 'DAUGHTER OF' : 'SON OF';

    coupleBlockHtml = `
      <div class="hero-name">${esc(n1)}</div>
      ${p1 ? `<div class="parents-sub"><span class="rel-cap">${r1}</span><div>${esc(p1)}</div></div>` : ''}
      <div class="hero-amp">&amp;</div>
      <div class="hero-name">${esc(n2)}</div>
      ${p2 ? `<div class="parents-sub"><span class="rel-cap">${r2}</span><div>${esc(p2)}</div></div>` : ''}
    `;
  }

  let emblemHtml = '';
  if (state.logoMode === 'default') {
    emblemHtml = `<div class="medal">${getEmblemSvg(theme.emblem, theme.gold)}</div>`;
  } else if (state.logoMode === 'custom' && logoSrc) {
    emblemHtml = `<div class="medal"><img src="${logoSrc}" alt="Logo" style="width:44px;height:44px;object-fit:contain;border-radius:50%;" /></div>`;
  }

  const namesFont = state.namesStyle.font || theme.scriptFont || theme.displayFont;
  const namesWeight = state.namesStyle.bold ? '700' : '500';
  const namesItalic = state.namesStyle.italic ? 'italic' : 'normal';
  const namesColor = state.namesStyle.color || theme.accent;

  const parFont = state.parentsStyle.font || 'inherit';
  const parWeight = state.parentsStyle.bold ? '700' : '500';
  const parItalic = state.parentsStyle.italic ? 'italic' : 'normal';
  const parColor = state.parentsStyle.color || theme.text;

  const datedFunctions = state.eventType === 'wedding' ? state.functions.filter((f) => f.date) : [];
  const showFunctionsSec = state.eventType === 'wedding' && (datedFunctions.length > 0 || mode === 'live');
  const displayFns = datedFunctions.length
    ? datedFunctions
    : [{ id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null, placeholder: true }];

  const fnCardsHtml = displayFns.map((fn) => {
    const preset = PRESET_FUNCTIONS.find((p) => p.id === fn.id);
    const sceneUri = getSceneSvgDataUri(preset ? preset.scene : 'haldi', theme.accent, theme.gold);
    return `
      <article class="ev-card">
        <img class="scene" src="${sceneUri}" alt="" />
        <div class="shade"></div>
        <div class="ill">${esc(fn.emo)}</div>
        <div class="ev-content">
          <div class="ewhen">${fn.date ? esc(formatCompactFnDate(fn.date)) : 'ADD A DATE'}</div>
          <h3>${esc(fn.name)}</h3>
          ${fn.time ? `<div class="place">${esc(formatTime12(fn.time))}</div>` : ''}
          ${fn.venue ? `<div class="place">📍 ${esc(fn.venue)}</div>` : ''}
          ${fn.dressCode ? `
            <div class="dressrow">
              <span class="fn-dot" style="background:${esc(fn.dressCode.color)}"></span>
              <span>${esc(fn.dressCode.label)}</span>
            </div>
          ` : ''}
          ${fn.placeholder ? `<div class="place" style="opacity:0.65;font-size:11px;">Add a date in Section 5</div>` : ''}
        </div>
      </article>
    `;
  }).join('');

  const hasVenue = Boolean(state.venueName.trim() || state.venueAddress.trim());
  const mapsUrl = state.mapsLink.trim()
    || (hasVenue ? `https://maps.google.com/?q=${encodeURIComponent([state.venueName, state.venueAddress].filter(Boolean).join(', '))}` : '');

  const photosHtml = state.photos.map((p, idx) => {
    const src = resolveSrc(`photo_${idx}`, p.src);
    return `
      <figure class="gal-orb" data-orb-idx="${idx}">
        <div class="gal-orb-ring">
          <img src="${src}" alt="${esc(p.caption || `Photo ${idx + 1}`)}" style="transform:translate(${p.x * 0.45}px, ${p.y * 0.45}px) scale(${p.scale});" />
        </div>
        ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}
      </figure>
    `;
  }).join('');

  const formattedMainDate = formatReadableDate(state.mainDate);
  const formattedMainTime = formatTime12(state.mainTime);
  const ogTitle = `${state.openingTitle || 'You are invited'} · ${state.eventType === 'birthday' ? (state.childName || 'Celebration') : state.eventType === 'griha' ? (state.familyName || 'Griha Pravesh') : `${state.groomName || 'Aarav'} & ${state.brideName || 'Ananya'}`}`;

  const playOverlayHtml = (mode === 'play' || isExport) ? `
    <div id="loaderOverlay" class="loader-overlay">
      <div class="loader-ring"></div>
      <div class="loader-title">Your invitation is loading</div>
      <div class="loader-bar"><div class="loader-fill"></div></div>
      <div class="loader-pct">ALMOST READY 98%</div>
    </div>
    ${buildDoorStageHtml(state, theme, logoSrc)}
  ` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${baseHref && !isExport ? `<base href="${esc(baseHref)}" />` : ''}
  <title>${esc(ogTitle)}</title>
  <meta property="og:title" content="${esc(ogTitle)}" />
  <meta property="og:description" content="${esc(state.invitationLine)}" />
  ${ogSrc ? `<meta property="og:image" content="${ogSrc}" />` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Alex+Brush&family=Allura&family=Amiri:ital,wght@0,400;0,700;1,400&family=Amita:wght@700&family=Aref+Ruqaa:wght@400;700&family=Bodoni+Moda:ital,wght@0,400..800;1,400..800&family=Caveat:wght@400..700&family=Cinzel:wght@400..700&family=Cookie&family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&family=Cormorant+SC:wght@400;600;700&family=DM+Serif+Display:ital@0;1&family=Dancing+Script:wght@400..700&family=EB+Garamond:ital,wght@0,400..700;1,400..700&family=Great+Vibes&family=Inter:wght@400;500;600;700&family=Italianno&family=Kalam:wght@400;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400..700;1,400..700&family=Marcellus&family=Montserrat:ital,wght@0,400..700;1,400..700&family=Pacifico&family=Parisienne&family=Philosopher:ital,wght@0,400;0,700;1,400&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,500..800;1,500..800&family=Poppins:ital,wght@0,400;0,500;0,600;1,400&family=Rajdhani:wght@500;600;700&family=Rouge+Script&family=Rozha+One&family=Sacramento&family=Satisfy&family=Tangerine:wght@400;700&family=Yatra+One&family=Yeseva+One&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ivory: ${theme.bg};
      --paper: ${theme.surface};
      --blush: ${theme.blush};
      --rose: ${theme.rose};
      --door: ${theme.doorBg};
      --wine: ${theme.accent};
      --gold: ${theme.gold};
      --gold-lt: ${theme.goldLt};
      --ink: ${theme.text};
      --muted: ${theme.muted};
      --f-head: ${theme.displayFont};
      --f-script: ${theme.scriptFont || theme.displayFont};
      --f-body: "Montserrat", "Helvetica Neue", Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--ivory);
      color: var(--ink);
      font-family: var(--f-body);
      scroll-behavior: smooth;
      overflow-x: hidden;
    }

    /* Loader & Door Stages */
    .loader-overlay {
      position: fixed; inset: 0; z-index: 90; background: var(--ivory);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center;
      transition: opacity 0.4s ease;
    }
    .loader-ring { width: 44px; height: 44px; border-radius: 50%; border: 3px solid rgba(138, 31, 61, 0.16); border-top-color: var(--wine); animation: spin 0.9s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loader-title { font-family: var(--f-head); font-size: 18px; color: var(--wine); }
    .loader-bar { width: 180px; height: 5px; border-radius: 999px; background: rgba(0, 0, 0, 0.08); overflow: hidden; }
    .loader-fill { width: 98%; height: 100%; background: var(--wine); animation: fillLoad 0.9s ease-out forwards; }
    @keyframes fillLoad { from { width: 15%; } to { width: 98%; } }
    .loader-pct { font-size: 10px; letter-spacing: 0.22em; color: var(--muted); font-weight: 600; }

    .door-stage {
      position: fixed; inset: 0; z-index: 80;
      background: radial-gradient(circle at top, rgba(255,255,255,0.55), transparent 65%), var(--ivory);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 36px 20px 26px; gap: 18px; perspective: 1200px;
      transition: opacity 0.6s ease 0.45s, visibility 0.6s ease 0.45s;
    }
    .door-stage.opened { opacity: 0; visibility: hidden; pointer-events: none; }
    .door-arch {
      position: relative; width: 230px; height: 325px; border-radius: 130px 130px 10px 10px;
      border: 3px solid var(--gold); box-shadow: 0 22px 44px rgba(0,0,0,0.24); display: flex; overflow: visible;
    }
    .door-panel {
      flex: 1; height: 100%; background: linear-gradient(160deg, var(--door), #15070b 150%);
      position: relative; transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .door-left { border-radius: 126px 0 0 8px; border-right: 1px solid rgba(255,255,255,0.14); transform-origin: left center; }
    .door-right { border-radius: 0 126px 8px 0; border-left: 1px solid rgba(0,0,0,0.25); transform-origin: right center; }
    .door-stage.opened .door-left { transform: rotateY(-108deg); }
    .door-stage.opened .door-right { transform: rotateY(108deg); }
    .knob { position: absolute; top: 62%; width: 10px; height: 10px; border-radius: 50%; background: var(--gold); box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
    .knob-l { right: 12px; } .knob-r { left: 12px; }
    .door-medallion {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: 64px; height: 64px; border-radius: 50%; background: #fdf6e9; border: 2.5px solid var(--gold);
      display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(0,0,0,0.28);
      transition: opacity 0.3s ease, transform 0.4s ease;
    }
    .door-stage.opened .door-medallion { opacity: 0; transform: translate(-50%, -50%) scale(0.7); }
    .door-floral-rim { position: absolute; inset: -12px; pointer-events: none; }
    .rose-dec {
      position: absolute; width: 28px; height: 28px; border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff0f4, #f0a8be 55%, #b4476a);
      box-shadow: 0 2px 6px rgba(0,0,0,0.18);
    }
    .r1 { top: -8px; left: 48%; transform: translateX(-50%); width: 34px; height: 34px; }
    .r2 { top: 24px; left: 14px; } .r3 { top: 24px; right: 14px; } .r4 { bottom: 32px; left: -10px; } .r5 { bottom: 32px; right: -10px; }

    /* Pearl Lace Door (Holy Ivory Lace) */
    .stage-pearl { background: radial-gradient(circle, #fffdf9, var(--blush)); }
    .pearl-arch {
      width: 240px; padding: 34px 20px; border-radius: 130px 130px 16px 16px;
      border: 2px dotted var(--gold); background: rgba(255,255,255,0.72);
      box-shadow: inset 0 0 0 8px rgba(255,255,255,0.6), 0 18px 36px rgba(70,58,44,0.12);
      text-align: center;
    }
    .pearl-emblem { display: flex; justify-content: center; margin-bottom: 10px; }
    .pearl-bar { width: 120px; height: 4px; border-radius: 999px; background: rgba(0,0,0,0.08); margin: 14px auto 0; overflow: hidden; }
    .pearl-bar span { display: block; width: 100%; height: 100%; background: var(--gold); }

    /* Jharokha Lattice Door (Nikah Emerald Arch) */
    .stage-jharo { background: radial-gradient(circle at top, #103c2f, #041a14); color: #f4dfa6; }
    .stage-jharo .door-title { color: #f4dfa6; }
    .stage-jharo .door-sub, .stage-jharo .tap-lbl { color: #d4af5f; }
    .stage-jharo .tap-ring { border-color: #d4af5f; }
    .stage-jharo .tap-ring span { background: #d4af5f; }
    .jharo-lattice {
      background:
        repeating-linear-gradient(45deg, rgba(212,175,95,0.16) 0 1px, transparent 1px 14px),
        repeating-linear-gradient(-45deg, rgba(212,175,95,0.16) 0 1px, transparent 1px 14px),
        linear-gradient(160deg, var(--door), #03150f);
    }
    .jharo-flower-row {
      position: absolute; bottom: -10px; left: -12px; right: -12px;
      display: flex; justify-content: space-around; pointer-events: none;
    }
    .jharo-flower-row span {
      width: 22px; height: 22px; border-radius: 50%;
      background: radial-gradient(circle, #fffef8 30%, #e8d5a8 70%, #b89448);
      box-shadow: 0 2px 6px rgba(0,0,0,0.28);
    }

    /* Genda Marigold Curtain Door */
    .stage-genda { background: #fff4d8; }
    .genda-curtain {
      position: fixed; inset: 0; display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px;
      padding: 0 12px; pointer-events: none; opacity: 0.72;
    }
    .genda-strand {
      background: repeating-radial-gradient(circle at 50% 10px, #f59e0b 0 7px, #d97706 8px 10px, transparent 11px 22px);
    }
    .genda-card {
      position: relative; z-index: 2; width: 230px; padding: 34px 18px;
      border-radius: 120px 120px 18px 18px; background: rgba(255,253,245,0.92);
      border: 2px solid var(--gold); text-align: center; box-shadow: 0 18px 36px rgba(138,44,13,0.18);
    }
    .genda-tap-wrap {
      position: relative; z-index: 2; background: rgba(255,253,245,0.95);
      padding: 12px 24px; border-radius: 18px; box-shadow: 0 10px 26px rgba(0,0,0,0.12);
    }

    .door-copy { text-align: center; }
    .door-title { font-family: var(--f-head); font-size: 25px; color: var(--wine); line-height: 1.15; }
    .door-sub { margin-top: 4px; font-size: 10.5px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted); }
    .tap-open { border: none; background: transparent; display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; }
    .tap-ring { width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--wine); display: flex; align-items: center; justify-content: center; animation: pulseRing 1.6s ease-in-out infinite; }
    .tap-ring span { width: 15px; height: 15px; border-radius: 50%; background: var(--wine); }
    @keyframes pulseRing { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); opacity: 0.8; } }
    .tap-lbl { font-size: 10px; font-weight: 700; letter-spacing: 0.22em; color: var(--wine); }

    /* Invitation Content */
    .invite-wrap { max-width: 440px; margin: 0 auto; }

    /* Section 1: Hero Arch */
    header.front {
      position: relative;
      padding: 18px 16px 26px;
      text-align: center;
      overflow: hidden;
    }
    .frame {
      position: relative;
      border-radius: 190px 190px 20px 20px;
      overflow: hidden;
      border: 1.5px solid rgba(184, 146, 90, 0.72);
      padding: 46px 18px 34px;
      min-height: 520px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: inset 0 0 0 5px rgba(255,255,255,0.22), 0 14px 34px rgba(0,0,0,0.08);
      background: var(--paper);
    }
    .fbg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: blur(2px) brightness(0.76);
      z-index: 0;
    }
    .fveil {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(251,247,241,0.34), rgba(45,25,30,0.22) 45%, rgba(251,247,241,0.82) 92%);
      z-index: 1;
    }
    .frame-inner { position: relative; z-index: 2; width: 100%; }
    .medal {
      width: 58px; height: 58px; border-radius: 50%; margin: 0 auto 14px;
      background: rgba(255,253,249,0.92); border: 1.5px solid var(--gold);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    }
    .label-above {
      font-size: 9.5px; letter-spacing: 0.24em; text-transform: uppercase;
      color: var(--gold-lt); text-shadow: 0 1px 4px rgba(0,0,0,0.45);
      font-weight: 600; margin-bottom: 10px;
    }
    .hero-name {
      font-family: ${namesFont};
      font-weight: ${namesWeight};
      font-style: ${namesItalic};
      color: ${namesColor};
      font-size: clamp(34px, 10vw, 48px);
      line-height: 1.08;
      text-shadow: 0 2px 10px rgba(255,255,255,0.65);
    }
    .parents-sub {
      font-family: ${parFont};
      font-weight: ${parWeight};
      font-style: ${parItalic};
      color: ${parColor};
      font-size: 12px;
      line-height: 1.4;
      margin: 4px 0 8px;
    }
    .rel-cap {
      display: block; font-size: 8.5px; letter-spacing: 0.22em; font-weight: 700; opacity: 0.85;
    }
    .hero-amp {
      font-family: var(--f-script);
      font-size: 28px;
      color: var(--gold);
      margin: 2px 0;
    }
    .inv-copy {
      font-family: var(--f-head);
      font-style: italic;
      font-size: 15px;
      line-height: 1.5;
      color: var(--ink);
      max-width: 260px;
      margin: 14px auto 0;
    }

    /* Alternating Sections */
    section.in { padding: 34px 18px; text-align: center; position: relative; overflow: hidden; }
    section.blush { background: linear-gradient(180deg, rgba(249,221,227,0.34), rgba(249,221,227,0.52)); }
    .eyebrow { font-size: 9.5px; font-weight: 700; letter-spacing: 0.26em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
    .sec-h { font-family: var(--f-head); font-size: 28px; font-weight: 600; color: var(--wine); margin: 0 0 18px; }

    /* Reveal Widgets */
    .rose-btn {
      position: relative; width: 176px; height: 176px; margin: 4px auto 14px; border-radius: 50%;
      background: radial-gradient(circle, #fff8fa, #f3dbe3);
      display: flex; align-items: center; justify-content: center; cursor: pointer;
      box-shadow: 0 14px 30px rgba(138,31,61,0.14); user-select: none;
    }
    .prg-ring { position: absolute; inset: -4px; width: 184px; height: 184px; transform: rotate(-90deg); pointer-events: none; z-index: 4; }
    .prg-ring circle { fill: none; stroke: var(--gold); stroke-width: 3; stroke-dasharray: 534; stroke-dashoffset: 534; transition: stroke-dashoffset 0.55s ease; }
    .rose-btn.holding .prg-ring circle, .rose-btn.bloomed .prg-ring circle { stroke-dashoffset: 0; }
    .petal {
      position: absolute; width: var(--sz); height: var(--sz); border-radius: 65% 35% 65% 35%;
      background: radial-gradient(circle at 30% 30%, #fff, var(--pc));
      box-shadow: 0 2px 6px rgba(90,20,42,0.16);
      transform: rotate(var(--ang)) translate(calc(var(--dist) * 0.45)) rotate(45deg);
      transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease;
    }
    .rose-btn.holding .petal, .rose-btn.bloomed .petal { transform: rotate(calc(var(--ang) + 28deg)) translate(var(--dist)) scale(1.16) rotate(45deg); }
    .rose-btn.bloomed .petal { opacity: 0.22; }
    .rose-center {
      position: relative; z-index: 5; font-size: 11px; font-weight: 700; color: #fff;
      background: var(--wine); padding: 8px 14px; border-radius: 999px;
      opacity: 0; transform: scale(0.8); transition: all 0.35s ease;
    }
    .rose-btn.bloomed .rose-center { opacity: 1; transform: scale(1); }

    /* Ring Box */
    .ringbox {
      position: relative; width: 220px; height: 170px; margin: 0 auto 14px;
      border-radius: 18px; background: var(--paper); border: 1px solid rgba(184,146,90,0.45);
      display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 16px;
    }
    .rg-slot {
      width: 110px; height: 52px; border-radius: 12px; border: 1.5px dashed var(--gold);
      display: flex; align-items: center; justify-content: center; font-size: 10.5px; color: var(--muted);
    }
    .rg-slot.done { background: var(--blush); color: var(--wine); font-weight: 700; border-style: solid; }
    .rg-ring {
      width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--gold);
      background: var(--ivory); font-size: 26px; cursor: pointer;
    }

    /* Star Box */
    .starbox {
      position: relative; width: 210px; height: 170px; margin: 0 auto 14px;
      border-radius: 18px; background: #0d2b22; border: 1.5px solid var(--gold);
    }
    .star-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .stb {
      position: absolute; transform: translate(-50%, -50%); width: 28px; height: 28px;
      border-radius: 50%; border: none; background: transparent; color: #f4dfa6; font-size: 18px; cursor: pointer;
    }
    .stb.lit { color: #fff; text-shadow: 0 0 10px #f4dfa6; transform: translate(-50%, -50%) scale(1.25); }

    /* Dial Box */
    .dialbox {
      position: relative; width: 176px; height: 176px; margin: 0 auto 14px;
      display: flex; align-items: center; justify-content: center;
    }
    .dl-dots { position: absolute; inset: 0; pointer-events: none; }
    .dl-dot {
      position: absolute; width: 9px; height: 9px; border-radius: 50%;
      background: rgba(0,0,0,0.12); transform: translate(-50%, -50%);
    }
    .dl-dot.lit { background: var(--gold); box-shadow: 0 0 6px var(--gold); }
    .dial-disc {
      width: 118px; height: 118px; border-radius: 50%; border: 2px solid var(--gold);
      background: var(--paper); color: var(--wine); font-size: 44px; cursor: pointer;
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .hint-pill {
      display: inline-block; padding: 6px 15px; border-radius: 999px; background: var(--paper);
      border: 1px solid rgba(0,0,0,0.06); font-size: 11px; color: var(--muted);
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }

    .date-revealed-box {
      margin-top: 16px; padding: 16px; border-radius: 18px; background: var(--paper);
      border: 1px solid rgba(184,146,90,0.4); box-shadow: 0 8px 22px rgba(0,0,0,0.05);
    }
    .big-date { font-family: var(--f-head); font-size: 20px; color: var(--wine); }
    .countdown { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 12px; }
    .cd-cell { padding: 8px 4px; border-radius: 10px; background: var(--ivory); }
    .cd-num { font-size: 17px; font-weight: 700; color: var(--wine); }
    .cd-lbl { font-size: 9px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); }
    .cal-btn {
      margin-top: 12px; padding: 9px 18px; border-radius: 999px; border: none;
      background: var(--wine); color: #fff; font-size: 11px; font-weight: 600;
      letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer;
    }

    /* Functions 252x392 Card Deck */
    .ev-track {
      display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory;
      padding: 6px 46px 16px; scrollbar-width: none;
    }
    .ev-track::-webkit-scrollbar { display: none; }
    .ev-card {
      position: relative; flex: 0 0 252px; height: 392px; scroll-snap-align: center;
      border-radius: 26px; background: var(--paper); overflow: hidden;
      box-shadow: 0 0 0 1px rgba(184,146,90,0.45), 0 20px 34px rgba(90,30,40,0.18);
      display: flex; flex-direction: column; justify-content: flex-end; text-align: center;
    }
    .ev-card .scene {
      position: absolute; top: 0; left: 0; width: 100%; height: 64%;
      object-fit: cover; filter: blur(2.6px) saturate(1.15);
    }
    .ev-card .shade {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, transparent 20%, var(--paper) 62%);
    }
    .ev-card .ill {
      position: relative; z-index: 2; width: 54px; height: 54px; border-radius: 50%;
      margin: 0 auto 10px; background: var(--paper); border: 1.5px solid var(--gold-lt);
      display: flex; align-items: center; justify-content: center; font-size: 24px;
      box-shadow: 0 6px 14px rgba(0,0,0,0.1);
    }
    .ev-content { position: relative; z-index: 2; padding: 0 16px 22px; }
    .ewhen { font-size: 10px; font-weight: 700; letter-spacing: 0.2em; color: var(--muted); }
    .ev-card h3 { font-family: var(--f-head); font-size: 26px; font-weight: 600; color: var(--wine); margin: 4px 0 6px; }
    .place { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .dressrow {
      margin: 10px auto 0; display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 12px; border-radius: 999px; background: var(--ivory); font-size: 11px; font-weight: 600;
    }
    .fn-dot { width: 10px; height: 10px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.2); }
    .swipe-hint { font-size: 9.5px; letter-spacing: 0.22em; color: var(--muted); font-weight: 600; margin-top: 8px; }

    /* Circular 3D Gallery */
    .orb-track {
      display: flex; align-items: center; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory;
      padding: 10px 64px 16px; scrollbar-width: none;
    }
    .orb-track::-webkit-scrollbar { display: none; }
    .gal-orb {
      margin: 0; flex: 0 0 198px; scroll-snap-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 8px;
    }
    .gal-orb-ring {
      width: 198px; height: 198px; border-radius: 50%; overflow: hidden;
      border: 4px solid #fff; box-shadow: 0 14px 28px rgba(0,0,0,0.16);
    }
    .gal-orb-ring img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .gal-orb figcaption { font-size: 12px; color: var(--muted); font-style: italic; }

    /* Location & Illustrated Map */
    .bgword {
      position: absolute; top: 52%; left: 50%; transform: translate(-50%, -50%);
      font-family: var(--f-head); font-style: italic; font-size: 64px;
      color: var(--wine); opacity: 0.06; white-space: nowrap; pointer-events: none;
    }
    .map-card {
      position: relative; border-radius: 20px; overflow: hidden; background: #f2ece1;
      border: 1px solid rgba(184,146,90,0.35); box-shadow: 0 12px 26px rgba(0,0,0,0.08);
      margin-bottom: 16px; height: 170px;
    }
    .map-float {
      position: absolute; left: 12px; bottom: 12px; background: rgba(255,255,255,0.95);
      border-radius: 12px; padding: 8px 12px; text-align: left; box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    }
    .map-float strong { display: block; font-family: var(--f-head); font-size: 13.5px; color: var(--wine); }
    .map-float span { font-size: 10.5px; color: var(--muted); }
    .vname { font-family: var(--f-head); font-size: 22px; color: var(--wine); margin: 4px 0; }
    .addr { font-size: 12.5px; color: var(--muted); margin: 0 0 14px; }
    .loc-btns { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
    .btn-dir {
      padding: 10px 18px; border-radius: 999px; background: var(--wine); color: #fff;
      text-decoration: none; font-size: 10.5px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
    }
    .btn-copy {
      padding: 10px 18px; border-radius: 999px; background: var(--paper); color: var(--wine);
      border: 1px solid rgba(138,31,61,0.32); font-size: 10.5px; font-weight: 700;
      letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer;
    }

    /* Welcome & Footer */
    .welcome-h { font-family: var(--f-head); font-size: 26px; color: var(--wine); margin: 6px 0 12px; line-height: 1.25; }
    .inv-footer {
      padding: 18px 14px 28px; text-align: center; font-size: 11px; color: var(--muted);
      background: linear-gradient(180deg, rgba(249,221,227,0.52), rgba(210,165,178,0.45));
    }
    .inv-footer-pill {
      display: inline-block; margin-left: 6px; padding: 4px 10px; border-radius: 999px;
      background: var(--wine); color: #fff; text-decoration: none; font-size: 10px; font-weight: 700;
    }

    .music-fab {
      position: fixed; right: 14px; bottom: 14px; z-index: 60; width: 38px; height: 38px;
      border-radius: 50%; border: 1px solid var(--gold); background: var(--paper);
      color: var(--wine); font-size: 16px; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.16);
    }
  </style>
</head>
<body>
  ${playOverlayHtml}

  <main class="invite-wrap">
    <header class="front" data-sec="opening">
      <div class="frame">
        ${coverSrc ? `<img class="fbg" src="${coverSrc}" alt="" style="transform:translate(${state.cover.x * 0.55}px, ${state.cover.y * 0.55}px) scale(${state.cover.scale});" />` : ''}
        <div class="fveil"></div>
        <div class="frame-inner" data-sec="couple">
          ${emblemHtml}
          ${state.lineAbove ? `<div class="label-above">${esc(state.lineAbove)}</div>` : ''}
          ${coupleBlockHtml}
          ${state.invitationLine ? `<p class="inv-copy">${esc(state.invitationLine)}</p>` : ''}
        </div>
      </div>
    </header>

    <section class="blush in" id="date" data-sec="date">
      ${buildRevealWidgetHtml(state, theme, formattedMainDate)}

      ${state.mainDate ? `
        <div class="date-revealed-box" id="dateBox">
          <div class="big-date">${esc(formattedMainDate)}</div>
          ${(formattedMainTime || state.mainTimeLabel) ? `
            <div style="margin-top:4px;font-size:12.5px;color:var(--muted);">
              ${esc([formattedMainTime, state.mainTimeLabel].filter(Boolean).join(' · '))}
            </div>
          ` : ''}
          <div class="countdown">
            <div class="cd-cell"><div class="cd-num" id="cdD">0</div><div class="cd-lbl">Days</div></div>
            <div class="cd-cell"><div class="cd-num" id="cdH">0</div><div class="cd-lbl">Hrs</div></div>
            <div class="cd-cell"><div class="cd-num" id="cdM">0</div><div class="cd-lbl">Min</div></div>
            <div class="cd-cell"><div class="cd-num" id="cdS">0</div><div class="cd-lbl">Sec</div></div>
          </div>
          ${state.showAddToCalendar ? `<button type="button" id="addToCalBtn" class="cal-btn">📅 Add to calendar</button>` : ''}
        </div>
      ` : ''}
    </section>

    ${showFunctionsSec ? `
      <section class="in" data-sec="functions">
        <div class="eyebrow">SWIPE THROUGH THE CELEBRATIONS</div>
        <h2 class="sec-h">Wedding Festivities</h2>
        <div class="ev-track">${fnCardsHtml}</div>
        <div class="swipe-hint">‹ › SWIPE TO SEE EVERY FUNCTION</div>
      </section>
    ` : ''}

    ${state.photos.length ? `
      <section class="blush in" data-sec="photos">
        <div class="eyebrow">MOMENTS</div>
        <h2 class="sec-h">${esc(state.galleryHeading || 'Our Story')}</h2>
        <div class="orb-track">${photosHtml}</div>
        <div class="swipe-hint">‹ › SWIPE TO SEE MORE</div>
      </section>
    ` : ''}

    ${hasVenue || mode === 'live' ? `
      <section class="in" data-sec="venue">
        ${state.cityWord ? `<div class="bgword">${esc(state.cityWord)}</div>` : ''}
        <div style="position:relative;z-index:1;">
          <div class="eyebrow">LOCATION</div>
          <h2 class="sec-h">How to Reach</h2>
          <div class="map-card">
            <svg viewBox="0 0 360 170" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
              <rect width="360" height="170" fill="#efe8dc"/>
              <path d="M0 35 Q110 5 220 40 T360 22 L360 0 L0 0 Z" fill="#e2d7c5"/>
              <ellipse cx="220" cy="74" rx="56" ry="30" fill="#d3dee0"/>
              <path d="M25 140 Q110 96 185 112 T305 70" fill="none" stroke="#8a1f3d" stroke-width="3" stroke-dasharray="6 5"/>
              <circle cx="305" cy="64" r="10" fill="#8a1f3d"/>
              <circle cx="305" cy="64" r="4" fill="#fff"/>
            </svg>
            <div class="map-float">
              <strong>${esc(state.venueName || 'Venue Name')}</strong>
              <span>Tap to open in Maps</span>
            </div>
          </div>
          <div class="vname">${esc(state.venueName || 'Add Venue Name')}</div>
          <p class="addr">${esc(state.venueAddress || 'Add full address in Section 6')}</p>
          <div class="loc-btns">
            ${mapsUrl ? `<a class="btn-dir" href="${esc(mapsUrl)}" target="_blank" rel="noopener noreferrer">➤ GET DIRECTIONS</a>` : ''}
            <button type="button" class="btn-copy" id="copyAddrBtn">COPY ADDRESS</button>
          </div>
        </div>
      </section>
    ` : ''}

    ${(state.welcomeMsg || state.signOff || state.extraLine) ? `
      <section class="blush in" data-sec="welcome">
        <div class="bgword">Forever.</div>
        <div style="position:relative;z-index:1;">
          <div class="eyebrow">WITH LOVE</div>
          ${state.welcomeMsg ? `<h2 class="welcome-h">${esc(state.welcomeMsg)}</h2>` : ''}
          ${state.signOff ? `<div style="font-family:var(--f-head);font-size:18px;color:var(--wine);margin-top:8px;">${esc(state.signOff)}</div>` : ''}
          ${state.extraLine ? `<div style="font-size:12.5px;color:var(--muted);margin-top:6px;">${esc(state.extraLine)}</div>` : ''}
        </div>
      </section>
    ` : ''}

    <footer class="inv-footer">
      <div>Trusted by <strong>3,566</strong> people <span style="color:#d99a26;">★★★★★</span></div>
      <div style="margin-top:6px;">aikathekedaar.in/invite <a class="inv-footer-pill" href="https://aikathekedaar.in/invite" target="_blank" rel="noopener noreferrer">Make your own</a></div>
    </footer>
  </main>

  ${(mode === 'play' || isExport) ? `<button type="button" id="musicFab" class="music-fab" title="Toggle music">♪</button>` : ''}

  <script>
    (function() {
      var loader = document.getElementById('loaderOverlay');
      var doors = document.getElementById('doorStage');
      var tapBtn = document.getElementById('tapOpenBtn');
      if (loader && doors) {
        setTimeout(function() {
          loader.style.opacity = '0';
          doors.hidden = false;
          setTimeout(function() { loader.remove(); }, 420);
        }, 800);
      }

      var musicPlaying = false;
      var audioEl = null;
      var audioTimer = null;
      var audioSrc = ${JSON.stringify(isExport ? resolveSrc('audio', track.file) : (state.music.customSrc || track.file))};
      var startSec = ${Number(state.music.startSec) || 0};
      var loopLen = ${Number(state.music.loopLen) || 0};

      function startAudio() {
        if (musicPlaying) return;
        musicPlaying = true;
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'guestPlayMusic' }, '*');
          return;
        }
        if (audioSrc) {
          audioEl = new Audio(audioSrc);
          audioEl.addEventListener('loadedmetadata', function() {
            try { audioEl.currentTime = startSec; } catch(e){}
            audioEl.play().catch(function(){});
          });
          audioEl.play().catch(function(){});
          audioTimer = setInterval(function() {
            if (!audioEl || !musicPlaying) return;
            var end = loopLen > 0 ? startSec + loopLen : (audioEl.duration || 999);
            if (audioEl.currentTime >= end || audioEl.ended) {
              try { audioEl.currentTime = startSec; audioEl.play().catch(function(){}); } catch(e){}
            }
          }, 150);
        }
      }

      function stopAudio() {
        musicPlaying = false;
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'guestStopMusic' }, '*');
        }
        if (audioTimer) clearInterval(audioTimer);
        if (audioEl) audioEl.pause();
      }

      if (tapBtn && doors) {
        tapBtn.addEventListener('click', function() {
          doors.classList.add('opened');
          startAudio();
        });
      }

      var mFab = document.getElementById('musicFab');
      if (mFab) {
        mFab.addEventListener('click', function() {
          if (musicPlaying) { stopAudio(); mFab.style.opacity = '0.5'; }
          else { startAudio(); mFab.style.opacity = '1'; }
        });
      }

      // Reveal triggers
      var rev = document.getElementById('revealTrigger');
      if (rev) {
        var revealType = ${JSON.stringify(theme.revealType)};
        if (revealType === 'ring') {
          var ring = document.getElementById('rgRing');
          var slot = document.getElementById('rgSlot');
          if (ring && slot) {
            ring.addEventListener('click', function() {
              slot.classList.add('done');
              slot.innerHTML = 'A perfect fit…';
              ring.style.display = 'none';
            });
          }
        } else if (revealType === 'star') {
          var stars = rev.querySelectorAll('.stb');
          var svg = document.getElementById('starSvg');
          var lit = [];
          stars.forEach(function(b) {
            b.addEventListener('click', function() {
              if (!b.classList.contains('lit')) {
                b.classList.add('lit');
                lit.push(b);
                if (lit.length > 1 && svg) {
                  var prev = lit[lit.length - 2];
                  var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                  line.setAttribute('x1', prev.style.left);
                  line.setAttribute('y1', prev.style.top);
                  line.setAttribute('x2', b.style.left);
                  line.setAttribute('y2', b.style.top);
                  line.setAttribute('stroke', '#f4dfa6');
                  line.setAttribute('stroke-width', '1.4');
                  svg.appendChild(line);
                }
                var h = document.getElementById('revHint');
                if (h) h.textContent = lit.length >= stars.length ? 'Written in the stars…' : (stars.length - lit.length) + ' more stars…';
              }
            });
          });
        } else if (revealType === 'dial') {
          var disc = document.getElementById('dialDisc');
          var dots = document.querySelectorAll('#dlDots .dl-dot');
          var rot = 0;
          if (disc) {
            disc.addEventListener('click', function() {
              rot += 360;
              disc.style.transform = 'rotate(' + rot + 'deg)';
              dots.forEach(function(d) { d.classList.add('lit'); });
              var h = document.getElementById('revHint');
              if (h) h.textContent = 'Unlocked!';
            });
          }
        } else {
          var holdTimer = null;
          var bloom = function() { rev.classList.add('bloomed'); };
          rev.addEventListener('pointerdown', function() {
            rev.classList.add('holding');
            holdTimer = setTimeout(bloom, 380);
          });
          rev.addEventListener('pointerup', function() {
            clearTimeout(holdTimer);
            rev.classList.remove('holding');
            bloom();
          });
          rev.addEventListener('click', bloom);
        }
      }

      // Copy address
      var copyBtn = document.getElementById('copyAddrBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function() {
          var full = ${JSON.stringify([state.venueName, state.venueAddress].filter(Boolean).join(', '))};
          if (navigator.clipboard && full) {
            navigator.clipboard.writeText(full).catch(function(){});
          }
          copyBtn.textContent = 'COPIED!';
          setTimeout(function() { copyBtn.textContent = 'COPY ADDRESS'; }, 1600);
        });
      }

      // Live Countdown
      var mainDateStr = ${JSON.stringify(state.mainDate || '')};
      if (mainDateStr) {
        var targetTs = new Date(mainDateStr + 'T' + (${JSON.stringify(state.mainTime || '10:00')}) + ':00').getTime();
        function tickCd() {
          var diff = Math.max(0, targetTs - Date.now());
          var elD = document.getElementById('cdD');
          if (elD) {
            elD.textContent = Math.floor(diff / 86400000);
            document.getElementById('cdH').textContent = Math.floor((diff % 86400000) / 3600000);
            document.getElementById('cdM').textContent = Math.floor((diff % 3600000) / 60000);
            document.getElementById('cdS').textContent = Math.floor((diff % 60000) / 1000);
          }
        }
        tickCd();
        setInterval(tickCd, 1000);
      }

      // Add to calendar
      var calBtn = document.getElementById('addToCalBtn');
      if (calBtn && mainDateStr) {
        calBtn.addEventListener('click', function() {
          var dt = mainDateStr.replace(/-/g, '');
          var ics = [
            'BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT',
            'DTSTART;VALUE=DATE:' + dt,
            'SUMMARY:' + ${JSON.stringify(ogTitle)},
            'LOCATION:' + ${JSON.stringify([state.venueName, state.venueAddress].filter(Boolean).join(', '))},
            'END:VEVENT','END:VCALENDAR'
          ].join('\\r\\n');
          var blob = new Blob([ics], { type: 'text/calendar' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'invitation.ics';
          a.click();
        });
      }

      window.addEventListener('message', function(e) {
        if (e.data && e.data.type === 'scrollTo' && e.data.section) {
          var target = document.querySelector('[data-sec="' + e.data.section + '"]');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    })();
  </script>
</body>
</html>`;
}
