import { OCCASION_META, WIDGET_CATALOG, COMMON_TIMEZONES, validateForExport, computeIdentityParts } from './state.js';
import { OTL_THEMES, THEMES, getTheme } from './themes.js';
import { icon } from './icons.js';

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSelectedPhotoUrl(srcObj, resolvedUrls) {
  if (!srcObj) return '';
  if (srcObj.blob && resolvedUrls[srcObj.blob]) return resolvedUrls[srcObj.blob];
  if (srcObj.demo) return `/${srcObj.demo}`;
  return '';
}

export function renderLeftWidgetsPanel({ root, state, selectedWidget }) {
  const fixed = WIDGET_CATALOG.filter((w) => w.fixed);
  const enabled = state.enabledWidgets || {};
  const order = state.widgetOrder || [];

  const rowsHtml = [
    ...fixed.map((w, idx) => `
      <div class="w-row ${selectedWidget === w.key ? 'active' : ''}" data-sel-widget="${w.key}">
        <div class="w-row-l">
          <span class="w-idx">${String(idx + 1).padStart(2, '0')}</span>
          <div style="min-width:0;">
            <div class="w-name">${icon(w.icon, 13)} <span>${escHtml(w.title)}</span></div>
            <div class="w-sub">${escHtml(w.sub)}</div>
          </div>
        </div>
      </div>
    `),
    ...order.map((key, idx) => {
      const w = WIDGET_CATALOG.find((x) => x.key === key);
      if (!w) return '';
      const isOn = enabled[key] !== false;
      return `
        <div class="w-row ${selectedWidget === key ? 'active' : ''} ${!isOn ? 'disabled' : ''}" data-sel-widget="${key}">
          <div class="w-row-l">
            <span class="w-idx">${String(idx + 3).padStart(2, '0')}</span>
            <div style="min-width:0;">
              <div class="w-name">${icon(w.icon, 13)} <span>${escHtml(w.title)}</span></div>
              <div class="w-sub">${escHtml(w.sub)}</div>
            </div>
          </div>
          <div class="w-acts">
            <button type="button" class="icon-btn" data-move-w="${key}:-1" title="Move up" ${idx === 0 ? 'disabled' : ''}>${icon('arrowUp', 12)}</button>
            <button type="button" class="icon-btn" data-move-w="${key}:1" title="Move down" ${idx === order.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 12)}</button>
            <button type="button" class="icon-btn" data-toggle-w="${key}" title="${isOn ? 'Hide widget' : 'Show widget'}">${isOn ? icon('eye', 12) : icon('eyeOff', 12)}</button>
          </div>
        </div>
      `;
    }),
  ].join('');

  const paletteItems = WIDGET_CATALOG.filter((w) => !w.fixed).map((w) => {
    const isOn = enabled[w.key] !== false;
    return `
      <button type="button" class="pal-chip ${isOn ? 'on' : ''}" data-toggle-w="${w.key}">
        <span style="display:inline-flex;align-items:center;gap:5px;">${icon(w.icon, 12)} ${escHtml(w.title.split(' ')[0])}</span>
        <span>${isOn ? icon('check', 11) : icon('plus', 11)}</span>
      </button>
    `;
  }).join('');

  root.innerHTML = `
    <div class="maker-dock">
      <div class="pane-kicker" style="margin-bottom:6px;">MAKER CATEGORIES</div>
      <div class="maker-btn-grid" role="group" aria-label="Maker categories">
        <button type="button" class="maker-cat-btn active" id="sbMakerMinBtn" data-sb-maker="minimalism">
          <span class="mc-ico">${icon('sparkles', 13)}</span>
          <span class="mc-txt">
            <strong>Minimalism</strong>
            <small>Editorial stages</small>
          </span>
        </button>
        <button type="button" class="maker-cat-btn" id="sbMakerBqBtn" data-sb-maker="baroque">
          <span class="mc-ico">${icon('layers', 13)}</span>
          <span class="mc-txt">
            <strong>Baroque</strong>
            <small>50 Studio</small>
          </span>
        </button>
        <button type="button" class="maker-cat-btn" id="sbMakerLuxBtn" data-sb-maker="luxury">
          <span class="mc-ico">${icon('crown', 13)}</span>
          <span class="mc-txt">
            <strong>Luxury</strong>
            <small>31 Bespoke</small>
          </span>
        </button>
      </div>
    </div>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:8px;">
      Invitation Flow (Click or Reorder)
    </div>
    <div class="widget-list">${rowsHtml}</div>
    <div class="widget-palette">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);">
        Widgets Palette (Toggle On / Off)
      </div>
      <div class="palette-grid">${paletteItems}</div>
    </div>
  `;
}

