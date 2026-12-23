/**
 * Sponsalia 34-Template Minimalism HTML/CSS Compiler
 * Produces faithful standalone invitation HTML for Live Edit, Play Preview, Hosted /p/<slug>, and ZIP export.
 */
import {
  SPONSALIA_CSS_FILES,
  SPONSALIA_SEALS,
  SPONSALIA_SONGS,
  SPONSALIA_SHARED_PALETTES,
  SPONSALIA_TEMPLATE_PALETTES,
  SPONSALIA_TOILE_COLOURWAYS,
  SPONSALIA_FONT_SETS,
  getSponsaliaTemplate,
} from './sponsaliaCatalog.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtReadableDate(iso) {
  if (!iso) return { ddmm: '19 · 06', yyyy: '2027', full: 'Saturday, June 19, 2027' };
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return { ddmm: iso, yyyy: '', full: iso };
  const day = String(d.getDate()).padStart(2, '0');
  const moNum = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = String(d.getFullYear());
  const full = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  return { ddmm: `${day} · ${moNum}`, yyyy, full };
}

function hexMixVars(accent = '#6e1628', bg = '#fbf7f2', ink = '#241819', deep = '') {
  return {
    '--c-gold-500': accent,
    '--c-gold-400': accent,
    '--c-wine-900': deep || accent,
    '--c-wine-800': deep || accent,
    '--c-wine-700': accent,
    '--c-wine-600': accent,
    '--c-wine-500': accent,
    '--c-ivory-50': bg,
    '--c-ivory-100': bg,
    '--c-ink-900': ink,
    '--c-ink-700': ink,
    '--t-accent': accent,
    '--t-bg': bg,
    '--t-bg-deep': deep || accent,
    '--t-ink': ink,
  };
}

export function computeSponsaliaCssVars(sp, tpl) {
  const vars = { ...(tpl.baseVars || {}) };
  if (tpl.id === 'toile-bleu') {
    const cw = SPONSALIA_TOILE_COLOURWAYS[sp.colourway || 'blu'] || {};
    Object.assign(vars, cw);
  }
  if (sp.palette === 'custom' && sp.paletteCustom) {
    Object.assign(
      vars,
      hexMixVars(sp.paletteCustom.accent, sp.paletteCustom.bg, sp.paletteCustom.ink, sp.paletteCustom.deep)
    );
  } else if (sp.palette && sp.palette !== 'originale') {
    const tplPal = SPONSALIA_TEMPLATE_PALETTES[tpl.id]?.[sp.palette];
    const sharedPal = SPONSALIA_SHARED_PALETTES[sp.palette]?.vars;
    Object.assign(vars, tplPal || sharedPal || {});
  }
  if (sp.fonts && sp.fonts !== 'originale' && SPONSALIA_FONT_SETS[sp.fonts]?.vars) {
    Object.assign(vars, SPONSALIA_FONT_SETS[sp.fonts].vars);
  }
  if (sp.fascia === 'scura' && sp.paletteCustom?.deep) {
    vars['--fascia-scura'] = sp.paletteCustom.deep;
  } else if (sp.fascia === 'chiara' && sp.paletteCustom?.bg) {
    vars['--fascia-carta'] = sp.paletteCustom.bg;
  }
  return vars;
}

function assetUrl(url, assetPrefix = '') {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (assetPrefix === './') {
    return url.startsWith('/') ? `.${url}` : url;
  }
  if (assetPrefix) {
    return url.startsWith('/') ? `${assetPrefix}${url}` : `${assetPrefix}/${url}`;
  }
  return url;
}

function cssVarsToInline(vars, assetPrefix = '') {
  return Object.entries(vars)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => {
      let val = String(v);
      if (assetPrefix && val.includes('/assets/sponsalia/')) {
        val = val.replace(/\/assets\/sponsalia\//g, assetPrefix === './' ? './assets/sponsalia/' : `${assetPrefix}/assets/sponsalia/`);
      }
      return `${k}:${val}`;
    })
    .join(';');
}

const DOODLE_PATHS = [
  '<ellipse class="gs-wash gs-wash--gold" cx="86" cy="78" rx="44" ry="28"></ellipse><g class="gs-ink-line" fill="none"><path d="M26 56 q 0 26 30 28 q 28 -2 28 -26 l -58 -2 Z"/><path d="M56 84 l -2 44 m -16 4 q 18 -10 36 0"/></g>',
  '<ellipse class="gs-wash gs-wash--rosa" cx="80" cy="100" rx="48" ry="40" opacity="0.7"></ellipse><g class="gs-ink-line" fill="none"><path d="M38 142 l 2 -64 l 76 -4 l 4 68"/><path d="M32 78 l 46 -34 l 46 30"/><path d="M64 142 l 0 -34 q 14 -14 28 0 l 0 34"/><circle cx="78" cy="64" r="9"/></g>',
  '<ellipse class="gs-wash gs-wash--salvia" cx="85" cy="104" rx="52" ry="30" opacity="0.8"></ellipse><g class="gs-ink-line" fill="none"><path d="M22 90 q 63 -14 126 0"/><path d="M26 90 q -4 34 6 52 q 24 10 53 10 q 29 0 53 -10 q 10 -18 6 -52"/><path d="M85 84 l 0 -22"/></g>',
  '<ellipse class="gs-wash gs-wash--rosa" cx="85" cy="98" rx="46" ry="36"></ellipse><g class="gs-ink-line" fill="none"><path d="M40 142 l 2 -28 l 88 0 l 2 28"/><path d="M52 114 l 2 -26 l 64 0 l 2 26"/><path d="M64 88 l 2 -22 l 40 0 l 2 22"/><circle cx="74" cy="60" r="3"/><circle cx="98" cy="60" r="3"/></g>',
  '<circle class="gs-wash gs-wash--gold" cx="85" cy="86" r="38" opacity="0.8"></circle><g class="gs-ink-line" fill="none"><circle cx="85" cy="84" r="36"/><path d="M34 60 l -12 -8 m 14 50 l -14 6 m 114 -48 l 12 -8"/></g>',
  '<ellipse class="gs-wash gs-wash--salvia" cx="86" cy="108" rx="52" ry="26" opacity="0.7"></ellipse><g class="gs-ink-line" fill="none"><path d="M26 118 q 2 -22 26 -24 q 10 -22 38 -22 q 26 0 36 22 q 22 4 24 24 l -8 4 l -108 0 Z"/><circle cx="56" cy="122" r="11"/><circle cx="118" cy="122" r="11"/></g>',
];

