import { getTheme } from './themes.js';
import { MUSIC_TRACKS } from './musicList.js';
import { computeIdentityParts, DEFAULT_WIDGET_ORDER } from './state.js';
import { buildGoogleCalendarUrl, buildIcsContent, zonedDateToUtc } from './ics.js';
import { GUEST_RUNTIME_JS } from './guestRuntime.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateMeta(dateStr, timeStr, ceremony) {
  if (!dateStr) return null;
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const wd = d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const dd = String(d.getDate());
  const mo = d.toLocaleDateString('en-US', { month: 'long' });
  const yr = String(d.getFullYear());
  let timeTxt = '';
  if (timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    if (!Number.isNaN(h)) timeTxt = `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }
  return { wd, dd, mo, yr, mu: [ceremony, timeTxt].filter(Boolean).join(' · ') };
}

function formatEventWhen(dateStr, timeStr) {
  if (!dateStr) return 'DATE TBA';
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const wk = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dy = d.getDate();
  const mo = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  let t = '';
  if (timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    if (!Number.isNaN(h)) t = ` · ${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }
  return `${wk} · ${dy} ${mo}${t}`;
}

function buildStageMarkup(theme, state, videoSrc, posterSrc) {
  if (state.openingMode === 'video' && videoSrc) {
    return `
      <div class="stage stage-video" style="background:${esc(state.openingFinalColor || theme.bg)};">
        ${posterSrc ? `<img id="openPoster" class="vid-poster" src="${esc(posterSrc)}" alt="" />` : ''}
        <video id="openVideo" class="vid-film" src="${esc(videoSrc)}" muted playsinline webkit-playsinline preload="auto" disablepictureinpicture hidden></video>
        <div class="stage-overlay">
          <div class="stage-crest">✦</div>
          <p id="openTitle" class="st-title"></p>
          <p id="openSub" class="st-sub"></p>
          <button type="button" id="opener" class="tap-pill">Tap to open</button>
        </div>
      </div>
    `;
  }

  const innerCard = `
    <div class="stage-inner">
      <div class="stage-crest">✦</div>
      <p id="openTitle" class="st-title"></p>
      <p id="openSub" class="st-sub"></p>
      <span class="tap-pill">Tap to open</span>
    </div>
  `;

  if (theme.stage === 'jharokha') {
    const tassels = Array.from({ length: 10 }, () => '<i></i>').join('');
    return `<div class="stage jh" id="book"><div class="jh-dome"></div><div class="jh-toran">${tassels}</div>${innerCard}<div class="jh-door l"></div><div class="jh-door r"></div><button type="button" id="opener" class="opener-hit" aria-label="Tap to open invitation"></button></div>`;
  }
  if (theme.stage === 'scroll') {
    return `<div class="stage sc" id="book"><div class="sc-rod t"></div><div class="sc-paper">${innerCard}</div><div class="sc-rib"></div><div class="sc-seal">✦</div><div class="sc-rod b"></div><button type="button" id="opener" class="opener-hit" aria-label="Tap to open invitation"></button></div>`;
  }
  if (theme.stage === 'fan') {
    const blades = [-60, -40, -20, 0, 20, 40, 60].map((deg, idx) => `<div class="pf" style="--a:${deg}deg;--d:${(0.18 + idx * 0.05).toFixed(2)}s;"></div>`).join('');
    return `<div class="stage pk" id="book"><div class="pk-fan">${blades}</div><div class="pk-card">${innerCard}</div><button type="button" id="opener" class="opener-hit" aria-label="Tap to open invitation"></button></div>`;
  }
  if (theme.stage === 'glass') {
    const shards = [
      { poly: '0 0,55% 0,32% 48%', tx: '-90px', ty: '-110px', r: '-26deg', dl: '0s' },
      { poly: '55% 0,100% 0,100% 42%,32% 48%', tx: '100px', ty: '-95px', r: '24deg', dl: '.06s' },
      { poly: '0 0,32% 48%,0 100%', tx: '-115px', ty: '60px', r: '-18deg', dl: '.1s' },
      { poly: '32% 48%,100% 42%,74% 100%,0 100%', tx: '70px', ty: '120px', r: '22deg', dl: '.14s' },
      { poly: '74% 100%,100% 42%,100% 100%', tx: '120px', ty: '90px', r: '32deg', dl: '.18s' },
    ].map((s) => `<i class="sh2" style="clip-path:polygon(${s.poly});--tx:${s.tx};--ty:${s.ty};--r:${s.r};--dl:${s.dl};"></i>`).join('');
    return `<div class="stage gl" id="book"><div class="gl-back">${innerCard}</div><div class="gl-glass">${shards}</div><button type="button" id="opener" class="opener-hit" aria-label="Tap to open invitation"></button></div>`;
  }
  return `<div class="stage env" id="book"><div class="env-back">${innerCard}</div><div class="kf l"></div><div class="kf rt"></div><div class="kf b"></div><div class="kf t"></div><div class="gmedal">✦</div><button type="button" id="opener" class="opener-hit" aria-label="Tap to open invitation"></button></div>`;
}