export function renderLeftGuidePanel({ root, state, lux = null, isLuxury = false }) {
  const activeLux = Boolean(isLuxury && lux);
  const wf = activeLux ? (lux.aiWorkflow || {}) : (state.aiWorkflow || {});
  const id = activeLux
    ? {
        name1: lux.category === 'card' ? (lux.cardExtras?.recipient || 'Guest') : (lux.hero?.primaryName || 'Partner 1'),
        name2: lux.category === 'card' ? '' : (lux.hero?.secondaryName || ''),
      }
    : computeIdentityParts(state, true);
  const names = id.name2 ? `${id.name1} & ${id.name2}` : id.name1;
  const theme = activeLux ? getTheme(lux.themeSlug) : getTheme(state.theme);
  const occLabel = activeLux ? lux.category : state.type;
  const dateLabel = activeLux ? (lux.scheduleDate?.dateLabel || lux.scheduleDate?.mainDate || '2027-06-12') : `${state.date} ${state.time}`;
  const venueLabel = activeLux ? (lux.venue?.name || 'Custom Venue') : `${state.venue?.name || ''}, ${state.venue?.city || ''}`;
  const missing = activeLux
    ? (() => {
        const list = [];
        if (lux.category === 'card') {
          if (!String(lux.cardExtras?.headline || lux.noelCard?.title || lux.hero?.primaryName || '').trim()) {
            list.push({ sec: 'intro', label: 'Card greeting headline' });
          }
        } else {
          if (!String(lux.hero?.primaryName || '').trim()) list.push({ sec: 'names', label: 'Primary name' });
          if (!String(lux.scheduleDate?.mainDate || '').trim()) list.push({ sec: 'date', label: 'Main event date' });
        }
        return list;
      })()
    : validateForExport(state);
  const doneSet = new Set(activeLux ? (lux.guideDone || []) : (state.guideDone || []));
  const qa = activeLux ? (lux.lastCheckQa || {}) : (state.lastCheckQa || {});

  const briefTxt = wf.brief || `Occasion: ${occLabel}\nNames: ${names}\nDate: ${dateLabel}\nPlace: ${venueLabel}\nMood: ${theme.mood?.en || 'Tactile luxury reveal'}\nAsk me if anything is missing. Do not invent anything.`;
  const scriptTxt = (wf.scriptScenes && wf.scriptScenes.length)
    ? wf.scriptScenes.join('\n')
    : `1. Start on ${theme.stageLabel || theme.name} in deep ambient light.\n2. Focal seal unlocks smoothly with one metaphor.\n3. Transition into a clean, uncluttered final frame for "${names}".`;
  const sbTxt = (wf.storyboardPrompts && wf.storyboardPrompts.length)
    ? wf.storyboardPrompts.join('\n\n')
    : `Frame 1: Macro vertical 9:16 shot of ${theme.name} hero material. No text on the image, vertical 9:16, no borders.\nFrame 2: Mid-opening 9:16 reveal from identical camera angle and palette.\nFrame 3: Calm final surface with space for names and date.`;
  const grokTxt = wf.grokPrompt || `Create a vertical 9:16 video as one continuous shot, a single take. No camera cuts. Start filled with @image 1, transition through @image 2, settle smoothly into @image 3.`;

  const steps = [
    { n: '01', title: 'Brief (~10m)', desc: 'Half-page brief: Names, Date, Place, Mood, Kids/Transfer & Guest Action.', body: briefTxt },
    { n: '02', title: 'Script & Concept (~20m)', desc: 'One metaphor per invitation + 3–4 colors + calm final frame for HTML.', body: scriptTxt },
    { n: '03', title: '9:16 Storyboard (~60m)', desc: 'Sequential vertical 9:16 frames with zero text & consistent lighting.', body: sbTxt },
    { n: '04', title: 'Animation in Grok (@image)', desc: 'Tag @image 1, @image 2, @image 3 in one continuous shot; Extend for >6s.', body: grokTxt },
  ];

  root.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
      <strong style="font-size:12.5px;">ON THE LIST · 8-Step Scratch Guide</strong>
      <button type="button" class="btn-soft btn-sm" id="regenWorkflowBtn">${icon('refresh', 12)} Refresh AI</button>
    </div>

    ${steps.map((st) => `
      <div class="guide-card">
        <h4>
          <span>${st.n} · ${escHtml(st.title)}</span>
          <label style="font-size:11px;font-weight:500;display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input type="checkbox" data-guide-step="${st.n}" ${doneSet.has(st.n) ? 'checked' : ''} /> Done
          </label>
        </h4>
        <div style="font-size:11.5px;color:var(--muted);">${escHtml(st.desc)}</div>
        <pre>${escHtml(st.body)}</pre>
        <button type="button" class="btn-outline btn-sm" data-copy-txt="${escHtml(st.body)}">${icon('copy', 12)} Copy prompt</button>
      </div>
    `).join('')}

    <div class="guide-card">
      <h4>
        <span>05 · Texts &amp; Files</span>
        <label style="font-size:11px;font-weight:500;display:flex;align-items:center;gap:4px;cursor:pointer;">
          <input type="checkbox" data-guide-step="05" ${doneSet.has('05') ? 'checked' : ''} /> Done
        </label>
      </h4>
      <p style="margin:4px 0 8px;font-size:11.5px;color:var(--muted);">
        Prepare Intro, Names, 3–5 sentence Letter, Countdown, Venue &amp; Dress Swatches. Keep RSVP short: ask extra questions only when attending — <strong>“No, I’m out”</strong> submits cleanly.
      </p>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="btn-outline btn-sm" data-jump-w="letter">${icon('mail', 12)} Letter</button>
        <button type="button" class="btn-outline btn-sm" data-jump-w="rsvp">${icon('check', 12)} RSVP Form</button>
      </div>
    </div>

    <div class="guide-card">
      <h4>
        <span>06–07 · Build, Decor &amp; Edits</span>
        <label style="font-size:11px;font-weight:500;display:flex;align-items:center;gap:4px;cursor:pointer;">
          <input type="checkbox" data-guide-step="07" ${doneSet.has('07') ? 'checked' : ''} /> Done
        </label>
      </h4>
      <p style="margin:4px 0 8px;font-size:11.5px;color:var(--muted);">
        Match backdrop hex to the final video frame, layer transparent PNG decor (wax seal / botanicals), pick Envelope or Vellum card styling, or run targeted bottom-bar AI edits.
      </p>
      <button type="button" class="btn-outline btn-sm" data-jump-w="${activeLux ? 'design' : 'hero'}">${icon('wand', 12)} ${activeLux ? 'Open Design & Decor' : 'Edit Hero Decor & Letter'}</button>
    </div>

    <div class="guide-card">
      <h4>
        <span>08 · Check &amp; Send (Guest QA)</span>
        <label style="font-size:11px;font-weight:500;display:flex;align-items:center;gap:4px;cursor:pointer;">
          <input type="checkbox" data-guide-step="08" ${doneSet.has('08') ? 'checked' : ''} /> Done
        </label>
      </h4>
      ${missing.length === 0
        ? `<div class="status-banner ok" style="margin-top:6px;">${icon('check', 13)} <span>Core details filled. Run every guest check below before sending!</span></div>`
        : `<div class="status-banner err" style="margin-top:6px;">Missing: ${missing.map((m) => escHtml(m.label)).join(', ')}</div>`
      }
      <div class="lux-step8-grid">
        ${[
          ['openedIntro', 'Tap intro & verify transition into names'],
          ['checkedDetails', 'Verify date, time, address, Map & .ics Calendar'],
          ['testedRsvpYes', 'Test "Yes, I\'m in" & "No, I\'m out" replies'],
          ['checkedIncognito', 'Open live URL in incognito mobile view'],
        ].map(([k, lbl]) => `
          <label class="lux-step8-row">
            <span>${escHtml(lbl)}</span>
            <input type="checkbox" data-qa-check="${k}" ${qa[k] ? 'checked' : ''} />
          </label>
        `).join('')}
      </div>
    </div>
  `;
}

function renderHeroCoupleFields(state) {
  if (state.type === 'birthday') {
    return `
      <div class="field">
        <label for="inpChildName">Birthday person's name</label>
        <input id="inpChildName" class="inp" data-bind="child" value="${escHtml(state.child)}" />
      </div>
      <div class="grid2">
        <div class="field">
          <label for="inpChildLab">Prefix <span class="opt">optional</span></label>
          <input id="inpChildLab" class="inp" data-bind="childLab" value="${escHtml(state.childLab)}" />
        </div>
        <div class="field">
          <label for="inpChildParents">Parents <span class="opt">optional</span></label>
          <input id="inpChildParents" class="inp" data-bind="childPar" value="${escHtml(state.childPar)}" />
        </div>
      </div>
    `;
  }
  if (state.type === 'home') {
    return `
      <div class="field">
        <label for="inpFamilyName">Family name</label>
        <input id="inpFamilyName" class="inp" data-bind="family" value="${escHtml(state.family)}" />
      </div>
      <div class="field">
        <label for="inpFamilyHosts">Hosts <span class="opt">optional</span></label>
        <input id="inpFamilyHosts" class="inp" data-bind="hostPar" value="${escHtml(state.hostPar)}" />
      </div>
    `;
  }

  const brideFirst = state.order === 'bride';
  const k1 = brideFirst ? 'bride' : 'groom';
  const k2 = brideFirst ? 'groom' : 'bride';
  const pk1 = brideFirst ? 'bridePar' : 'groomPar';
  const pk2 = brideFirst ? 'groomPar' : 'bridePar';

  return `
    <div class="field">
      <label>Display order</label>
      <div class="seg">
        <button type="button" class="seg-btn ${!brideFirst ? 'active' : ''}" data-order="groom">Groom first</button>
        <button type="button" class="seg-btn ${brideFirst ? 'active' : ''}" data-order="bride">Bride first</button>
      </div>
    </div>
    <div class="grid2">
      <div class="field">
        <label for="inpName1">${brideFirst ? "Bride's name" : "Groom's name"}</label>
        <input id="inpName1" class="inp" data-bind="${k1}" value="${escHtml(state[k1])}" />
      </div>
      <div class="field">
        <label for="inpName2">${brideFirst ? "Groom's name" : "Bride's name"}</label>
        <input id="inpName2" class="inp" data-bind="${k2}" value="${escHtml(state[k2])}" />
      </div>
    </div>
    <div class="style-row">
      <button type="button" class="tb-btn" data-font-target="n">Aa Name font</button>
      <button type="button" class="tb-btn ${state.sty.n.b ? 'active' : ''}" data-sty-toggle="n.b"><b>B</b></button>
      <button type="button" class="tb-btn ${state.sty.n.i ? 'active' : ''}" data-sty-toggle="n.i"><i>I</i></button>
    </div>
    <div class="grid2">
      <div class="field">
        <label for="inpPar1">${brideFirst ? 'Daughter of' : 'Son of'}</label>
        <input id="inpPar1" class="inp" data-bind="${pk1}" value="${escHtml(state[pk1])}" />
      </div>
      <div class="field">
        <label for="inpPar2">${brideFirst ? 'Son of' : 'Daughter of'}</label>
        <input id="inpPar2" class="inp" data-bind="${pk2}" value="${escHtml(state[pk2])}" />
      </div>
    </div>
    <div class="style-row">
      <button type="button" class="tb-btn" data-font-target="p">Aa Parents font</button>
      <button type="button" class="tb-btn ${state.sty.p.b ? 'active' : ''}" data-sty-toggle="p.b"><b>B</b></button>
      <button type="button" class="tb-btn ${state.sty.p.i ? 'active' : ''}" data-sty-toggle="p.i"><i>I</i></button>
    </div>
  `;
}

export function renderRightWidgetInspector({ root, state, selectedWidget, resolvedUrls, adjustingCover }) {
  const theme = getTheme(state.theme);
  const coverUrl = getSelectedPhotoUrl(state.cover, resolvedUrls);
  const tzOptions = Array.from(new Set([state.timezone, ...COMMON_TIMEZONES].filter(Boolean)));

  if (selectedWidget === 'opening') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('sparkles', 14)}</span> 3D / Video Opening</h3>
        <p class="insp-sub">Active 3D style: ${escHtml(theme.stageLabel)}</p>
        <div class="field">
          <label for="inpOpenTitle">Opening title</label>
          <input id="inpOpenTitle" class="inp" data-bind="openTitle" value="${escHtml(state.openTitle)}" />
        </div>
        <div class="field">
          <label for="inpOpenSub">Subtitle <span class="opt">optional</span></label>
          <input id="inpOpenSub" class="inp" data-bind="openSub" value="${escHtml(state.openSub)}" />
        </div>
        <div class="field">
          <label>Crest / Logo</label>
          <div class="seg">
            <button type="button" class="seg-btn ${state.logoMode === 'default' ? 'active' : ''}" data-logo-mode="default">Default Crest</button>
            <button type="button" class="seg-btn ${state.logoMode === 'png' ? 'active' : ''}" data-logo-mode="png">My PNG</button>
            <button type="button" class="seg-btn ${state.logoMode === 'none' ? 'active' : ''}" data-logo-mode="none">None</button>
          </div>
          ${state.logoMode === 'png' ? `<input type="file" id="inpLogoFile" accept="image/png,image/webp,image/svg+xml" class="inp" style="margin-top:8px;" />` : ''}
        </div>
        <div class="field">
          <label>Entrance Mode</label>
          <div class="seg">
            <button type="button" class="seg-btn ${state.openingMode !== 'video' ? 'active' : ''}" data-open-mode="css3d">CSS 3D Stage</button>
            <button type="button" class="seg-btn ${state.openingMode === 'video' ? 'active' : ''}" data-open-mode="video">9:16 Video</button>
          </div>
          ${state.openingMode === 'video' ? `
            <div class="hint-box">
              Upload your Grok 9:16 MP4 + optional poster &amp; final-frame fade color (PDF Step 7):
              <div class="field" style="margin-top:8px;"><label>Opening MP4</label><input id="inpOpeningVideo" type="file" accept="video/mp4,video/webm" class="inp" /></div>
              <div class="field"><label>Poster Image</label><input id="inpOpeningPoster" type="file" accept="image/*" class="inp" /></div>
              <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
                <label style="margin:0;font-size:11.5px;">Final-frame fade hex</label>
                <input type="color" data-bind="openingFinalColor" value="${escHtml(state.openingFinalColor || theme.bg)}" />
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'hero') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('type', 14)}</span> Hero Names &amp; Backdrop</h3>
        <p class="insp-sub">Editable HTML typography with auto-fit single-line sizing.</p>
        ${renderHeroCoupleFields(state)}
        <div class="field">
          <label for="inpTogether">Line above names</label>
          <input id="inpTogether" class="inp" data-bind="together" value="${escHtml(state.together)}" />
        </div>
        <div class="field">
          <label for="inpInviteLine">Invitation line</label>
          <textarea id="inpInviteLine" class="txt" data-bind="invite">${escHtml(state.invite)}</textarea>
        </div>
      </div>
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('image', 14)}</span> Backdrop Photo &amp; Transparent Decor</h3>
        <div class="photo-box">
          <div class="cover-thumb ${adjustingCover ? 'adjusting' : ''}" id="coverThumbBox">
            ${coverUrl ? `<img id="coverThumbImg" src="${escHtml(coverUrl)}" alt="Cover" style="object-position:${state.cover.x}% ${state.cover.y}%;transform:scale(${state.cover.zoom || 1});" />` : `<div style="display:grid;place-items:center;height:100%;font-size:11px;color:var(--muted);">None</div>`}
          </div>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${coverUrl ? `<button type="button" class="btn-outline btn-sm" id="toggleAdjustCoverBtn">${adjustingCover ? `${icon('check', 12)} Done` : `${icon('sliders', 12)} Adjust`}</button>` : ''}
              <label class="btn-outline btn-sm" style="cursor:pointer;">Upload photo<input type="file" id="inpCoverFile" accept="image/*" hidden /></label>
              ${coverUrl ? `<button type="button" class="btn-outline btn-sm" id="resetCoverPosBtn">Reset</button>` : ''}
              ${coverUrl ? `<button type="button" class="btn-outline btn-sm" id="removeCoverBtn">Remove</button>` : ''}
            </div>
            ${adjustingCover && coverUrl ? `
              <input type="range" id="coverZoomRange" min="1" max="2.4" step="0.05" value="${state.cover.zoom || 1}" />
            ` : `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <label class="btn-soft btn-sm" style="cursor:pointer;">${icon('sparkles', 12)} Layer Decor PNG<input type="file" id="inpDecorFile" accept="image/png,image/webp,image/svg+xml" hidden /></label>
                ${state.decorBlob ? `<button type="button" class="btn-outline btn-sm" id="removeDecorBtn">Clear</button>` : ''}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'letter') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('mail', 14)}</span> Personal Letter Widget</h3>
        <p class="insp-sub">PDF Step 5/7: 3–5 warm sentences on a tactile paper card with envelope or vellum reveal.</p>
        <div class="field">
          <label>Reveal Style</label>
          <div class="seg">
            <button type="button" class="seg-btn ${state.letterStyle !== 'vellum' ? 'active' : ''}" data-letter-style="envelope">${icon('mail', 12)} Envelope Pocket</button>
            <button type="button" class="seg-btn ${state.letterStyle === 'vellum' ? 'active' : ''}" data-letter-style="vellum">${icon('sparkles', 12)} Translucent Vellum</button>
          </div>
        </div>
        <div class="field">
          <label for="inpLetterTitle">Greeting</label>
          <input id="inpLetterTitle" class="inp" data-bind="letterTitle" value="${escHtml(state.letterTitle)}" />
        </div>
        <div class="field">
          <label for="inpLetterBody">Letter message</label>
          <textarea id="inpLetterBody" class="txt" style="min-height:110px;" data-bind="letterBody">${escHtml(state.letterBody)}</textarea>
        </div>
        <div class="field">
          <label for="inpLetterSign">Signature</label>
          <input id="inpLetterSign" class="inp" data-bind="letterSignoff" value="${escHtml(state.letterSignoff)}" />
        </div>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'date') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('calendar', 14)}</span> Save-the-Date &amp; Calendar</h3>
        <p class="insp-sub">Interactive flip card, timezone-accurate countdown &amp; downloadable .ics.</p>
        <div class="grid2">
          <div class="field">
            <label for="inpMainDate">Date</label>
            <input id="inpMainDate" type="date" class="inp" data-bind="date" value="${escHtml(state.date)}" />
          </div>
          <div class="field">
            <label for="inpMainTime">Time</label>
            <input id="inpMainTime" type="time" class="inp" data-bind="time" value="${escHtml(state.time)}" />
          </div>
        </div>
        <div class="field">
          <label for="inpCeremony">Ceremony label</label>
          <input id="inpCeremony" class="inp" data-bind="ceremony" value="${escHtml(state.ceremony)}" />
        </div>
        <div class="field">
          <label for="inpTimezone">IANA Timezone</label>
          <select id="inpTimezone" class="sel" data-bind="timezone">
            ${tzOptions.map((tz) => `<option value="${escHtml(tz)}" ${tz === state.timezone ? 'selected' : ''}>${escHtml(tz)}</option>`).join('')}
          </select>
        </div>
        <label class="check-row">
          <input type="checkbox" data-bind-bool="calendar" ${state.calendar ? 'checked' : ''} />
          Show “Add to calendar” (Google + RFC <code>invite.ics</code>)
        </label>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'events') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('layers', 14)}</span> Schedule &amp; Festivities</h3>
        <p class="insp-sub">Switch between 3D card carousel or vertical editorial timeline.</p>
        <div class="field">
          <label>Layout Style</label>
          <div class="seg">
            <button type="button" class="seg-btn ${state.eventsLayout !== 'timeline' ? 'active' : ''}" data-ev-layout="stack">${icon('layers', 12)} 3D Perspective Stack</button>
            <button type="button" class="seg-btn ${state.eventsLayout === 'timeline' ? 'active' : ''}" data-ev-layout="timeline">${icon('book', 12)} Editorial Timeline</button>
          </div>
        </div>
        ${state.type !== 'wedding' ? `<div class="hint-box">Events list displays automatically in <strong>Wedding</strong> mode (switch occasion in Design &amp; Media tab).</div>` : ''}
        <div>
          ${(state.events || []).map((ev, idx) => `
            <div class="fn-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                <input class="inp" style="font-weight:700;" data-ev-field="name" data-idx="${idx}" value="${escHtml(ev.name)}" />
                <button type="button" class="btn-outline btn-sm" data-rm-ev="${idx}" title="Remove">${icon('x', 12)}</button>
              </div>
              <div class="grid2">
                <div class="field"><label>Date</label><input type="date" class="inp" data-ev-field="date" data-idx="${idx}" value="${escHtml(ev.date)}" /></div>
                <div class="field"><label>Time</label><input type="time" class="inp" data-ev-field="time" data-idx="${idx}" value="${escHtml(ev.time)}" /></div>
              </div>
              <div class="field" style="margin-top:6px;"><label>Venue</label><input class="inp" data-ev-field="venue" data-idx="${idx}" value="${escHtml(ev.venue)}" /></div>
              <button type="button" class="dress-pill" data-dress-idx="${idx}" style="margin-top:6px;">
                ${ev.dress ? `<span class="swatch-dot" style="background:${escHtml(ev.c1 || '#b8893d')};"></span> ${escHtml(ev.dress)}` : '+ Add dress code'}
              </button>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn-soft" id="addFunctionBtn" style="width:100%;">${icon('plus', 13)} Add function</button>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'gallery') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('image', 14)}</span> Photo Gallery 3D Stack</h3>
        <div class="field">
          <label for="inpStoryHead">Section heading</label>
          <input id="inpStoryHead" class="inp" data-bind="storyHead" value="${escHtml(state.storyHead)}" />
        </div>
        <div class="gal-grid">
          ${(state.photos || []).map((p, idx) => {
            const url = getSelectedPhotoUrl(p, resolvedUrls);
            return `
              <div class="gal-card">
                <div class="gal-img-wrap">
                  <img src="${escHtml(url)}" alt="Photo ${idx + 1}" style="object-position:${p.x ?? 50}% ${p.y ?? 50}%;transform:scale(${p.zoom || 1});" />
                  <button type="button" class="gal-rm" data-rm-photo="${idx}" title="Remove photo">${icon('x', 11)}</button>
                  <button type="button" class="gal-adj" data-adj-photo="${idx}">${icon('sliders', 11)} Adjust</button>
                </div>
                <input class="gal-cap" data-photo-cap="${idx}" value="${escHtml(p.cap)}" placeholder="Caption..." />
              </div>
            `;
          }).join('')}
        </div>
        <label class="btn-soft" style="width:100%;cursor:pointer;">${icon('arrowUp', 13)} Add more photos<input type="file" id="inpGalleryFiles" accept="image/*" multiple hidden /></label>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'venue') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('mapPin', 14)}</span> Venue &amp; Lazy Map</h3>
        <div class="field"><label for="inpVenueName">Venue name</label><input id="inpVenueName" class="inp" data-bind="venue.name" value="${escHtml(state.venue.name)}" /></div>
        <div class="field"><label for="inpVenueCity">City watermark</label><input id="inpVenueCity" class="inp" data-bind="venue.city" value="${escHtml(state.venue.city)}" /></div>
        <div class="field"><label for="inpVenueAddr">Full address</label><textarea id="inpVenueAddr" class="txt" data-bind="venue.addr">${escHtml(state.venue.addr)}</textarea></div>
        <div class="field"><label for="inpVenueMap">Google Maps link <span class="opt">optional</span></label><input id="inpVenueMap" type="url" class="inp" data-bind="venue.map" value="${escHtml(state.venue.map)}" placeholder="Auto-built from address if blank" /></div>
        <div class="field"><label for="inpVenueEmbed">Map iframe embed URL <span class="opt">optional</span></label><input id="inpVenueEmbed" type="url" class="inp" data-bind="venue.embed" value="${escHtml(state.venue.embed)}" placeholder="https://www.google.com/maps/embed?pb=..." /></div>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'dress') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('palette', 14)}</span> Dress Code &amp; Details</h3>
        <div class="field"><label for="inpDressNote">Dress code headline</label><input id="inpDressNote" class="inp" data-bind="dressNote" value="${escHtml(state.dressNote)}" /></div>
        ${(state.dressSwatches || []).map((sw, idx) => `
          <div class="fn-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
              <input class="inp" data-sw-field="label" data-sw-idx="${idx}" value="${escHtml(sw.label)}" placeholder="Swatch title" />
              <button type="button" class="btn-outline btn-sm" data-rm-sw="${idx}" title="Remove">${icon('x', 12)}</button>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" data-sw-field="c1" data-sw-idx="${idx}" value="${escHtml(sw.c1 || '#b8893d')}" />
              <input type="color" data-sw-field="c2" data-sw-idx="${idx}" value="${escHtml(sw.c2 || '#f3d78a')}" />
              <input class="inp" data-sw-field="note" data-sw-idx="${idx}" value="${escHtml(sw.note)}" placeholder="Attire description" />
            </div>
          </div>
        `).join('')}
        <button type="button" class="btn-outline btn-sm" id="addSwatchBtn" style="width:100%;margin-bottom:12px;">${icon('plus', 12)} Add color swatch</button>
        <div class="field">
          <label for="inpDetailsNote">Hospitality / Kids / Transfers note</label>
          <textarea id="inpDetailsNote" class="txt" data-bind="detailsNote">${escHtml(state.detailsNote)}</textarea>
        </div>
      </div>
    `;
    return;
  }

  if (selectedWidget === 'rsvp') {
    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('ticket', 14)}</span> RSVP Form (Primary Goal)</h3>
        <p class="insp-sub">PDF Step 5: Keep the reply form crisp and confirm where replies land.</p>
        <div class="field">
          <label>RSVP Collection Mode</label>
          <div class="seg">
            <button type="button" class="seg-btn ${state.rsvpMode === 'webhook' ? 'active' : ''}" data-rsvp-mode="webhook">${icon('inbox', 12)} Live Endpoint</button>
            <button type="button" class="seg-btn ${state.rsvpMode === 'ticket' ? 'active' : ''}" data-rsvp-mode="ticket">${icon('ticket', 12)} Admit Ticket</button>
            <button type="button" class="seg-btn ${state.rsvpMode === 'off' ? 'active' : ''}" data-rsvp-mode="off">Off</button>
          </div>
        </div>
        ${state.rsvpMode === 'webhook' ? `
          <div class="field">
            <label for="inpRsvpUrl">POST Endpoint URL</label>
            <input id="inpRsvpUrl" class="inp" data-bind="rsvpEndpoint" value="${escHtml(state.rsvpEndpoint)}" />
            <div class="hint-box">Default <code>/api/rsvp</code> stores responses in SQLite (viewable via <strong>RSVPs</strong>).</div>
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  // faq
  root.innerHTML = `
    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('help', 14)}</span> FAQ Disclosures &amp; Closing</h3>
      ${(state.faqs || []).map((f, idx) => `
        <div class="faq-card">
          <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px;">
            <input class="inp" data-faq-field="q" data-faq-idx="${idx}" value="${escHtml(f.q)}" placeholder="Question" />
            <button type="button" class="btn-outline btn-sm" data-rm-faq="${idx}" title="Remove">${icon('x', 12)}</button>
          </div>
          <textarea class="txt" data-faq-field="a" data-faq-idx="${idx}" placeholder="Answer">${escHtml(f.a)}</textarea>
        </div>
      `).join('')}
      <button type="button" class="btn-outline btn-sm" id="addFaqBtn" style="width:100%;margin-bottom:12px;">${icon('plus', 12)} Add FAQ row</button>
      <div class="field"><label for="inpWelcome">Closing heading</label><input id="inpWelcome" class="inp" data-bind="welcome" value="${escHtml(state.welcome)}" /></div>
      <div class="field"><label for="inpSignoff">Family sign-off</label><input id="inpSignoff" class="inp" data-bind="fam" value="${escHtml(state.fam)}" /></div>
      <div class="field"><label for="inpExtraLine">Closing note</label><textarea id="inpExtraLine" class="txt" data-bind="kids">${escHtml(state.kids)}</textarea></div>
    </div>
  `;
}