function renderHero(sp, tpl, assetPrefix) {
  const n1 = esc(sp.couple.nameA || 'Emily');
  const n2 = esc(sp.couple.nameB || 'James');
  const mono = esc(sp.meta.monogram || `${(sp.couple.nameA || 'E')[0]} & ${(sp.couple.nameB || 'J')[0]}`);
  const eyebrow = esc(sp.hero.eyebrow || '');
  const kicker = esc(sp.hero.kicker || '');
  const place = esc(sp.hero.place || '');
  const { ddmm, yyyy, full } = fmtReadableDate(sp.couple.weddingDate);
  const dateDisplay = esc(sp.hero.dateLong || full);
  const heroPhoto = assetUrl(sp.hero.image || tpl.defaultHeroImage || '', assetPrefix);
  const nameCh = Math.max(n1.length, n2.length, 4);

  const sealMark = `<span class="seal" aria-hidden="true"><span class="seal__mark" style="--mono-ch:${Math.max(mono.length, 3)}">${mono}</span></span>`;
  const scrollCue = `<a class="scroll-cue" href="#countdown" aria-label="Scroll"><span aria-hidden="true">↓</span></a>`;

  if (tpl.id === 'sponsalia-n1') {
    const coverImg = assetUrl(sp.hero.image || '/assets/sponsalia/images/demo/nord/n1-copertina.webp', assetPrefix);
    const cutoutImg = assetUrl('/assets/sponsalia/images/demo/nord/n1-ritaglio.webp', assetPrefix);
    const hasCutout = !sp.hero.image || sp.hero.image.includes('n1-copertina');
    return `
      <header class="hero hI2kYG_copertina" id="top" data-screen-label="Hero" data-modo="${hasCutout ? 'ritaglio' : 'foto'}">
        <div class="hI2kYG_foglio" style="--n1-cima:0.2">
          <img class="hI2kYG_foto" src="${esc(coverImg)}" alt="${n1} &amp; ${n2}" />
          <div class="hI2kYG_testata" aria-hidden="true" data-iniziali="">
            <span class="hI2kYG_heroTestata">${esc(sp.couple.nameA?.[0] || 'E')} <span class="hI2kYG_amp">&amp;</span> ${esc(sp.couple.nameB?.[0] || 'J')}</span>
          </div>
          ${hasCutout ? `<img class="hI2kYG_ritaglio" src="${esc(cutoutImg)}" alt="" aria-hidden="true" style="left:0%;top:15.6%;width:100%;height:84.4%" />` : ''}
        </div>
        <span class="hI2kYG_velo" aria-hidden="true"></span>
        <div class="wrap hero__inner hI2kYG_righe">
          ${eyebrow ? `<p class="hero__eyebrow" data-reveal style="--reveal-delay:0.05s">${eyebrow}</p>` : ''}
          <h1 class="hero__names" data-reveal style="--name-ch:${nameCh};--reveal-delay:0.45s">
            <span class="reveal-line"><span class="name name--a">${n1}</span></span>
            ${n2 ? `<span class="reveal-line"><span class="name name--b"><span class="hero__amp" aria-hidden="true">&amp; </span>${n2}</span></span>` : ''}
          </h1>
          ${kicker ? `<p class="hero__kicker" data-reveal style="--reveal-delay:0.9s">${kicker}</p>` : ''}
          <div class="hI2kYG_meta" data-reveal style="--reveal-delay:1.2s">
            <span class="hI2kYG_filetto" aria-hidden="true"></span>
            ${place ? `<p class="hI2kYG_luogo">${place}</p>` : ''}
            <p class="hI2kYG_numero">${esc(ddmm)} · ${esc(yyyy)}</p>
          </div>
        </div>
        ${scrollCue}
      </header>
    `;
  }

  if (tpl.id === 'batticuore') {
    const cutout = assetUrl('/assets/sponsalia/images/demo/nord/cuore-ritaglio.webp', assetPrefix);
    const stroke = assetUrl('/assets/sponsalia/images/demo/nord/cuore-contorno.webp', assetPrefix);
    const figura = `
      <div class="wffSnG_copertina" data-modo="${sp.hero.image && !sp.hero.image.includes('cuore') ? 'foto' : 'coppia'}">
        <div class="wffSnG_sopra" aria-hidden="true">
          <span class="wffSnG_nastro"></span>
          <span class="wffSnG_sparso wffSnG_sparsoStella"></span>
          <span class="wffSnG_sparso wffSnG_sparsoRaggi"></span>
          <span class="wffSnG_sparso wffSnG_sparsoCorona"></span>
          <span class="wffSnG_sparso wffSnG_sparsoStelle"></span>
          <span class="wffSnG_sparso wffSnG_sparsoFiocco"></span>
        </div>
        <div class="wffSnG_cuore" data-reveal style="--reveal-delay:0.75s">
          <span class="wffSnG_balza" aria-hidden="true"></span>
          <span class="wffSnG_cuorePieno" aria-hidden="true"></span>
          <span class="wffSnG_trama" aria-hidden="true"><span></span></span>
          ${sp.hero.image && !sp.hero.image.includes('cuore')
            ? `<img class="wffSnG_foto" src="${esc(heroPhoto)}" alt="${n1} &amp; ${n2}" />`
            : `<div class="wffSnG_coppia" style="--bc-ar:0.95"><img class="wffSnG_coppiaFoto" src="${esc(cutout)}" alt="${n1} &amp; ${n2}" /><span class="wffSnG_tratto" aria-hidden="true" style="--bc-tratto:url('${esc(stroke)}')"></span></div>`
          }
        </div>
      </div>
    `;
    return renderDefaultHero(sp, { n1, n2, mono, eyebrow, kicker, place, dateDisplay, nameCh, heroPhoto: '', figura, sigilloSopra: false });
  }

  if (tpl.id === 'villa-aurora') {
    const cardArt = assetUrl('/assets/sponsalia/images/invite/villa-aurora-card.webp', assetPrefix);
    return `
      <header class="va-hero va-hero--shown" id="top" data-screen-label="Hero">
        ${heroPhoto ? `<img class="va-hero__photo" src="${esc(heroPhoto)}" alt="${n1} &amp; ${n2}" />` : ''}
        <div class="va-hero__scrim" aria-hidden="true"></div>
        <div class="va-hero__body">
          <h1 class="va-hero__names is-in" style="--name-ch:${nameCh}">
            <span class="reveal-line is-in"><span class="name name--a">${n1}</span></span>
            ${n2 ? `<span class="reveal-line va-hero__line2 is-in"><span class="va-hero__amp" aria-hidden="true">&amp;</span><span class="name name--b">${n2}</span></span>` : ''}
          </h1>
          ${eyebrow ? `<p class="va-hero__kicker is-in">${eyebrow}</p>` : ''}
          <svg class="va-hero__orn is-in" viewBox="0 0 260 28" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
            <line x1="2" y1="14" x2="100" y2="14" stroke-opacity="0.7"></line>
            <line x1="160" y1="14" x2="258" y2="14" stroke-opacity="0.7"></line>
            <path d="M130 6 L136 14 L130 22 L124 14 Z"></path>
            <circle cx="113" cy="14" r="1.3" fill="currentColor" stroke="none"></circle>
            <circle cx="147" cy="14" r="1.3" fill="currentColor" stroke="none"></circle>
          </svg>
        </div>
        <div class="va-card" data-envelope>
          <img class="va-card__art" src="${esc(cardArt)}" alt="" aria-hidden="true" data-envelope-art />
          <div class="va-card__body">
            <div class="va-card__stack">
              <span class="va-card__place">${place}</span>
              <span class="va-card__div" aria-hidden="true"></span>
              <div class="va-card__date"><span>${esc(ddmm)}</span><span class="va-card__rule" aria-hidden="true"></span><span>${esc(yyyy)}</span></div>
            </div>
            <a class="va-card__scroll" href="#countdown" aria-label="Scroll down"><span>Scroll</span><span class="va-card__arrow" aria-hidden="true">↓</span></a>
          </div>
        </div>
      </header>
    `;
  }

  if (tpl.id === 'villa-cortina') {
    const laceArt = assetUrl('/assets/sponsalia/images/invite/pizzo-cortina.webp', assetPrefix);
    return `
      <header class="vc-hero" id="top" data-screen-label="Hero">
        ${heroPhoto ? `<img class="vc-hero__photo" src="${esc(heroPhoto)}" alt="${n1} &amp; ${n2}" />` : ''}
        <div class="vc-lace">
          <img class="vc-lace__art" src="${esc(laceArt)}" alt="" aria-hidden="true" />
          <div class="vc-lace__body">
            ${eyebrow ? `<p class="vc-lace__eyebrow">${eyebrow}</p>` : ''}
            <h1 class="vc-lace__names" style="--name-ch:${nameCh}">
              <span class="vc-lace__line"><span class="name name--a">${n1}</span></span>
              ${n2 ? `<span class="vc-lace__line vc-lace__line2"><span class="vc-lace__amp" aria-hidden="true">&amp;</span><span class="name name--b">${n2}</span></span>` : ''}
            </h1>
            <span class="vc-lace__div" aria-hidden="true"></span>
            <div class="vc-lace__date"><span>${esc(ddmm)}</span><span class="vc-lace__rule" aria-hidden="true"></span><span>${esc(yyyy)}</span></div>
            <p class="vc-lace__place">${place}</p>
          </div>
        </div>
        <a class="vc-scroll" href="#countdown"><span>Scroll</span><span class="vc-scroll__arrow" aria-hidden="true">↓</span></a>
      </header>
    `;
  }

  if (tpl.id === 'toile-bleu') {
    return `
      <header class="tb-hero" id="top" data-screen-label="Hero">
        <div class="tb-hero__card">
          <div class="tb-hero__track">
            <div class="tb-hero__ink is-in" data-reveal>
              ${eyebrow ? `<p class="tb-hero__eyebrow">${eyebrow}</p>` : ''}
              <h1 class="tb-hero__names" style="--name-ch:${nameCh}">
                <span class="name name--a">${n1}</span>
                ${n2 ? `<span class="tb-hero__amp" aria-hidden="true">&amp;</span><span class="name name--b">${n2}</span>` : ''}
              </h1>
              <span class="tb-hero__div" aria-hidden="true"></span>
              <p class="tb-hero__date">${dateDisplay}</p>
              <p class="tb-hero__place">${place}</p>
              <a class="tb-scroll" href="#countdown"><span>Scroll</span><span class="tb-scroll__arrow" aria-hidden="true">↓</span></a>
            </div>
          </div>
        </div>
      </header>
    `;
  }

  if (tpl.id === 'idillio') {
    return `
      <header class="id-hero" id="top" data-screen-label="Hero">
        <div class="id-hero__card">
          <div class="id-hero__ink is-in" data-reveal>
            ${eyebrow ? `<p class="id-hero__eyebrow">${eyebrow}</p>` : ''}
            <h1 class="id-hero__names" style="--name-ch:${nameCh}">
              <span class="name name--a">${n1}</span>
              ${n2 ? `<span class="id-hero__amp" aria-hidden="true">&amp;</span><span class="name name--b">${n2}</span>` : ''}
            </h1>
            <span class="id-hero__div" aria-hidden="true"></span>
            <p class="id-hero__date">${dateDisplay}</p>
            <p class="id-hero__place">${place}</p>
            <a class="id-scroll" href="#countdown"><span>Scroll</span><span class="id-scroll__arrow" aria-hidden="true">↓</span></a>
          </div>
        </div>
      </header>
    `;
  }

  if (['lago-dei-cigni', 'tuscany-chic', 'strawberry-matcha', 'winter-matcha', 'giardino-destate', 'riviera-70', 'tipografico-moderno'].includes(tpl.id)) {
    return `
      <header class="lago-hero" id="top" data-screen-label="Hero">
        ${heroPhoto ? `<img class="hero__foto-fondo" src="${esc(heroPhoto)}" alt="" aria-hidden="true" /><img class="lago-hero__media" src="${esc(heroPhoto)}" alt="${n1} &amp; ${n2}" />` : ''}
        <div class="lago-hero__scrim" aria-hidden="true"></div>
        <div class="lago-hero__overlay">
          ${eyebrow ? `<p class="eyebrow lago-hero__eyebrow" data-reveal>${eyebrow}</p>` : ''}
          <h1 class="lago-hero__names" data-reveal style="--nomi-ch:${nameCh}">
            <span class="reveal-line"><span class="name name--a">${n1}</span>${n2 ? ` <span class="lago-hero__amp" aria-hidden="true">&amp;</span> <span class="name name--b">${n2}</span>` : ''}</span>
          </h1>
          <div class="lago-hero__meta" data-reveal>
            <span>${esc(ddmm)}</span>
            <span class="lago-hero__rule" aria-hidden="true"></span>
            <span>${esc(yyyy)}</span>
          </div>
          ${place ? `<p class="lago-hero__place" data-reveal>${place}</p>` : ''}
        </div>
        ${scrollCue}
      </header>
    `;
  }

  if (tpl.id === 'bloom' && !sp.hero.image) {
    return `
      <header class="hero bl-hero" id="top" data-screen-label="Hero">
        <div class="bl-panel">
          <span class="bl-panel__ink" aria-hidden="true"></span>
          <span class="bl-panel__ovale" aria-hidden="true"></span>
          <span class="bl-panel__leaf" aria-hidden="true"></span>
          <div class="bl-panel__text">
            ${eyebrow ? `<p class="hero__eyebrow" data-reveal>${eyebrow}</p>` : ''}
            <h1 class="hero__names" data-reveal style="--name-ch:${nameCh}">
              <span class="reveal-line"><span class="name name--a">${n1}</span></span>
              ${n2 ? `<span class="reveal-line"><span class="hero__amp" aria-hidden="true">&amp;</span></span><span class="reveal-line"><span class="name name--b">${n2}</span></span>` : ''}
            </h1>
            ${kicker ? `<p class="hero__kicker" data-reveal>${kicker}</p>` : ''}
            <div class="hero__meta" data-reveal><p class="hero__date">${dateDisplay}</p>${place ? `<p class="hero__place">${place}</p>` : ''}</div>
          </div>
        </div>
        ${scrollCue}
      </header>
    `;
  }

  if (tpl.id === 'acquerello-italia' && !sp.hero.image) {
    const panelImg = assetUrl(sp.variante === 'pittura' ? '/assets/sponsalia/images/invite/acquerello-italia-olio.jpg' : '/assets/sponsalia/images/invite/acquerello-italia-ric.jpg', assetPrefix);
    return `
      <header class="hero hero--panel" id="top" data-screen-label="Hero">
        <div class="hero__grain" aria-hidden="true"></div>
        <span class="hero__corner" aria-hidden="true"></span>
        <div class="acq-panel">
          <img class="acq-panel__art" src="${esc(panelImg)}" alt="" aria-hidden="true" />
          <div class="wrap hero__inner">
            ${eyebrow ? `<p class="hero__eyebrow" data-reveal>${eyebrow}</p>` : ''}
            <h1 class="hero__names" data-reveal style="--name-ch:${nameCh}">
              <span class="reveal-line"><span class="name name--a">${n1}</span></span>
              ${n2 ? `<span class="reveal-line"><span class="hero__amp" aria-hidden="true">&amp;</span></span><span class="reveal-line"><span class="name name--b">${n2}</span></span>` : ''}
            </h1>
            ${kicker ? `<p class="hero__kicker" data-reveal>${kicker}</p>` : ''}
            <div class="hero__meta" data-reveal><p class="hero__date">${dateDisplay}</p>${place ? `<p class="hero__place">${place}</p>` : ''}</div>
          </div>
        </div>
        ${scrollCue}
      </header>
    `;
  }

  if ((tpl.id === 'giardino-segreto' || tpl.id === 'oro-antico') && !sp.hero.image) {
    const panelArt = tpl.id === 'oro-antico'
      ? (sp.variante === 'pittura' ? '/assets/sponsalia/images/invite/oro-antico-olio.jpg' : '/assets/sponsalia/images/invite/oro-antico-ric.jpg')
      : '/assets/sponsalia/images/invite/giardino-segreto.jpg';
    return `
      <header class="hero hero--panel" id="top" data-screen-label="Hero">
        <div class="hero__grain" aria-hidden="true"></div>
        <span class="hero__corner" aria-hidden="true"></span>
        <div class="gs-panel">
          <img class="gs-panel__art" src="${esc(assetUrl(panelArt, assetPrefix))}" alt="" aria-hidden="true" />
          <div class="wrap hero__inner">
            ${eyebrow ? `<p class="hero__eyebrow" data-reveal>${eyebrow}</p>` : ''}
            <h1 class="hero__names" data-reveal style="--name-ch:${nameCh}">
              <span class="reveal-line"><span class="name name--a">${n1}</span></span>
              ${n2 ? `<span class="reveal-line"><span class="hero__amp" aria-hidden="true">&amp;</span></span><span class="reveal-line"><span class="name name--b">${n2}</span></span>` : ''}
            </h1>
            ${kicker ? `<p class="hero__kicker" data-reveal>${kicker}</p>` : ''}
            <div class="hero__meta" data-reveal><p class="hero__date">${dateDisplay}</p>${place ? `<p class="hero__place">${place}</p>` : ''}</div>
          </div>
        </div>
        ${scrollCue}
      </header>
    `;
  }

  const sigilloSopra = ['velluto', 'roseraie', 'dentelle', 'arum', 'jardin-blanc', 'carrara', 'la-vie-en-rose', 'eucalyptus', 'clair-de-lune', 'magnolia', 'herbier'].includes(tpl.id);
  return renderDefaultHero(sp, {
    n1,
    n2,
    mono,
    eyebrow,
    kicker,
    place,
    dateDisplay,
    nameCh,
    heroPhoto,
    figura: tpl.id === 'carrara' ? `<div class="ca-inciso" aria-hidden="true"><span class="seal__mark" style="font-size:28px;letter-spacing:0.08em">${mono}</span></div>` : '',
    sigilloSopra,
    sealMark,
    scrollCue,
    tplId: tpl.id,
  });
}