function buildGuestCss(theme, state) {
  const heroBg = state.openingMode === 'video' ? (state.openingFinalColor || theme.bg) : theme.bg;
  const ns = state.sty?.n || {};
  const ps = state.sty?.p || {};
  const nameOverrides = [
    ns.f ? `font-family:${ns.f}!important;` : '',
    ns.b ? `font-weight:700!important;` : '',
    ns.i ? `font-style:italic!important;` : '',
    ns.c ? `color:${ns.c}!important;-webkit-text-fill-color:${ns.c}!important;` : '',
  ].filter(Boolean).join('');
  const parOverrides = [
    ps.f ? `font-family:${ps.f}!important;` : '',
    ps.b ? `font-weight:700!important;` : '',
    ps.i ? `font-style:italic!important;` : '',
    ps.c ? `color:${ps.c}!important;` : '',
  ].filter(Boolean).join('');

  return `
:root {
  --bg: ${theme.bg};
  --hero-bg: ${heroBg};
  --surf: ${theme.surface};
  --card: ${theme.card};
  --acc: ${theme.accent};
  --acc2: ${theme.accent2};
  --gold: ${theme.gold};
  --ink: ${theme.ink};
  --ink-dark: ${theme.inkOnDark};
  --muted: ${theme.muted};
  --f-disp: ${theme.fontDisplay};
  --f-scr: ${theme.fontScript};
  --f-body: ${theme.fontBody};
}
* { box-sizing: border-box; scrollbar-width: none; -ms-overflow-style: none; }
*::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar { width: 0; height: 0; display: none; }
[hidden] { display: none !important; }
html, body { margin: 0; padding: 0; background: var(--surf); color: var(--ink); font: 400 15px/1.6 var(--f-body); overflow-x: hidden; }
body.locked { overflow: hidden; height: 100vh; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

[data-widget].ai-selected { outline: 2px dashed var(--gold); outline-offset: -4px; }

#akload { position: fixed; inset: 0; z-index: 200; background: var(--bg); color: var(--ink-dark); display: grid; place-items: center; transition: opacity .45s, visibility .45s; }
body:not(.locked) #akload { display: none; }
#akload.done { opacity: 0; visibility: hidden; pointer-events: none; }
.ak-box { text-align: center; width: 200px; }
.ak-bar-w { height: 3px; background: rgba(255,255,255,0.18); border-radius: 99px; overflow: hidden; margin-top: 10px; }
.ak-bar-w i { display: block; height: 100%; width: 20%; background: var(--gold); transition: width .2s; }

#scene { position: fixed; inset: 0; z-index: 120; background: radial-gradient(circle at 50% 35%, var(--acc2), var(--bg)); display: grid; place-items: center; perspective: 1200px; transition: opacity .75s ease, visibility .75s ease; padding: 20px; }
#scene.gone { opacity: 0; visibility: hidden; pointer-events: none; }
#scene.swoosh #bw { transform: scale(1.26) translateZ(140px); opacity: 0; transition: transform .7s cubic-bezier(.4,0,.2,1), opacity .6s ease; }
#bw { transform-style: preserve-3d; transform: rotateX(var(--py, 0deg)) rotateY(var(--px, 0deg)); transition: transform .15s ease-out; }
.skip-btn { position: fixed; top: max(16px, env(safe-area-inset-top)); right: 16px; z-index: 130; border: 1px solid rgba(255,255,255,0.28); background: rgba(0,0,0,0.35); color: var(--ink-dark); border-radius: 999px; padding: 6px 14px; font-size: 12px; cursor: pointer; }

.stage { position: relative; width: min(304px, 84vw); height: 410px; transform-style: preserve-3d; border-radius: 18px; }
.opener-hit { position: absolute; inset: 0; z-index: 40; background: transparent; border: 0; cursor: pointer; }
.stage-inner { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 26px; color: var(--ink-dark); }
.stage-crest { font-size: 26px; color: var(--gold); margin-bottom: 10px; }
.st-title { font: 400 32px/1.15 var(--f-disp); color: var(--gold); margin: 0 0 8px; }
.st-sub { font: 400 13px/1.4 var(--f-body); opacity: .88; margin: 0 0 22px; }
.tap-pill { display: inline-block; padding: 8px 18px; border-radius: 999px; border: 1px solid var(--gold); color: var(--gold); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; background: rgba(0,0,0,0.25); }

.stage.env { height: 320px; background: var(--acc2); border: 1px solid var(--gold); box-shadow: 0 24px 60px rgba(0,0,0,.5); }
.env-back { position: absolute; inset: 0; z-index: 2; background: linear-gradient(160deg, var(--acc), var(--acc2)); border-radius: 18px; transition: transform .7s ease .5s; }
.kf { position: absolute; inset: 0; background: var(--acc2); border-radius: 18px; transition: transform .75s cubic-bezier(.4,0,.2,1); backface-visibility: hidden; }
.kf.t { clip-path: polygon(0 0, 100% 0, 50% 56%); transform-origin: top center; z-index: 12; background: linear-gradient(180deg, var(--acc), var(--acc2)); }
.kf.b { clip-path: polygon(0 100%, 100% 100%, 50% 44%); transform-origin: bottom center; z-index: 10; }
.kf.l { clip-path: polygon(0 0, 52% 50%, 0 100%); transform-origin: left center; z-index: 9; }
.kf.rt { clip-path: polygon(100% 0, 48% 50%, 100% 100%); transform-origin: right center; z-index: 9; }
.gmedal { position: absolute; left: 50%; top: 53%; transform: translate(-50%,-50%); width: 50px; height: 50px; border-radius: 50%; background: radial-gradient(circle, #f3d78a, var(--gold)); color: #2b1215; display: grid; place-items: center; font-size: 20px; z-index: 15; box-shadow: 0 6px 20px rgba(0,0,0,.45); transition: transform .5s, opacity .4s; }
#scene.open .gmedal { transform: translate(-50%,-50%) scale(1.4); opacity: 0; }
#scene.open .kf.t { transform: rotateX(165deg); transition-delay: 0s; }
#scene.open .kf.l { transform: rotateY(-150deg); transition-delay: .2s; }
#scene.open .kf.rt { transform: rotateY(150deg); transition-delay: .35s; }
#scene.open .kf.b { transform: rotateX(-140deg); transition-delay: .5s; }
#scene.open .env-back { transform: translateY(-20px) scale(1.04); z-index: 20; }

.stage.jh { background: var(--acc2); border: 2px solid var(--gold); border-radius: 150px 150px 18px 18px; overflow: hidden; box-shadow: 0 28px 65px rgba(0,0,0,.55); }
.jh-dome { position: absolute; inset: 10px; border: 1px solid rgba(212,175,90,.45); border-radius: 140px 140px 12px 12px; pointer-events: none; z-index: 20; }
.jh-toran { position: absolute; top: 14px; left: 14px; right: 14px; display: flex; justify-content: space-around; z-index: 22; pointer-events: none; }
.jh-toran i { width: 12px; height: 22px; border-radius: 0 0 8px 8px; background: linear-gradient(var(--gold), var(--acc)); opacity: .9; }
.jh-door { position: absolute; top: 0; bottom: 0; width: 50%; background: linear-gradient(145deg, var(--acc), var(--acc2)); border: 1px solid rgba(212,175,90,.45); z-index: 14; transition: transform 1.05s cubic-bezier(.4,0,.2,1); }
.jh-door.l { left: 0; transform-origin: left center; border-radius: 150px 0 0 18px; }
.jh-door.r { right: 0; transform-origin: right center; border-radius: 0 150px 18px 0; }
#scene.open .jh-door.l { transform: rotateY(-118deg); }
#scene.open .jh-door.r { transform: rotateY(118deg); }

.stage.sc { background: transparent; }
.sc-paper { position: absolute; inset: 22px 12px; background: linear-gradient(180deg, var(--acc2), var(--acc), var(--acc2)); border: 1px solid var(--gold); border-radius: 10px; transform: scaleY(.32); transition: transform .95s cubic-bezier(.2,.8,.2,1) .25s; overflow: hidden; }
.sc-rod { position: absolute; left: 0; right: 0; height: 22px; border-radius: 99px; background: linear-gradient(90deg, #7a571c, var(--gold), #7a571c); z-index: 15; transition: transform .95s cubic-bezier(.2,.8,.2,1) .25s; }
.sc-rod.t { top: 120px; } .sc-rod.b { bottom: 120px; }
.sc-rib { position: absolute; left: 0; right: 0; top: 50%; height: 26px; margin-top: -13px; background: linear-gradient(90deg, var(--acc), var(--gold), var(--acc)); z-index: 16; transition: opacity .45s, transform .5s; }
.sc-seal { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 54px; height: 54px; border-radius: 50%; background: radial-gradient(circle, #f3d78a, var(--gold)); color: #2b1215; display: grid; place-items: center; font-size: 22px; z-index: 18; transition: transform .45s, opacity .4s; }
#scene.open .sc-seal, #scene.open .sc-rib { opacity: 0; transform: scale(1.3); }
#scene.open .sc-paper { transform: scaleY(1); }
#scene.open .sc-rod.t { transform: translateY(-112px); }
#scene.open .sc-rod.b { transform: translateY(112px); }

.stage.pk { display: grid; place-items: center; }
.pk-fan { position: absolute; bottom: 26px; left: 50%; width: 10px; height: 10px; }
.pf { position: absolute; bottom: 0; left: -34px; width: 68px; height: 290px; border-radius: 34px 34px 8px 8px; background: linear-gradient(180deg, var(--gold), var(--acc), var(--acc2)); border: 1px solid rgba(255,255,255,.22); transform-origin: bottom center; transform: rotate(0deg); transition: transform .85s cubic-bezier(.22,1,.36,1) var(--d, 0s); }
#scene.open .pf { transform: rotate(var(--a)); }
.pk-card { position: relative; z-index: 15; width: 250px; height: 320px; background: rgba(15, 30, 36, 0.88); border: 1px solid var(--gold); border-radius: 16px; backdrop-filter: blur(8px); }

.stage.gl { overflow: visible; border: 1px solid rgba(255,255,255,.22); background: rgba(10,12,18,.7); }
.gl-back { position: absolute; inset: 0; z-index: 2; }
.gl-glass { position: absolute; inset: 0; z-index: 10; pointer-events: none; }
.sh2 { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.25), rgba(200,210,235,.06)); border: 1px solid rgba(255,255,255,.3); transition: transform .95s cubic-bezier(.2,.8,.2,1) var(--dl, 0s), opacity .85s ease var(--dl, 0s); }
#scene.open .sh2 { transform: translate(var(--tx), var(--ty)) rotate(var(--r)); opacity: 0; }

.stage-video { background: #000; overflow: hidden; border: 1px solid rgba(255,255,255,.2); }
.vid-poster, .vid-film { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.vid-poster.fade { opacity: 0; transition: opacity .35s; }
.stage-overlay { position: relative; z-index: 15; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 28px; text-align: center; background: linear-gradient(transparent 45%, rgba(0,0,0,.78)); }

#petals { position: fixed; inset: 0; z-index: 60; pointer-events: none; }
#musicBtn { position: fixed; right: 16px; left: auto; bottom: max(20px, env(safe-area-inset-bottom)); top: auto; z-index: 120; width: 44px; height: 44px; border-radius: 50%; border: 1.5px solid var(--gold); background: rgba(20,12,15,.88); color: #fff; font-size: 17px; display: grid; place-items: center; box-shadow: 0 6px 18px rgba(0,0,0,.34); backdrop-filter: blur(8px); cursor: pointer; }
#musicBtn[hidden] { display: none !important; }
html, body { width: 100%; max-width: 100%; margin: 0 auto; overflow-x: hidden; text-align: center; }

#page { opacity: 0; transition: opacity .65s ease; width: 100%; margin: 0 auto; }
#page.on { opacity: 1; }
.in { max-width: 560px; margin: 0 auto; width: 100%; }

.hero-sec { position: relative; min-height: 92vh; padding: 56px 24px 44px; background: var(--hero-bg); color: var(--ink-dark); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; overflow: hidden; }
.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .34; pointer-events: none; }
.hero-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,6,8,.5), rgba(10,6,8,.25) 45%, var(--hero-bg)); pointer-events: none; }
.hero-decor { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; pointer-events: none; z-index: 2; opacity: .88; }
.hero-content { position: relative; z-index: 5; width: 100%; }
.crest-box { margin: 0 auto 14px; color: var(--gold); }
.crest-img { max-height: 58px; width: auto; margin: 0 auto; }
.tog { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--gold); margin: 0 0 14px; }
.names-wrap { margin: 8px 0 14px; }
.name-line { font: 400 clamp(34px, 11vw, 54px)/1.08 var(--f-scr); color: #fff; margin: 0; ${nameOverrides} }
.amp { font: 400 22px/1 var(--f-disp); color: var(--gold); margin: 6px 0; }
.par-line { font-size: 12.5px; opacity: .84; margin: 4px 0 0; ${parOverrides} }
.inv-line { max-width: 34ch; margin: 18px auto 0; font-size: 14.5px; opacity: .9; }
.scroll-cue { margin-top: 32px; font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--gold); opacity: .85; }

.sec-blk { padding: 44px 20px; text-align: center; }
.sec-hd { font: 400 clamp(26px, 7vw, 35px)/1.12 var(--f-disp); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; margin: 0 0 14px; }
.rv { opacity: 0; transform: translateY(20px); transition: opacity .65s ease, transform .65s ease; }
.rv.is-in { opacity: 1; transform: none; }

/* Personal Letter Widget (Envelope Pocket / Translucent Vellum) */
.letter-shell { position: relative; max-width: 420px; margin: 0 auto; perspective: 900px; }
.letter-paper { background: var(--card); border: 1px solid var(--gold); border-radius: 16px; padding: 28px 22px; text-align: center; box-shadow: 0 16px 40px rgba(0,0,0,.1); transform: translateY(26px); transition: transform .8s cubic-bezier(.22,1,.36,1), opacity .7s; }
.rv.is-in .letter-paper { transform: translateY(0); }
.letter-shell.is-env::after { content: ''; position: absolute; left: 10px; right: 10px; bottom: -8px; height: 22px; background: linear-gradient(135deg, var(--acc), var(--acc2)); border-radius: 0 0 14px 14px; z-index: -1; opacity: .88; }
.letter-shell.is-vel .letter-paper { background: color-mix(in srgb, var(--card) 86%, transparent); backdrop-filter: blur(10px); }
.letter-salute { font: 400 22px/1.2 var(--f-scr); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; margin: 0 0 10px; text-align: center; }
.letter-body { margin: 0 0 14px; font-size: 14.5px; line-height: 1.68; white-space: pre-line; text-align: center; }
.letter-sign { font: 500 18px/1.2 var(--f-disp); color: var(--gold); margin: 0; text-align: center; }

/* Date & Flip Card */
.rbox { position: relative; width: 272px; height: 220px; margin: 18px auto 12px; perspective: 1000px; cursor: pointer; touch-action: pan-y; }
.rbox-back { position: absolute; inset: 0; background: var(--card); border: 1px solid var(--gold); border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 18px; box-shadow: 0 14px 36px rgba(0,0,0,.1); }
.dc-wd { font-size: 11.5px; letter-spacing: .2em; color: var(--muted); }
.dc-dd { font: 600 62px/1 var(--f-disp); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; margin: 4px 0; }
.dc-mo { font: 500 18px/1.2 var(--f-disp); }
.dc-mu { font-size: 12.5px; color: var(--muted); margin-top: 6px; }
.pg { position: absolute; inset: 0; background: linear-gradient(145deg, var(--acc), var(--acc2)); color: var(--ink-dark); border: 1px solid var(--gold); border-radius: 16px; display: grid; place-items: center; transform-origin: left center; transform: rotateY(calc(var(--ang, 0) * -1deg)); transition: transform .35s cubic-bezier(.22,1,.36,1), opacity .45s; backface-visibility: hidden; }
.pg.gone { opacity: 0; pointer-events: none; }
.pulltip { font-size: 12.5px; color: var(--muted); margin: 0 0 16px; }
.after { opacity: 0; transform: translateY(10px); transition: opacity .5s, transform .5s; }
.after.on { opacity: 1; transform: none; }
.cd-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; max-width: 300px; margin: 0 auto 18px; }
.cd-cell { background: var(--card); border: 1px solid rgba(184,137,61,.35); border-radius: 12px; padding: 10px 4px; }
.cd-cell b { display: block; font: 600 22px/1.1 var(--f-disp); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; }
.cd-cell span { font-size: 10px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); }
.cal-row { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
.btn-inv { display: inline-flex; align-items: center; justify-content: center; text-align: center; gap: 6px; padding: 9px 15px; border-radius: 999px; border: 1px solid var(--gold); background: transparent; color: ${theme.darkBody ? 'var(--ink-dark)' : 'var(--acc)'}; font-size: 12.5px; font-weight: 600; text-decoration: none; cursor: pointer; max-width: 100%; }
.btn-inv.fill { background: var(--acc); border-color: var(--acc); color: #fff; }

/* 3D Perspective Carousels + Vertical Timeline */
.sp-wrap { position: relative; height: 340px; perspective: 1000px; margin: 16px auto 10px; overflow: hidden; touch-action: pan-y; }
.sp-track { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; display: grid; place-items: center; }
.sp-card { position: absolute; width: 224px; height: 304px; border-radius: 16px; overflow: hidden; background: var(--card); border: 1px solid rgba(184,137,61,.45); box-shadow: 0 18px 40px rgba(0,0,0,.22); transition: transform .35s ease-out, opacity .35s, filter .35s; user-select: none; }
.ev-card { padding: 22px 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
.ev-emo { font-size: 30px; }
.ev-card h3, .tl-body h3 { margin: 2px 0; font: 600 22px/1.15 var(--f-disp); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; }
.ev-when { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .06em; color: var(--gold); }
.ev-place { margin: 2px 0 0; font-size: 12.5px; color: var(--muted); }
.ev-dress { margin-top: 10px; display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(184,137,61,.35); font-size: 11.5px; }
.ev-sw { width: 12px; height: 12px; border-radius: 50%; flex: none; }
.tl-wrap { display: grid; gap: 12px; max-width: 420px; margin: 16px auto 0; text-align: left; }
.tl-item { display: flex; gap: 14px; background: var(--card); border: 1px solid rgba(184,137,61,.35); border-radius: 14px; padding: 14px; }
.tl-dot { width: 38px; height: 38px; border-radius: 50%; background: rgba(184,137,61,.15); display: grid; place-items: center; font-size: 18px; flex: none; }
.gal-item img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
.gal-caption { position: absolute; left: 0; right: 0; bottom: 0; padding: 22px 12px 10px; background: linear-gradient(transparent, rgba(0,0,0,.8)); color: #fff; font-size: 12px; }
.sp-nav { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 6px; }
.sp-arr { border: 1px solid rgba(184,137,61,.45); background: transparent; color: inherit; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; }
.sp-dots { display: flex; gap: 6px; }
.sp-dot { width: 7px; height: 7px; border-radius: 50%; border: 0; padding: 0; background: rgba(184,137,61,.32); cursor: pointer; }
.sp-dot.on { background: var(--gold); transform: scale(1.25); }

/* Dress Code & Details Widget */
.dc-swatches { display: grid; gap: 10px; max-width: 420px; margin: 14px auto; text-align: left; }
.dc-swatch-card { display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid rgba(184,137,61,.35); border-radius: 12px; padding: 11px 14px; }
.dc-swatch-orb { width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(184,137,61,.5); flex: none; }
.dc-swatch-card strong { display: block; font-size: 13.5px; }
.dc-swatch-card small { font-size: 12px; color: var(--muted); }

/* Venue */
.venue-city { font: 700 clamp(44px, 14vw, 68px)/.95 var(--f-disp); opacity: .1; letter-spacing: .04em; text-transform: uppercase; margin-bottom: -18px; }
.venue-card { background: var(--card); border: 1px solid rgba(184,137,61,.35); border-radius: 16px; padding: 24px 18px; position: relative; max-width: 440px; margin: 0 auto; }
.venue-addr { white-space: pre-line; color: var(--muted); font-size: 13.5px; margin: 8px 0 16px; }
.map-frame iframe { width: 100%; height: 210px; border: 0; border-radius: 12px; margin-top: 14px; }

/* RSVP */
.rsvp-card { background: var(--card); border: 1px solid rgba(184,137,61,.4); border-radius: 16px; padding: 22px 18px; text-align: left; max-width: 440px; margin: 0 auto; }
.rsvp-card input[type='text'], .rsvp-card select, .rsvp-card textarea { width: 100%; border: 1px solid rgba(184,137,61,.4); background: transparent; color: inherit; padding: 9px 10px; border-radius: 8px; margin-bottom: 10px; font: inherit; }
.att-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }
.att-opt { border: 1px solid rgba(184,137,61,.4); border-radius: 8px; padding: 8px 4px; text-align: center; font-size: 12.5px; cursor: pointer; display: block; }
.att-opt input { display: none; }
.att-opt:has(input:checked) { background: var(--acc); border-color: var(--acc); color: #fff; font-weight: 600; }
.ticket { background: #fbf6ee; color: #241914; border: 1px solid var(--gold); border-radius: 16px; padding: 24px 18px; text-align: center; max-width: 440px; margin: 0 auto; }
.tk-admit { font-size: 11px; letter-spacing: .2em; color: #7c6751; }
.tk-name { font: 600 28px/1.15 var(--f-disp); margin: 6px 0; color: #4a0915; }
.tk-meta { font-size: 12.5px; color: #5b4d3f; margin: 4px 0; }

/* FAQ Disclosures & Closing */
.faq-list { max-width: 440px; margin: 0 auto 24px; text-align: left; display: grid; gap: 8px; }
.faq-item { background: var(--card); border: 1px solid rgba(184,137,61,.35); border-radius: 12px; padding: 11px 14px; }
.faq-item summary { font-weight: 600; font-size: 13.5px; cursor: pointer; list-style: none; }
.faq-item p { margin: 8px 0 0; font-size: 13px; color: var(--muted); }
.bye-sec { padding: 36px 24px calc(72px + env(safe-area-inset-bottom)); text-align: center; }
.fam-sign { font: 400 26px/1.2 var(--f-scr); color: ${theme.darkBody ? 'var(--gold)' : 'var(--acc)'}; margin: 12px 0 6px; }
`;
}