export function renderRightStyleMediaInspector({ root, state, lux = null, isLuxury = false, luxFilterCat = 'all' }) {
  const trimEnd = Math.min(state.songDur || 18, (state.songA || 0) + (state.songLen || state.songDur || 18));
  const luxItems = luxFilterCat === 'all'
    ? OTL_THEMES
    : OTL_THEMES.filter((t) => (t.event || 'wedding') === luxFilterCat);

  const curLuxTrack = isLuxury && lux
    ? (lux.music.useOriginal ? 'Design Original Score' : `${lux.music.title || 'Selected Track'}`)
    : '';

  root.innerHTML = `
    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('sun', 14)}</span> Appearance Mode</h3>
      <p class="insp-sub">Switch studio shell between Light, Dark, or OS System preference.</p>
      <div id="inspThemeSwitcher" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);"></div>
    </div>

    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('sliders', 14)}</span> Active Widget Maker</h3>
      <p class="insp-sub">Switch cleanly between Minimalism, Baroque (50 Studio), and Luxury (31 bespoke 8-Step sites).</p>
      <div class="bq-maker-cards">
        <button type="button" class="bq-mcard ${!isLuxury ? 'active' : ''}" data-switch-maker="minimalism">
          <strong>Minimalism ${!isLuxury ? '<span class="badge-new">Active</span>' : ''}</strong>
          <small>Editorial widgets &amp; AI Video</small>
        </button>
        <button type="button" class="bq-mcard" data-switch-maker="baroque">
          <strong>Baroque</strong>
          <small>50 Studio 3D &amp; 9:19 crop</small>
        </button>
        <button type="button" class="bq-mcard ${isLuxury ? 'active' : ''}" data-switch-maker="luxury">
          <strong>Luxury ${isLuxury ? '<span class="badge-new">Active</span>' : ''}</strong>
          <small>31 Bespoke 8-Step sites</small>
        </button>
      </div>
    </div>

    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('layers', 14)}</span> Template Collection</h3>
      <p class="insp-sub">Switch between Default (${THEMES.length}) and Luxury (${OTL_THEMES.length}).</p>
      <div class="cat-mode-seg" role="tablist" aria-label="Editor Template Category">
        <button type="button" class="seg-btn ${!isLuxury ? 'active' : ''}" data-editor-cat="studio">Default (${THEMES.length})</button>
        <button type="button" class="seg-btn ${isLuxury ? 'active' : ''}" data-editor-cat="luxury">${icon('crown', 12)} Luxury (${OTL_THEMES.length})</button>
      </div>

      ${isLuxury ? `
        <div class="seg" style="margin-bottom:10px;flex-wrap:wrap;">
          <button type="button" class="seg-btn ${luxFilterCat === 'all' ? 'active' : ''}" data-lux-filt="all">All (31)</button>
          <button type="button" class="seg-btn ${luxFilterCat === 'wedding' ? 'active' : ''}" data-lux-filt="wedding">Weddings (21)</button>
          <button type="button" class="seg-btn ${luxFilterCat === 'birthday' ? 'active' : ''}" data-lux-filt="birthday">Birthdays (5)</button>
          <button type="button" class="seg-btn ${luxFilterCat === 'card' ? 'active' : ''}" data-lux-filt="card">Cards (5)</button>
        </div>
        <div class="lux-design-grid">
          ${luxItems.map((t) => {
            const cover = t.coverLocal.startsWith('/') ? t.coverLocal : `/${t.coverLocal}`;
            const isActive = lux && lux.themeSlug === t.slug;
            return `
              <button type="button" class="lux-design-tile ${isActive ? 'active' : ''}" data-pick-lux="${escHtml(t.slug)}">
                <img src="${escHtml(cover)}" alt="${escHtml(t.name)}" loading="lazy" />
                <div class="tile-name">${escHtml(t.name)}</div>
                <div class="tile-sub">${escHtml(t.event)} · ${(t.styles || []).slice(0, 2).join(', ')}</div>
              </button>
            `;
          }).join('')}
        </div>
      ` : `
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:6px;">Minimalism (${THEMES.filter((t) => !t.fromInviteMaker).length}) · Sponsalia &amp; Editorial</div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:240px;overflow-y:auto;padding-right:2px;margin-bottom:10px;">
          ${THEMES.filter((t) => !t.fromInviteMaker).map((t) => `
            <button type="button" class="btn-outline btn-sm" data-pick-theme="${t.slug}" style="justify-content:flex-start;border-color:${state.theme === t.slug ? 'var(--acc)' : ''};background:${state.theme === t.slug ? 'var(--acc-soft)' : ''};">
              <span class="swatch-dot" style="background:${t.accent};"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(t.name)}</span>
            </button>
          `).join('')}
        </div>
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:6px;">Baroque Studio (${THEMES.filter((t) => t.fromInviteMaker).length})</div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:170px;overflow-y:auto;padding-right:2px;">
          ${THEMES.filter((t) => t.fromInviteMaker).map((t) => `
            <button type="button" class="btn-outline btn-sm" data-pick-theme="${t.slug}" style="justify-content:flex-start;border-color:${state.theme === t.slug ? 'var(--gold)' : ''};background:${state.theme === t.slug ? 'var(--acc-soft)' : ''};">
              <span class="swatch-dot" style="background:${t.accent};"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(t.name)}</span>
            </button>
          `).join('')}
        </div>
      `}
    </div>

    ${!isLuxury ? `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('sparkles', 14)}</span> Occasion Type</h3>
        <div class="seg" style="flex-wrap:wrap;">
          ${Object.entries(OCCASION_META).map(([k, m]) => `
            <button type="button" class="seg-btn ${state.type === k ? 'active' : ''}" data-type="${k}">${icon(m.icon, 13)} ${m.label}</button>
          `).join('')}
        </div>
        <label class="check-row">
          <input type="checkbox" data-bind-bool="rtl" ${state.rtl ? 'checked' : ''} /> Use RTL layout (Arabic / Urdu)
        </label>
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('music', 14)}</span> Music &amp; Waveform Trim</h3>
        <p class="insp-sub">${escHtml(state.songName)} · ${state.songA}s → ${trimEnd}s</p>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-outline btn-sm" id="openMusicModalBtn" style="flex:1;">Select song</button>
          <button type="button" class="btn-soft btn-sm" id="openTrimModalBtn" style="flex:1;">${icon('scissors', 12)} Trim loop</button>
        </div>
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('message', 14)}</span> WhatsApp Link Card</h3>
        <p class="insp-sub">1200×630 Open Graph preview card.</p>
        <button type="button" class="btn-outline btn-sm" id="openOgModalBtn" style="width:100%;">Preview &amp; Adjust OG Image</button>
      </div>
    ` : `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('wand', 14)}</span> Step 7 · Surface &amp; Decor</h3>
        <p class="insp-sub">Match final video frame color, letter surface, or add transparent PNG decor.</p>
        <button type="button" class="btn-outline btn-sm" data-jump-w="design" style="width:100%;">${icon('wand', 12)} Customize Decor &amp; Surface</button>
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('music', 14)}</span> Luxury Soundtrack</h3>
        <p class="insp-sub">${escHtml(curLuxTrack)}</p>
        <button type="button" class="btn-soft btn-sm" id="btnDesignLuxMusic" style="width:100%;">${icon('music', 12)} Pick From 30 Soundtracks</button>
      </div>
    `}
  `;
}