function renderDefaultHero(sp, opts) {
  const { n1, n2, mono, eyebrow, kicker, place, dateDisplay, nameCh, heroPhoto, figura, sigilloSopra, tplId } = opts;
  const headerCls = tplId === 'botanico-romantico' ? 'hero br-hero' : tplId === 'incanto-nel-bosco' ? 'hero in-hero' : (tplId === 'tratto-inchiostro' || tplId === 'primo-ballo') ? 'hero ti-hero' : 'hero';
  return `
    <header class="${headerCls}" id="top" data-screen-label="Hero">
      ${heroPhoto ? `<img class="hero__foto-fondo" src="${esc(heroPhoto)}" alt="" aria-hidden="true" /><img class="hero__photo" src="${esc(heroPhoto)}" alt="${n1} &amp; ${n2}" data-kenburns />` : ''}
      <div class="hero__grain" aria-hidden="true"></div>
      <span class="hero__corner" aria-hidden="true"></span>
      <div class="wrap hero__inner">
        ${sigilloSopra ? `<div class="hero__sigillo" data-reveal><span class="seal" aria-hidden="true"><span class="seal__mark" style="--mono-ch:${Math.max(mono.length, 3)}">${mono}</span></span></div>` : ''}
        ${eyebrow ? `<p class="hero__eyebrow" data-reveal style="--reveal-delay:0.05s">${eyebrow}</p>` : ''}
        <h1 class="hero__names" data-reveal style="--name-ch:${nameCh};--reveal-delay:0.45s">
          <span class="reveal-line"><span class="name name--a">${n1}</span></span>
          ${n2 ? `<span class="reveal-line"><span class="hero__amp" aria-hidden="true">&amp;</span></span><span class="reveal-line"><span class="name name--b">${n2}</span></span>` : ''}
        </h1>
        ${figura || ''}
        ${kicker ? `<p class="hero__kicker" data-reveal style="--reveal-delay:0.9s">${kicker}</p>` : ''}
        <div class="hero__meta" data-reveal style="--reveal-delay:1.25s">
          <p class="hero__date">${dateDisplay}</p>
          ${place ? `<p class="hero__place">${place}</p>` : ''}
        </div>
      </div>
      <a class="scroll-cue" href="#countdown" aria-label="Scroll down"><span aria-hidden="true">↓</span></a>
    </header>
  `;
}