export function compileInvitationHtml({
  state,
  mode = 'live',
  resolvedUrls = {},
  assetMap = null,
  selectedWidget = '',
}) {
  const theme = getTheme(state.theme);
  const id = computeIdentityParts(state, mode !== 'zip');
  const dc = formatDateMeta(state.date, state.time, state.ceremony);
  const track = MUSIC_TRACKS.find((t) => t.id === state.songId) || MUSIC_TRACKS[0];

  const resolveMedia = (blobKey, demoPath, mapKey) => {
    if (assetMap && mapKey && assetMap[mapKey]) return assetMap[mapKey];
    if (blobKey && resolvedUrls[blobKey]) return resolvedUrls[blobKey];
    if (demoPath) return mode === 'zip' ? demoPath : `/${demoPath}`;
    return '';
  };

  const coverSrc = state.cover?.from === 'none' ? '' : resolveMedia(state.cover?.blob, state.cover?.demo, 'cover');
  const logoSrc = state.logoMode === 'png' ? resolveMedia(state.logo, '', 'logo') : '';
  const decorSrc = resolveMedia(state.decorBlob, '', 'decor');
  const songSrc = state.song === 'upload'
    ? resolveMedia(state.songBlob, '', 'song')
    : (assetMap?.song || (mode === 'zip' ? 'song.m4a' : `/${track.file}`));
  const videoSrc = state.openingMode === 'video' ? resolveMedia(state.openingVideoBlob, '', 'openingVideo') : '';
  const posterSrc = state.openingMode === 'video' ? resolveMedia(state.openingPosterBlob, '', 'openingPoster') : '';

  const photos = (state.photos || [])
    .map((p, idx) => ({
      src: resolveMedia(p.blob, p.demo, `photo_${idx}`),
      cap: p.cap || '',
      pos: `${p.x ?? 50}% ${p.y ?? 50}%`,
      zoom: p.zoom || 1,
    }))
    .filter((p) => p.src);

  const sortedEvents = (state.type === 'wedding' ? (state.events || []) : [])
    .filter((ev) => mode !== 'zip' || Boolean(ev.date))
    .slice()
    .sort((a, b) => `${a.date || '9999'} ${a.time || ''}`.localeCompare(`${b.date || '9999'} ${b.time || ''}`))
    .map((ev) => ({
      emo: ev.emo || '✨',
      name: ev.name || 'Ceremony',
      when: formatEventWhen(ev.date, ev.time),
      place: ev.venue || '',
      dress: ev.dress || '',
      c1: ev.c1 || '#b8893d',
      c2: ev.c2 || '#f3d78a',
    }));

  const targetUtc = zonedDateToUtc(state.date, state.time || '19:00', state.timezone || 'UTC');
  const venueAddrOneLine = [state.venue?.name, state.venue?.addr].filter(Boolean).join(', ').replace(/\n/g, ', ');
  const dirUrl = (state.venue?.map || '').trim() || (venueAddrOneLine
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueAddrOneLine)}`
    : '');

  const enabled = state.enabledWidgets || {};
  const order = Array.isArray(state.widgetOrder) ? state.widgetOrder : DEFAULT_WIDGET_ORDER;

  const widgetBlocks = {
    letter: `
      <section id="secLetter" data-widget="letter" class="sec-blk rv">
        <div class="letter-shell ${state.letterStyle === 'vellum' ? 'is-vel' : 'is-env'}">
          <div class="letter-paper">
            <h2 id="letterTitle" class="letter-salute"></h2>
            <p id="letterBody" class="letter-body"></p>
            <p id="letterSignoff" class="letter-sign"></p>
          </div>
        </div>
      </section>
    `,
    date: `
      <section id="dateSec" data-widget="date" class="sec-blk rv">
        <h2 class="sec-hd">Save the Date</h2>
        <div id="rbox" class="rbox" tabindex="0" role="button" aria-label="Swipe or press Enter to reveal the wedding date">
          <div class="rbox-back">
            <span id="dcWd" class="dc-wd"></span>
            <span id="dcDd" class="dc-dd"></span>
            <span id="dcMo" class="dc-mo"></span>
            <span id="dcMu" class="dc-mu"></span>
          </div>
          <div id="pg" class="pg"><div><div style="font:400 22px/1.2 var(--f-disp);color:var(--gold);">Swipe or Tap</div><div style="font-size:12px;opacity:.82;margin-top:4px;">to reveal the date</div></div></div>
        </div>
        <p id="pulltip" class="pulltip">Slide open the cover to unveil the celebration date</p>
        <div id="after" class="after">
          <div id="cdGrid" class="cd-grid">
            <div class="cd-cell"><b id="cd-d">00</b><span>Days</span></div>
            <div class="cd-cell"><b id="cd-h">00</b><span>Hours</span></div>
            <div class="cd-cell"><b id="cd-m">00</b><span>Mins</span></div>
            <div class="cd-cell"><b id="cd-s">00</b><span>Secs</span></div>
          </div>
          <p id="cdMsg" hidden style="font-weight:600;color:var(--gold);margin:0 0 14px;"></p>
          <div id="calRow" class="cal-row">
            <a id="gcalBtn" class="btn-inv" target="_blank" rel="noopener">📅 Google Calendar</a>
            <button type="button" id="icsBtn" class="btn-inv fill">⬇ Apple / Outlook (.ics)</button>
          </div>
        </div>
      </section>
    `,
    events: `
      <section id="secEvents" data-widget="events" class="sec-blk rv">
        <h2 class="sec-hd">Celebration Festivities</h2>
        <div id="evStackOuter">
          <div class="sp-wrap"><div id="evsphere" class="sp-track" tabindex="0" aria-label="Festivities card carousel"></div></div>
          <div class="sp-nav">
            <button type="button" id="evPrev" class="sp-arr" aria-label="Previous event">‹</button>
            <div id="evDots" class="sp-dots"></div>
            <button type="button" id="evNext" class="sp-arr" aria-label="Next event">›</button>
          </div>
        </div>
        <div id="evTimeline" class="tl-wrap" hidden></div>
      </section>
    `,
    gallery: `
      <section id="secGallery" data-widget="gallery" class="sec-blk rv">
        <h2 id="storyHead" class="sec-hd">Our Story</h2>
        <div class="sp-wrap"><div id="sphere" class="sp-track" tabindex="0" aria-label="Photo gallery carousel"></div></div>
        <div class="sp-nav">
          <button type="button" id="galPrev" class="sp-arr" aria-label="Previous photo">‹</button>
          <div id="galDots" class="sp-dots"></div>
          <button type="button" id="galNext" class="sp-arr" aria-label="Next photo">›</button>
        </div>
      </section>
    `,
    venue: `
      <section id="venueSec" data-widget="venue" class="sec-blk rv">
        <div id="venueCity" class="venue-city"></div>
        <div class="venue-card">
          <h2 id="venueName" class="sec-hd" style="margin-bottom:6px;"></h2>
          <p id="venueAddr" class="venue-addr"></p>
          <div class="cal-row">
            <a id="mapDirBtn" class="btn-inv fill" target="_blank" rel="noopener">📍 Get Directions</a>
            <button type="button" id="copyAddrBtn" class="btn-inv">📋 Copy Address</button>
          </div>
          <div id="copyAddrMsg" role="status" aria-live="polite" style="font-size:12px;color:var(--gold);margin-top:8px;min-height:16px;"></div>
          <div id="mapEmbedWrap" class="map-frame" hidden></div>
        </div>
      </section>
    `,
    dress: `
      <section id="dressSec" data-widget="dress" class="sec-blk rv">
        <h2 class="sec-hd">Dress Code &amp; Details</h2>
        <p id="dressNote" style="color:var(--muted);max-width:38ch;margin:0 auto;"></p>
        <div id="dressList" class="dc-swatches"></div>
        <p id="detailsNote" style="font-size:13px;color:var(--muted);max-width:40ch;margin:10px auto 0;"></p>
      </section>
    `,
    rsvp: `
      <section id="secRsvp" data-widget="rsvp" class="sec-blk rv">
        <h2 class="sec-hd">Kindly Reply</h2>
        <form id="rsvpForm" class="rsvp-card" novalidate>
          <label for="rsvpName" style="font-size:12px;font-weight:600;display:block;margin-bottom:4px;">Full Name</label>
          <input id="rsvpName" type="text" placeholder="Your name" required />
          <div class="att-row">
            <label class="att-opt"><input type="radio" name="att" value="yes" checked /> Joyfully Accepts</label>
            <label class="att-opt"><input type="radio" name="att" value="maybe" /> Tentative</label>
            <label class="att-opt"><input type="radio" name="att" value="no" /> Regrets</label>
          </div>
          <label for="rsvpGuests" style="font-size:12px;font-weight:600;display:block;margin-bottom:4px;">Party Size</label>
          <select id="rsvpGuests">
            <option value="1">1 Guest</option><option value="2">2 Guests</option><option value="3">3 Guests</option><option value="4">4 Guests</option>
          </select>
          <label for="rsvpNote" style="font-size:12px;font-weight:600;display:block;margin-bottom:4px;">Note / Dietary wishes (optional)</label>
          <textarea id="rsvpNote" rows="2" placeholder="Excited to celebrate with you!"></textarea>
          <p id="rsvpErr" hidden style="color:#dc2626;font-size:12.5px;margin:0 0 8px;"></p>
          <button type="submit" id="rsvpSubmitBtn" class="btn-inv fill" style="width:100%;justify-content:center;">Confirm Reply</button>
        </form>
        <div id="rsvpTicket" class="ticket" hidden>
          <div id="tkStatus" class="tk-admit"></div>
          <div id="tkName" class="tk-name"></div>
          <div id="tkCount" class="tk-meta" style="font-weight:600;"></div>
          <div id="tkDate" class="tk-meta"></div>
          <div id="tkPlace" class="tk-meta"></div>
          <div class="cal-row" style="margin-top:14px;">
            <button type="button" id="tkPrintBtn" class="btn-inv fill">🖨 Save / Print Pass</button>
            <button type="button" id="tkEditBtn" class="btn-inv" style="color:#4a0915;">Change Reply</button>
          </div>
        </div>
      </section>
    `,
    faq: `
      <section id="faqSec" data-widget="faq" class="sec-blk rv">
        <h2 class="sec-hd">Questions &amp; Closing</h2>
        <div id="faqList" class="faq-list"></div>
        <div class="bye-sec" style="padding:20px 0 36px;">
          <h3 id="welcomeHead" class="sec-hd" style="font-size:26px;"></h3>
          <p id="famTxt" class="fam-sign"></p>
          <p id="kidsTxt" style="font-size:13px;color:var(--muted);max-width:34ch;margin:6px auto 0;"></p>
        </div>
      </section>
    `,
  };

  const renderedWidgetsHtml = order
    .filter((key) => enabled[key] !== false && widgetBlocks[key])
    .map((key) => widgetBlocks[key])
    .join('\n');

  const cfgPayload = {
    inviteId: state.inviteId,
    openTitle: state.openTitle,
    openSub: state.openSub,
    together: state.together,
    invite: state.invite,
    letterTitle: state.letterTitle,
    letterBody: state.letterBody,
    letterSignoff: state.letterSignoff,
    logoMode: state.logoMode,
    logo: logoSrc,
    decor: decorSrc,
    openingMode: state.openingMode,
    openingVideo: videoSrc,
    openingPoster: posterSrc,
    openingFinalColor: state.openingFinalColor || theme.bg,
    name1: id.name1,
    name2: id.name2,
    lab1: id.lab1,
    par1: id.par1,
    lab2: id.lab2,
    par2: id.par2,
    title: id.title,
    dc,
    _targetMs: targetUtc ? targetUtc.getTime() : 0,
    _seeyou: dc ? `See you on ${dc.dd} ${dc.mo} ${dc.yr}` : '',
    cal: state.calendar ? buildGoogleCalendarUrl({
      date: state.date,
      time: state.time,
      timezone: state.timezone,
      title: id.title,
      invite: state.invite,
      venueName: state.venue?.name,
      venueAddr: state.venue?.addr,
    }) : '',
    icsContent: state.calendar ? buildIcsContent({
      inviteId: state.inviteId,
      date: state.date,
      time: state.time,
      timezone: state.timezone,
      title: id.title,
      ceremony: state.ceremony,
      invite: state.invite,
      venueName: state.venue?.name,
      venueAddr: state.venue?.addr,
      venueMap: dirUrl,
    }) : '',
    eventsLayout: state.eventsLayout || 'stack',
    events: sortedEvents,
    photos,
    storyHead: state.storyHead,
    cover: coverSrc ? { src: coverSrc, x: state.cover.x, y: state.cover.y, zoom: state.cover.zoom || 1 } : null,
    venue: {
      name: state.venue?.name || '',
      addr: state.venue?.addr || '',
      city: state.venue?.city || '',
      map: dirUrl,
      dir: dirUrl,
      embed: state.venue?.embed || '',
    },
    dressNote: state.dressNote || '',
    dressSwatches: state.dressSwatches || [],
    detailsNote: state.detailsNote || '',
    faqs: state.faqs || [],
    welcome: state.welcome,
    fam: state.fam,
    kids: state.kids,
    rsvpMode: enabled.rsvp === false ? 'off' : (state.rsvpMode || 'webhook'),
    rsvpEndpoint: state.rsvpEndpoint || '/api/rsvp',
    song: songSrc,
    songA: state.songA || 0,
    songB: (state.songA || 0) + (state.songLen || state.songDur || 18),
    particle: theme.particle,
    _edit: mode === 'live',
    _selectedWidget: selectedWidget,
  };

  const extraFonts = [];
  if (state.sty?.n?.f) extraFonts.push(state.sty.n.f.split(',')[0].replace(/['"]/g, '').trim().replace(/ /g, '+'));
  if (state.sty?.p?.f) extraFonts.push(state.sty.p.f.split(',')[0].replace(/['"]/g, '').trim().replace(/ /g, '+'));
  const gfUrl = `https://fonts.googleapis.com/css2?family=${theme.gf}${extraFonts.length ? '&family=' + extraFonts.join('&family=') : ''}&display=swap`;

  const stageHtml = buildStageMarkup(theme, state, videoSrc, posterSrc);
  const css = buildGuestCss(theme, state);
  const invJson = JSON.stringify(cfgPayload).replace(/</g, '\\u003c');

  const fontLink = mode === 'zip'
    ? `<link href="${esc(gfUrl)}" rel="stylesheet" />`
    : `<link rel="stylesheet" href="/assets/fonts/studio-fonts.css" /><link rel="stylesheet" href="/assets/fonts/baroque-fonts.css" /><link rel="stylesheet" href="/assets/fonts/ui-fonts.css" />`;

  const crestSvg = theme.emblem === 'cross'
    ? `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="21" cy="21" r="18" opacity=".45" /><path d="M21 9V33M13 17H29" stroke-linecap="round" /></svg>`
    : theme.emblem === 'crescent'
      ? `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M26 10a12 12 0 1 0 6 20 9.5 9.5 0 0 1-6-20Z" /><path d="M27 16l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4Z" /></svg>`
      : `<svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="21" cy="21" r="18" opacity=".6" /><path d="M21 7 L25 17 L35 21 L25 25 L21 35 L17 25 L7 21 L17 17 Z" /></svg>`;

  return `<!DOCTYPE html>
<html lang="en" dir="${state.rtl ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(id.title)}</title>
  <!--OG_META-->
  ${fontLink}
  <style>${css}</style>
</head>
<body class="${mode === 'live' ? '' : 'locked'}">
  <div id="akload"><div class="ak-box"><div style="font:400 18px/1.2 var(--f-disp);letter-spacing:.08em;">PREPARING INVITATION</div><div class="ak-bar-w"><i id="akBar"></i></div></div></div>

  <div id="scene" data-widget="opening">
    <button type="button" id="skipOpen" class="skip-btn">Skip →</button>
    <div id="bw">${stageHtml}</div>
  </div>

  <canvas id="petals" aria-hidden="true"></canvas>
  <audio id="bgm" loop preload="auto"></audio>
  <button type="button" id="musicBtn" aria-label="Toggle music" aria-pressed="true" hidden>🔊</button>

  <main id="page" class="in">
    <section id="heroSec" data-widget="hero" class="hero-sec">
      <img id="heroBg" class="hero-bg" alt="" hidden />
      <div class="hero-scrim"></div>
      <img id="heroDecor" class="hero-decor" alt="" hidden />
      <div class="hero-content">
        <div id="crestSlot" class="crest-box">${crestSvg}</div>
        <p id="togetherTxt" class="tog"></p>
        <div class="names-wrap">
          <h1 id="n1" class="name-line"></h1>
          <div id="ampTxt" class="amp"></div>
          <h1 id="n2" class="name-line"></h1>
        </div>
        <p id="p1" class="par-line"></p>
        <p id="p2" class="par-line"></p>
        <p id="inviteTxt" class="inv-line"></p>
        <div class="scroll-cue">Scroll ↓</div>
      </div>
    </section>

    ${renderedWidgetsHtml}
  </main>

  <script>window.INV = ${invJson};</script>
  <script>${GUEST_RUNTIME_JS}</script>
</body>
</html>`;
}