export function renderRightPublishQaInspector({ root, state, lux = null, isLuxury = false }) {
  if (isLuxury && lux) {
    const theme = getTheme(lux.themeSlug);
    const missing = [];
    if (lux.category !== 'card') {
      if (!lux.hero.primaryName.trim()) missing.push({ sec: 'names', label: 'Primary name' });
      if (!lux.scheduleDate.mainDate) missing.push({ sec: 'date', label: 'Main event date' });
    } else if (!(lux.cardExtras.headline || lux.noelCard.title || lux.hero.primaryName)) {
      missing.push({ sec: 'intro', label: 'Card greeting headline' });
    }
    const displayNames = lux.category === 'card'
      ? (lux.cardExtras.headline || lux.noelCard.title || theme.name)
      : (lux.hero.secondaryName ? `${lux.hero.primaryName} & ${lux.hero.secondaryName}` : lux.hero.primaryName);

    root.innerHTML = `
      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('crown', 14)}</span> Pre-Publish Readiness</h3>
        <p class="insp-sub">${escHtml(displayNames)} · ${escHtml(theme.name)}</p>
        ${missing.length === 0
          ? `<div class="status-banner ok" style="margin-top:0;">${icon('check', 13)} <span>All required Luxury details are ready for ZIP &amp; live publish.</span></div>`
          : `<div class="miss-list">${missing.map((m) => `<button type="button" class="miss-item" data-jump-w="${m.sec}"><span>${escHtml(m.label)}</span><span>Fix →</span></button>`).join('')}</div>`
        }
      </div>

      <div class="insp-card">
        <h3 class="insp-title"><span class="ico-circle">${icon('download', 14)}</span> Export ZIP &amp; Live Host</h3>
        <div style="display:grid;gap:8px;">
          <button type="button" class="btn-outline" id="inspRsvpBtn">${icon('inbox', 14)} Open SQLite RSVP Inbox</button>
          <button type="button" class="btn-primary" id="inspExportBtn"><span>Export Luxury ZIP &amp; Publish</span><span class="btn-circle-ico">${icon('arrowUpRight', 12)}</span></button>
        </div>
        <div class="hint-box">
          Packages localized 3D site assets, fonts, music, <code>otlBridge.js</code>, <code>invite.ics</code>, and live <code>/p/&lt;slug&gt;</code> URL.
        </div>
      </div>
    `;
    return;
  }

  const missing = validateForExport(state);
  const id = computeIdentityParts(state, true);
  const theme = getTheme(state.theme);

  root.innerHTML = `
    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('rocket', 14)}</span> Pre-Publish Readiness</h3>
      <p class="insp-sub">${escHtml(id.title)} · ${escHtml(theme.name)}</p>
      ${missing.length === 0
        ? `<div class="status-banner ok" style="margin-top:0;">${icon('check', 13)} <span>All required invitation details are filled.</span></div>`
        : `<div class="miss-list">${missing.map((m) => `<button type="button" class="miss-item" data-jump-w="${m.sec}"><span>${escHtml(m.label)}</span><span>Fix →</span></button>`).join('')}</div>`
      }
    </div>

    <div class="insp-card">
      <h3 class="insp-title"><span class="ico-circle">${icon('download', 14)}</span> Guest Replies &amp; Export</h3>
      <div style="display:grid;gap:8px;">
        <button type="button" class="btn-outline" id="inspRsvpBtn">${icon('inbox', 14)} Open SQLite RSVP Inbox</button>
        <button type="button" class="btn-primary" id="inspExportBtn"><span>Export ZIP &amp; Publish Live</span><span class="btn-circle-ico">${icon('arrowUpRight', 12)}</span></button>
      </div>
      <div class="hint-box">
        ZIP includes self-contained <code>index.html</code>, photos, trimmed audio, <code>invite.ics</code>, <code>vercel.json</code>, and <code>HOW-TO-PUBLISH.txt</code>.
      </div>
    </div>
  `;
}