function renderProgramSection(sp, tpl, secNum) {
  const mode = sp.program.displayMode || tpl.programKind || 'timeline';
  const steps = Array.isArray(sp.program.steps) ? sp.program.steps : [];
  const title = esc(sp.program.title || 'The Programme');
  const kicker = esc(sp.program.kicker || '');
  const mono = esc(sp.meta.monogram || 'E & J');
  const place = esc(sp.hero.place || '');

  const head = `
    <div class="sindex" data-reveal>
      <span class="sindex__num">${esc(secNum)}</span>
      <span class="sindex__line"><span class="rule" aria-hidden="true"></span><span class="sindex__title">${title}</span></span>
    </div>
  `;

  if (mode === 'gs' || mode === 'acq' || mode === 'illustrato') {
    const cls = mode === 'gs' ? 'gs-tl' : mode === 'acq' ? 'acq-tl' : 'pil';
    const itemsHtml = steps.map((st, idx) => `
      <li class="${cls}__step" data-reveal style="--reveal-delay:${(0.08 * idx).toFixed(2)}s">
        ${idx > 0 ? `<svg class="${cls}__arrow" viewBox="0 0 120 74" aria-hidden="true"><path d="M10 10 C 48 0 86 20 100 54 M100 54 l -15 -6 M100 54 l 2 -16"/></svg>` : ''}
        <span class="${cls}__doodle" aria-hidden="true"><svg viewBox="0 0 170 170">${DOODLE_PATHS[idx % DOODLE_PATHS.length]}</svg></span>
        <div class="${cls}__body">
          <span class="${cls}__time u-tnum">${esc(st.time)}</span>
          <h3 class="${cls}__title">${esc(st.title)}</h3>
          <p class="${cls}__desc">${esc(st.desc)}</p>
        </div>
      </li>
    `).join('');
    return `
      <section class="section" id="program" data-screen-label="Program">
        <div class="wrap">
          ${head}
          ${kicker ? `<p class="${cls}__kicker" data-reveal>${kicker}</p>` : ''}
          <ol class="${cls}">${itemsHtml}</ol>
        </div>
      </section>
    `;
  }

  if (mode === 'spina') {
    return `
      <section class="section" id="program" data-screen-label="Program">
        <div class="wrap">
          ${head}
          <ol class="psp">
            ${steps.map((st, idx) => `
              <li class="psp__step" data-reveal style="--reveal-delay:${(0.08 * idx).toFixed(2)}s">
                <span class="psp__time u-tnum">${esc(st.time)}</span>
                <span class="psp__dot" aria-hidden="true"></span>
                <div class="psp__body">
                  <h3 class="psp__title">${esc(st.title)}</h3>
                  <p class="psp__desc">${esc(st.desc)}</p>
                </div>
              </li>
            `).join('')}
          </ol>
        </div>
      </section>
    `;
  }

  if (mode === 'ti' || mode === 'br' || mode === 'in') {
    const cls = mode === 'ti' ? 'ti-tl' : mode === 'br' ? 'br-tl' : 'in-tl';
    const secCls = mode === 'ti' ? 'section ti-sec' : mode === 'br' ? 'section br-prog' : 'section in-prog';
    return `
      <section class="${secCls}" id="program" data-screen-label="Program">
        <div class="wrap">
          ${mode === 'ti' ? `<h2 class="ti-title" data-reveal>${title}</h2>` : head}
          ${kicker && mode !== 'ti' ? `<p class="${cls}__kicker" data-reveal>${kicker}</p>` : ''}
          <ol class="${cls}">
            ${steps.map((st, idx) => `
              <li class="${cls}__step" data-reveal style="--reveal-delay:${(0.08 * idx).toFixed(2)}s">
                <span class="${cls}__time u-tnum">${esc(st.time)}</span>
                <span class="${cls}__dot" aria-hidden="true"></span>
                <div class="${cls}__body">
                  <h3 class="${cls}__title">${esc(st.title)}</h3>
                  <p class="${cls}__desc">${esc(st.desc)}</p>
                </div>
              </li>
            `).join('')}
          </ol>
        </div>
      </section>
    `;
  }

  if (mode === 'miniature') {
    return `
      <section class="section" id="program" data-screen-label="Program">
        <div class="wrap">
          ${head}
          <ol class="pmn">
            ${steps.map((st, idx) => `
              <li class="pmn__step" data-reveal style="--reveal-delay:${(0.08 * idx).toFixed(2)}s">
                <span class="pmn__img pmn__img--tratto" aria-hidden="true"><svg viewBox="0 0 170 170" style="width:100%;height:100%">${DOODLE_PATHS[idx % DOODLE_PATHS.length]}</svg></span>
                <div class="pmn__body">
                  <span class="pmn__time u-tnum">${esc(st.time)}</span>
                  <h3 class="pmn__title">${esc(st.title)}</h3>
                  <p class="pmn__desc">${esc(st.desc)}</p>
                </div>
              </li>
            `).join('')}
          </ol>
        </div>
      </section>
    `;
  }

  return `
    <section class="section" id="program" data-screen-label="Program">
      <div class="wrap">
        ${head}
        <div class="program__grid">
          <div class="program__list">
            ${steps.map((st, idx) => `
              <div class="pstep" data-reveal style="--reveal-delay:${(0.09 * idx).toFixed(2)}s">
                <span class="pstep__time display u-tnum">${esc(st.time)}</span>
                <span class="pstep__dot" aria-hidden="true"></span>
                <div class="pstep__body">
                  <h3 class="pstep__title display">${esc(st.title)}</h3>
                  <p class="pstep__desc">${esc(st.desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <aside class="program__aside" data-reveal>
            <span class="seal" aria-hidden="true"><span class="seal__mark" style="--mono-ch:${Math.max(mono.length, 3)}">${mono}</span></span>
            ${kicker ? `<p class="eyebrow eyebrow--accent">${kicker}</p>` : ''}
            ${place ? `<p class="lead">${place}</p>` : ''}
          </aside>
        </div>
      </div>
    </section>
  `;
}

function renderCountdownSection(sp, tpl) {
  const { eyebrow, title, sotto } = sp.countdown;
  if (tpl.id === 'villa-aurora' || tpl.id === 'villa-cortina') {
    return `
      <section class="count section is-open" id="countdown" data-screen-label="Countdown">
        <span class="va-curtain va-curtain--valance" aria-hidden="true"><span class="va-curtain__sheet"></span></span>
        <div class="va-window">
          <span class="va-curtain va-curtain--left" aria-hidden="true"><span class="va-curtain__sheet"></span></span>
          <div class="wrap va-window__center">
            ${eyebrow ? `<p class="eyebrow eyebrow--inv u-center" data-reveal>${esc(eyebrow)}</p>` : ''}
            <h2 class="count__title" data-reveal>${esc(title)}</h2>
            <div class="count__clock" data-reveal data-cifre="3" aria-live="polite">
              <div class="count__unit"><span class="count__num u-tnum">180</span><span class="count__label">Days</span></div>
              <span class="count__sep" aria-hidden="true">:</span>
              <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Hours</span></div>
              <span class="count__sep" aria-hidden="true">:</span>
              <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Minutes</span></div>
              <span class="count__sep" aria-hidden="true">:</span>
              <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Seconds</span></div>
            </div>
            ${sotto ? `<p class="count__sotto" data-reveal>${esc(sotto)}</p>` : ''}
          </div>
          <span class="va-curtain va-curtain--right" aria-hidden="true"><span class="va-curtain__sheet"></span></span>
        </div>
      </section>
    `;
  }
  return `
    <section class="count section" id="countdown" data-screen-label="Countdown">
      <div class="wrap">
        ${eyebrow ? `<p class="eyebrow eyebrow--inv u-center" data-reveal>${esc(eyebrow)}</p>` : ''}
        <h2 class="count__title" data-reveal>${esc(title)}</h2>
        <div class="count__clock" data-reveal data-cifre="3" aria-live="polite">
          <div class="count__unit"><span class="count__num u-tnum">180</span><span class="count__label">Days</span></div>
          <span class="count__sep" aria-hidden="true">:</span>
          <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Hours</span></div>
          <span class="count__sep" aria-hidden="true">:</span>
          <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Minutes</span></div>
          <span class="count__sep" aria-hidden="true">:</span>
          <div class="count__unit"><span class="count__num u-tnum">00</span><span class="count__label">Seconds</span></div>
        </div>
        ${sotto ? `<p class="count__sotto" data-reveal>${esc(sotto)}</p>` : ''}
      </div>
    </section>
  `;
}

export function compileSponsaliaHtml(sp, opts = {}) {
  const { mode = 'live', originUrl = '', relativeAssets = false, selectedSection = '', inviteId = '' } = opts;
  const tpl = getSponsaliaTemplate(sp.themeSlug);
  const assetPrefix = (relativeAssets || mode === 'zip') ? './' : (originUrl || '');
  const vars = computeSponsaliaCssVars(sp, tpl);
  const inlineVars = cssVarsToInline(vars, assetPrefix);

  const sealObj = SPONSALIA_SEALS.find((s) => s.id === sp.seal) || SPONSALIA_SEALS[0];
  const songObj = SPONSALIA_SONGS.find((s) => s.id === sp.song) || SPONSALIA_SONGS[0];
  const videoUrl = sp.seal !== 'none' ? assetUrl(sealObj?.video || '', assetPrefix) : '';
  const songUrl = assetUrl(sp.customAudioUrl || songObj?.url || '', assetPrefix);

  const enabled = sp.enabledSections || {};
  const ordered = (sp.sectionOrder || ['countdown', 'storia', 'program', 'dresscode', 'inspo', 'travel', 'gift', 'rsvp', 'faq']).filter(
    (k) => enabled[k] !== false
  );

  let secIdx = 0;
  const nextNum = (key) => (['countdown', 'storia', 'inspo'].includes(key) ? '' : String(++secIdx).padStart(2, '0'));

  const sectionsHtml = ordered.map((key) => {
    const num = nextNum(key);
    if (key === 'countdown') return renderCountdownSection(sp, tpl);
    if (key === 'storia') {
      const imgUrl = assetUrl(sp.storia.image || '', assetPrefix);
      return `
        <section class="storia section ${imgUrl ? '' : 'storia--text'}" id="storia" data-screen-label="Our story">
          <div class="wrap">
            ${imgUrl ? `
              <figure class="storia__figure" data-reveal>
                <img class="storia__photo" src="${esc(imgUrl)}" alt="Our story" loading="lazy" />
                ${sp.storia.text ? `<figcaption class="storia__text">${esc(sp.storia.text)}</figcaption>` : ''}
              </figure>
            ` : `<p class="storia__text storia__text--alone" data-reveal>${esc(sp.storia.text)}</p>`}
          </div>
        </section>
      `;
    }
    if (key === 'program') return renderProgramSection(sp, tpl, num);
    if (key === 'dresscode') {
      const swatches = Array.isArray(sp.dresscode.palette) ? sp.dresscode.palette : [];
      return `
        <section class="dress section" id="dress" data-screen-label="Dress code">
          <div class="wrap">
            <div class="sindex sindex--inv" data-reveal>
              <span class="sindex__num">${esc(num)}</span>
              <span class="sindex__line"><span class="rule rule--inv" aria-hidden="true"></span><span class="sindex__title">${esc(sp.dresscode.eyebrow || 'Dress code')}</span></span>
            </div>
            <div class="dress__grid">
              ${sp.dresscode.title ? `<h2 class="dress__title" data-reveal>${esc(sp.dresscode.title)}</h2>` : ''}
              <div data-reveal>
                <p class="dress__note">${esc(sp.dresscode.note)}</p>
                ${swatches.length ? `<ul class="dress__palette">${swatches.map((hex) => `<li class="dress__swatch" style="background:${esc(hex)}"><span class="sr-only">${esc(hex)}</span></li>`).join('')}</ul>` : ''}
              </div>
            </div>
          </div>
        </section>
      `;
    }
    if (key === 'inspo' && sp.inspo?.image) {
      return `
        <section class="storia inspo section" id="inspo" data-screen-label="Wedding inspo">
          <div class="wrap">
            <figure class="storia__figure" data-reveal>
              <img class="storia__photo" src="${esc(assetUrl(sp.inspo.image, assetPrefix))}" alt="Wedding inspiration" loading="lazy" />
            </figure>
          </div>
        </section>
      `;
    }
    if (key === 'travel') {
      const venues = sp.travel.venues || [];
      const notes = sp.travel.notes || [];
      return `
        <section class="section" id="travel" data-screen-label="Travel">
          <div class="wrap">
            <div class="sindex" data-reveal>
              <span class="sindex__num">${esc(num)}</span>
              <span class="sindex__line"><span class="rule" aria-hidden="true"></span><span class="sindex__title">${esc(sp.travel.title || 'Venue & Getting There')}</span></span>
            </div>
            <div class="travel">
              <div class="travel__grid">
                ${venues.map((v, idx) => `
                  <article class="venue" data-reveal style="--reveal-delay:${(idx * 0.1).toFixed(2)}s">
                    ${v.tag ? `<span class="venue__tag eyebrow eyebrow--accent">${esc(v.tag)}</span>` : ''}
                    <h3 class="venue__name display">${esc(v.name)}</h3>
                    <p class="venue__meta">
                      ${v.time ? `<span class="venue__time">${esc(v.time)}</span>` : ''}
                      ${v.time && v.address ? `<span class="venue__sep"> · </span>` : ''}
                      ${v.address ? `<span class="venue__addr">${esc(v.address)}</span>` : ''}
                    </p>
                    ${v.mapUrl ? `<a class="link-underline venue__btn" href="${esc(v.mapUrl)}" target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>` : ''}
                  </article>
                `).join('')}
              </div>
              ${notes.length ? `
                <div class="travel__notes" data-reveal>
                  ${notes.map((nt) => `
                    <div class="tnote">
                      <span class="tnote__k eyebrow eyebrow--accent">${esc(nt.label)}</span>
                      <span class="tnote__v">${esc(nt.value)}</span>
                      ${nt.sub ? `<span class="tnote__v">${esc(nt.sub)}</span>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </section>
      `;
    }
    if (key === 'gift') {
      return `
        <section class="gift section" id="gift" data-screen-label="Gift">
          <div class="wrap">
            <div class="sindex sindex--inv" data-reveal>
              <span class="sindex__num">${esc(num)}</span>
              <span class="sindex__line"><span class="rule rule--inv" aria-hidden="true"></span><span class="sindex__title">${esc(sp.gift.eyebrow || 'Wedding gift')}</span></span>
            </div>
            <div class="gift__grid">
              <div data-reveal>
                <h2 class="gift__title">${esc(sp.gift.title || 'With Love & Gratitude')}</h2>
                <p class="gift__text">${esc(sp.gift.text)}</p>
                <button type="button" class="btn btn--ghost" id="showIbanBtn" style="margin-top:14px">Show IBAN</button>
              </div>
              <div id="giftIbanCard" class="gift__card iban__card" hidden>
                <div class="iban__info">
                  <span class="iban__holder eyebrow">${esc(sp.gift.method || 'Bank Transfer')} · ${esc(sp.gift.holder)}</span>
                  <span class="iban__value">${esc(sp.gift.iban)}</span>
                </div>
                <button type="button" class="iban__copy" data-copy="${esc(sp.gift.iban)}">Copy IBAN</button>
              </div>
            </div>
          </div>
        </section>
      `;
    }
    if (key === 'rsvp') {
      const guests = Array.isArray(sp.rsvp.guests) && sp.rsvp.guests.length ? sp.rsvp.guests : [`${sp.couple.nameA} Guest`];
      return `
        <section class="section" id="rsvp" data-screen-label="RSVP">
          <div class="wrap">
            <div class="sindex" data-reveal>
              <span class="sindex__num">${esc(num)}</span>
              <span class="sindex__line"><span class="rule" aria-hidden="true"></span><span class="sindex__title">${esc(sp.rsvp.title || 'RSVP')}</span></span>
            </div>
            <p class="lead" data-reveal>${esc(sp.rsvp.subtitle)}</p>
            <form id="sponsaliaRsvpForm" class="rsvp-form" data-reveal style="margin-top:20px;display:grid;gap:14px;max-width:520px;margin-inline:auto">
              <div class="field">
                <label class="eyebrow" for="rsvpGuestMainName">Your name</label>
                <input id="rsvpGuestMainName" class="inp" style="width:100%;padding:10px 12px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit" placeholder="Full name or family party" />
              </div>
              <div class="rsvp-party" style="display:grid;gap:10px">
                ${guests.map((g, gi) => `
                  <div class="rsvp-guest-row" data-choice="yes" data-name="${esc(g)}" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border:1px solid color-mix(in srgb, currentColor 22%, transparent);border-radius:10px">
                    <input class="rsvp-guest-name" value="${esc(g)}" aria-label="Guest ${gi + 1}" style="border:none;background:transparent;color:inherit;font:inherit;flex:1;min-width:120px" />
                    <div style="display:flex;gap:6px">
                      <button type="button" class="btn rsvp-guest-opt is-active" data-choice="yes" aria-pressed="true" style="padding:6px 11px;font-size:12px">Yes, I'll be there</button>
                      <button type="button" class="btn btn--ghost rsvp-guest-opt" data-choice="no" aria-pressed="false" style="padding:6px 11px;font-size:12px">Can't make it</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
                <input type="checkbox" id="rsvpChildrenChk" /> We are bringing children
              </label>
              <div class="field">
                <label class="eyebrow" for="rsvpDietInp">Dietary requirements</label>
                <input id="rsvpDietInp" class="inp" style="width:100%;padding:9px 12px;border:1px solid color-mix(in srgb, currentColor 28%, transparent);border-radius:8px;background:transparent;color:inherit" placeholder="Allergies or preferences (optional)" />
              </div>
              <div class="field">
                <label class="eyebrow" for="rsvpNoteInp">A thought for the couple</label>
                <textarea id="rsvpNoteInp" rows="2" style="width:100%;padding:9px 12px;border:1px solid color-mix(in srgb, currentColor 28%, transparent);border-radius:8px;background:transparent;color:inherit" placeholder="Write a warm note..."></textarea>
              </div>
              <button type="submit" class="btn" style="justify-self:center;min-width:180px">Send RSVP</button>
              <p id="sponsaliaRsvpMsg" role="status" hidden style="text-align:center;font-size:13px;padding:10px;border-radius:8px;background:color-mix(in srgb, var(--c-gold-500, #8a1929) 14%, transparent)"></p>
            </form>
          </div>
        </section>
      `;
    }
    if (key === 'faq') {
      const items = sp.faq.items || [];
      return `
        <section class="section" id="faq" data-screen-label="FAQ">
          <div class="wrap">
            <div class="sindex" data-reveal>
              <span class="sindex__num">${esc(num)}</span>
              <span class="sindex__line"><span class="rule" aria-hidden="true"></span><span class="sindex__title">${esc(sp.faq.title || 'FAQ')}</span></span>
            </div>
            <div data-reveal>
              ${items.map((item, idx) => `
                <div class="faq${idx === 0 ? ' is-open' : ''}">
                  <button type="button" class="faq__q" id="faq-btn-${idx}" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${idx}">
                    <span class="faq__qtext">${esc(item.q)}</span>
                    <span class="faq__icon" aria-hidden="true"></span>
                  </button>
                  <div class="faq__a" id="faq-panel-${idx}" role="region" aria-labelledby="faq-btn-${idx}"${idx === 0 ? ' style="max-height:999px"' : ''}>
                    <p>${esc(item.a)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      `;
    }
    return '';
  }).join('\n');

  const navLinks = ordered.filter((k) => !['countdown', 'inspo'].includes(k)).slice(0, 4).map((k) => {
    const map = { storia: ['#storia', 'Story'], program: ['#program', 'Programme'], dresscode: ['#dress', 'Dress'], travel: ['#travel', 'Travel'], gift: ['#gift', 'Gift'], rsvp: ['#rsvp', 'RSVP'], faq: ['#faq', 'FAQ'] };
    const [href, label] = map[k] || [`#${k}`, k];
    return { href, label };
  });

  const mono = esc(sp.meta.monogram || 'E & J');
  const introMarkup = videoUrl ? `
    <div class="music-intro ${esc(sealObj?.introClass || '')}" role="dialog" aria-label="Tap to open invitation">
      <video class="music-intro__video" src="${esc(videoUrl)}" muted playsinline preload="metadata"></video>
      <div class="music-intro__caption">
        <div class="music-intro__medallion" aria-hidden="true">
          <span class="seal__mark" style="color:#fff;font-size:24px">${mono}</span>
        </div>
        <p class="music-intro__names">${esc(sp.couple.nameA)} &amp; ${esc(sp.couple.nameB)}</p>
        <p class="music-intro__hint">Tap to open</p>
      </div>
      <button type="button" class="music-intro__salta">Skip Intro</button>
    </div>
  ` : '';

  const cfgPayload = {
    _edit: mode === 'live' || mode === 'edit',
    _playMode: mode === 'play',
    _selectedSection: selectedSection,
    templateId: tpl.id,
    weddingDate: sp.couple.weddingDate,
    weddingTime: sp.couple.weddingTime || '16:30',
    coupleLabel: `${sp.couple.nameA} & ${sp.couple.nameB}`,
    songUrl,
    inviteId: inviteId || sp.projectId || `sp-${tpl.id}`,
    apiOrigin: originUrl || '',
  };

  const bridgeSrc = assetPrefix === './' ? './assets/sponsalia/sponsaliaBridge.js' : `${assetPrefix}/js/sponsaliaBridge.js`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(sp.couple.nameA)} &amp; ${esc(sp.couple.nameB)} · ${esc(tpl.name)}</title>
  <!--OG_META-->
  ${SPONSALIA_CSS_FILES.map((c) => `<link rel="stylesheet" href="${esc(assetUrl(c, assetPrefix))}" />`).join('\n  ')}
  <style>
    html, body { margin:0; padding:0; overflow-x:hidden!important; scrollbar-width:none!important; -ms-overflow-style:none!important; text-align:center; }
    *::-webkit-scrollbar, ::-webkit-scrollbar { width:0!important; height:0!important; display:none!important; }
    .invito { margin-inline:auto; width:100%; overflow-x:hidden; }
    .invito .wrap { margin-inline:auto; }
    .invito .acq-panel .hero__inner { inset:24% 18% 44%!important; }
    .invito .acq-panel .hero__eyebrow { font-size:calc(var(--fs-small) * .68 * var(--hero-scale,1))!important; max-width:21ch!important; margin-inline:auto!important; padding-inline:0!important; letter-spacing:.18em!important; line-height:1.38!important; }
    .invito .music-toggle { position:fixed!important; right:16px!important; bottom:74px!important; left:auto!important; z-index:950!important; display:inline-flex!important; align-items:center; justify-content:center; width:42px; height:42px; border-radius:999px; background:var(--c-wine-900, #2b1a20); color:var(--c-ivory-100, #fff); border:1px solid color-mix(in srgb, currentColor 24%, transparent); box-shadow:0 8px 24px rgba(0,0,0,0.22); cursor:pointer; }
    .invito .sp-edit-focus { outline:2px dashed #eb223b!important; outline-offset:-4px!important; }
    .rsvp-guest-opt.is-active { background:var(--c-wine-900, #2b1a20)!important; color:var(--c-ivory-100, #fff)!important; }
  </style>
</head>
<body>
  <div class="invito ${esc(tpl.rootClass)}"
       data-template="${esc(tpl.id)}"
       data-variante="${esc(sp.variante || tpl.defaultFinish || 'ricamata')}"
       data-fascia="${esc(sp.fascia || 'scura')}"
       data-palette="${esc(sp.palette || 'originale')}"
       style="${esc(inlineVars)}">
    <nav class="nav" id="nav">
      <a class="nav__brand" href="#top" aria-label="${esc(sp.couple.nameA)} &amp; ${esc(sp.couple.nameB)}">
        <span class="seal" aria-hidden="true"><span class="seal__mark" style="--mono-ch:${Math.max(mono.length, 3)}">${mono}</span></span>
      </a>
      <div class="nav__menu" id="nav-menu">
        <div class="nav__links">
          ${ordered.map((k) => `<a href="#${k === 'dresscode' ? 'dress' : k}"><span>${esc(k.charAt(0).toUpperCase() + k.slice(1))}</span></a>`).join('')}
        </div>
      </div>
      <button type="button" class="nav__toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav-menu">
        <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
      </button>
    </nav>

    ${renderHero(sp, tpl, assetPrefix)}
    <main id="dopo-copertina">
      ${sectionsHtml}
    </main>

    <footer class="foot" data-screen-label="Footer">
      <div class="foot__scena" aria-hidden="true"></div>
      <div class="wrap">
        <span class="seal" aria-hidden="true"><span class="seal__mark" style="--mono-ch:${Math.max(mono.length, 3)}">${mono}</span></span>
        <p class="foot__line">${esc(sp.footer.line)}</p>
        <p class="foot__names" style="--foot-ch:${Math.max((sp.footer.names || '').length, 8)}">${esc(sp.footer.names || `${sp.couple.nameA} & ${sp.couple.nameB}`)}</p>
        <p class="foot__date">${esc(sp.footer.date)}</p>
        ${sp.footer.contact ? `<p class="foot__contact"><span class="foot__contact-label">Contact us</span> ${esc(sp.footer.contact)}</p>` : ''}
      </div>
    </footer>

    <nav class="bottomnav" aria-label="Quick navigation">
      <div class="bottomnav__inner">
        <a href="#top" class="is-active"><span>Top</span></a>
        ${navLinks.map((l) => `<a href="${l.href}"><span>${esc(l.label)}</span></a>`).join('')}
      </div>
    </nav>

    <audio id="sponsaliaBgAudio" loop preload="none"${songUrl ? ` src="${esc(songUrl)}"` : ''}></audio>
    <button type="button" id="sponsaliaAudioBtn" class="music-toggle" aria-label="Toggle music" aria-pressed="false">
      <span class="music-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>
    </button>
    ${introMarkup}
  </div>
  <script>window.SPONSALIA_CFG=${JSON.stringify(cfgPayload).replace(/</g, '\\u003c')};</script>
  <script src="${esc(bridgeSrc)}"></script>
</body>
</html>`;
}

export function collectSponsaliaUsedAssets(html) {
  const found = new Set();
  const re = /(?:href|src)=["']\.?(\/assets\/sponsalia\/[^"']+)["']|url\(['"]?\.?(\/assets\/sponsalia\/[^)'"]+)['"]?\)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const p = m[1] || m[2];
    if (p) found.add(p.replace(/^\/+/, ''));
  }
  return Array.from(found);
}

export function collectSponsaliaAssetsFromCss(cssText) {
  const found = new Set();
  const re = /\/assets\/sponsalia\/[^)'"\s;,]+/g;
  let m;
  while ((m = re.exec(cssText || '')) !== null) {
    found.add(m[0].replace(/^\/+/, ''));
  }
  return Array.from(found);
}
