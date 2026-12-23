import { getTheme, STUDIO_50_THEMES } from './themes.js';
import { icon } from './icons.js';
import { escHtml } from './formBuilder.js';
import { getBlobObjectUrl } from './storage.js';
import {
  BAROQUE_EVENT_TYPES,
  getBaroqueSections,
  getBaroqueEmblemLabel,
  computeBaroqueIdentity,
  validateBaroqueState,
  formatBaroqueTime,
} from './baroqueState.js';

function countSectionSummary(bq, key) {
  switch (key) {
    case 'opening': {
      const logoLabel = bq.logoMode === 'custom' ? 'Custom PNG' : bq.logoMode === 'none' ? 'No logo' : getBaroqueEmblemLabel(bq.themeSlug);
      return `${bq.openingTitle || 'Shubh Vivaah'} · ${logoLabel}`;
    }
    case 'couple': {
      const id = computeBaroqueIdentity(bq, true);
      return id.headline;
    }
    case 'cover':
      return bq.cover?.src || bq.cover?.blob ? '9:19 frame active' : 'Hidden';
    case 'date':
      return bq.mainDate || 'Add main date';
    case 'functions': {
      const list = bq.functions || [];
      const undated = list.filter((f) => !f.date).length;
      return undated ? `${list.length} item${list.length === 1 ? '' : 's'} · ${undated} needs date` : `${list.length} scheduled`;
    }
    case 'venue':
      return bq.venueName || bq.cityWord || 'Add venue & map';
    case 'photos':
      return `${(bq.photos || []).length} photo${(bq.photos || []).length === 1 ? '' : 's'} · ${bq.galleryHeading || 'Gallery'}`;
    case 'music':
      return `${bq.music?.title || 'Select music'} · From ${formatBaroqueTime(bq.music?.startSec || 0)}`;
    case 'welcome':
      return bq.welcomeMsg ? bq.welcomeMsg.slice(0, 32) : 'Closing message';
    case 'og':
      return bq.og?.dataUrl ? 'Custom 1200×630 saved' : '1200×630 auto-card';
    default:
      return '';
  }
}

export function renderBaroqueLeftPane({
  root,
  bq,
  activeSection,
  onSelectSection,
  onSwitchOccasion,
  onSwitchMaker,
  onMoveSection,
  onToggleSection,
  onOpenQuickPrompt,
}) {
  const sections = getBaroqueSections(bq);
  const enabled = bq.enabledSections || {};
  const movableSecs = sections.filter((s) => s.movable);
  const toggleSecs = sections.filter((s) => s.toggleable);
  const missing = validateBaroqueState(bq);
  const totalReq = (bq.eventType === 'wedding' || bq.eventType === 'engagement') ? 5 : 3;
  const doneReq = Math.max(0, totalReq - missing.length);

  const rowsHtml = sections.map((s) => {
    const isSel = s.key === activeSection;
    const isOn = s.toggleable ? (s.key === 'music' ? (enabled.music !== false && bq.music?.enabled !== false) : enabled[s.key] !== false) : true;
    const hasWarn = s.key === 'functions' && isOn && (bq.functions || []).some((f) => !f.date);
    const isMiss = (s.key === 'couple' && missing.some((m) => m.sec === 'couple'))
      || (s.key === 'date' && missing.some((m) => m.sec === 'date'));
    const mIdx = movableSecs.findIndex((m) => m.key === s.key);
    const actionsHtml = s.movable ? `
      <div class="w-acts">
        <button type="button" class="icon-btn" data-bq-move="${s.key}:-1" title="Move up" aria-label="Move ${escHtml(s.title)} up" ${mIdx <= 0 ? 'disabled' : ''}>${icon('arrowUp', 12)}</button>
        <button type="button" class="icon-btn" data-bq-move="${s.key}:1" title="Move down" aria-label="Move ${escHtml(s.title)} down" ${mIdx >= movableSecs.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 12)}</button>
        <button type="button" class="icon-btn" data-bq-toggle="${s.key}" title="${isOn ? 'Hide section' : 'Show section'}" aria-label="${isOn ? 'Hide' : 'Show'} ${escHtml(s.title)}">${isOn ? icon('eye', 12) : icon('eyeOff', 12)}</button>
      </div>
    ` : s.toggleable ? `
      <div class="w-acts">
        <button type="button" class="icon-btn" data-bq-toggle="${s.key}" title="${isOn ? 'Disable' : 'Enable'}" aria-label="${isOn ? 'Hide' : 'Show'} ${escHtml(s.title)}">${isOn ? icon('eye', 12) : icon('eyeOff', 12)}</button>
      </div>
    ` : '';

    return `
      <div class="w-row ${isSel ? 'active' : ''} ${!isOn ? 'disabled' : ''} ${hasWarn || isMiss ? 'is-warn' : ''}" data-bq-sec="${s.key}">
        <div class="w-row-l">
          <span class="w-idx">${String(s.num).padStart(2, '0')}</span>
          <div style="min-width:0;">
            <div class="w-name">${icon(s.icon, 13)} <span>${escHtml(s.title)}</span>${hasWarn || isMiss ? '<span class="bq-warn-dot" title="Needs attention"></span>' : ''}</div>
            <div class="w-sub">${escHtml(countSectionSummary(bq, s.key))}</div>
          </div>
        </div>
        ${actionsHtml}
      </div>
    `;
  }).join('');

  const paletteHtml = toggleSecs.map((s) => {
    const isOn = s.key === 'music' ? (enabled.music !== false && bq.music?.enabled !== false) : enabled[s.key] !== false;
    return `
      <button type="button" class="pal-chip ${isOn ? 'on' : ''}" data-bq-toggle="${s.key}">
        <span style="display:inline-flex;align-items:center;gap:5px;">${icon(s.icon, 12)} ${escHtml(s.title.split(' ')[0])}</span>
        <span>${isOn ? icon('check', 11) : icon('plus', 11)}</span>
      </button>
    `;
  }).join('');

  root.innerHTML = `
    <div class="maker-dock">
      <div class="pane-kicker" style="margin-bottom:6px;">MAKER CATEGORIES</div>
      <div class="maker-btn-grid" role="group" aria-label="Maker categories">
        <button type="button" class="maker-cat-btn" id="sbMakerMinBtn" data-sb-maker="minimalism">
          <span class="mc-ico">${icon('sparkles', 13)}</span>
          <span class="mc-txt">
            <strong>Minimalism</strong>
            <small>Editorial stages</small>
          </span>
        </button>
        <button type="button" class="maker-cat-btn active" id="sbMakerBqBtn" data-sb-maker="baroque">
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

    <div class="bq-occ-wrap">
      <div class="pane-kicker" style="margin-bottom:6px;">OCCASION</div>
      <div class="bq-occasion-grid" role="tablist" aria-label="Baroque event type">
        ${Object.entries(BAROQUE_EVENT_TYPES).map(([k, meta]) => `
          <button type="button" class="bq-occ-btn ${bq.eventType === k ? 'active' : ''}" data-bq-occ="${k}" role="tab" aria-selected="${bq.eventType === k}">
            <span>${meta.emo}</span>
            <span>${escHtml(meta.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="pane-kicker" style="margin:12px 0 6px;display:flex;justify-content:space-between;align-items:center;">
      <span>BAROQUE SECTIONS (${sections.length})</span>
      <span class="pill-count">${doneReq}/${totalReq} req</span>
    </div>

    <div class="widget-list">${rowsHtml}</div>

    <div class="widget-palette">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);">
        Sections Palette (Toggle On / Off)
      </div>
      <div class="palette-grid">${paletteHtml}</div>
    </div>

    <div class="bq-side-card">
      <button type="button" class="btn-outline" id="bqAiBriefBtn" style="width:100%;justify-content:center;gap:6px;">
        ${icon('sparkles', 14)}
        <span>Generate Baroque Invite with AI</span>
      </button>
      <a class="bq-yt-tip" href="https://youtube.com/shorts/7hRwpmy5iG0" target="_blank" rel="noopener noreferrer">
        <span>▶</span>
        <span>How to get live link after ZIP</span>
        <span class="t-pill">Watch ↗</span>
      </a>
    </div>
  `;

  root.querySelectorAll('[data-sb-maker]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchMaker(btn.dataset.sbMaker));
  });
  root.querySelector('#bqAiBriefBtn')?.addEventListener('click', () => onOpenQuickPrompt());
  root.querySelectorAll('[data-bq-occ]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchOccasion(btn.dataset.bqOcc));
  });
  root.querySelectorAll('[data-bq-sec]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-bq-move], [data-bq-toggle]')) return;
      onSelectSection(row.dataset.bqSec, true);
    });
  });
  root.querySelectorAll('[data-bq-move]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [key, dir] = btn.dataset.bqMove.split(':');
      onMoveSection?.(key, Number(dir));
    });
  });
  root.querySelectorAll('[data-bq-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onToggleSection?.(btn.dataset.bqToggle);
    });
  });
}

async function resolveDisplayImg(src, blobKey) {
  if (blobKey) {
    const u = await getBlobObjectUrl(blobKey);
    if (u) return u;
  }
  return src || '';
}

export async function renderBaroqueRightInspector({
  root,
  bq,
  activeSection,
  rightTab,
  faithFilter = 'all',
  onChangeFaithFilter,
  onSelectSection,
  onRerender,
  onLiveChange,
  onSwitchTheme,
  onSwitchMaker,
  onSetAppearance,
  currentAppearance = 'system',
  onReset,
  onOpenFontModal,
  onOpenAddFnModal,
  onOpenDressModal,
  onOpenPhotoCropModal,
  onOpenMusicModal,
  onOpenOgModal,
  onOpenDownload,
  onJumpToField,
  putBlobFn,
}) {
  if (rightTab === 'design') {
    const filtered = STUDIO_50_THEMES.filter((t) => faithFilter === 'all' || t.faith === faithFilter);
    const countOf = (f) => (f === 'all' ? STUDIO_50_THEMES.length : STUDIO_50_THEMES.filter((t) => t.faith === f).length);

    root.innerHTML = `
      <div class="insp-head">
        <h3>Baroque Maker &amp; Styles</h3>
        <p>Linked to all 50 Invite-Maker 3D templates inside the dotted Scrollytelling workspace.</p>
      </div>

      <div class="insp-card">
        <div class="card-kicker">ACTIVE WIDGET MAKER</div>
        <div class="bq-maker-cards">
          <button type="button" class="bq-mcard" data-switch-maker="minimalism">
            <strong>Minimalism</strong>
            <small>Editorial widgets &amp; AI Video</small>
          </button>
          <button type="button" class="bq-mcard active" data-switch-maker="baroque">
            <strong>Baroque <span class="badge-new">Active</span></strong>
            <small>50 Studio 3D &amp; 9:19 crop</small>
          </button>
          <button type="button" class="bq-mcard" data-switch-maker="luxury">
            <strong>Luxury</strong>
            <small>31 Bespoke 8-Step sites</small>
          </button>
        </div>
      </div>

      <div class="insp-card">
        <div class="card-kicker">APPEARANCE MODE</div>
        <div class="seg" role="group" aria-label="Editor appearance mode">
          <button type="button" class="seg-btn ${currentAppearance === 'light' ? 'active' : ''}" data-app-mode="light">Light</button>
          <button type="button" class="seg-btn ${currentAppearance === 'dark' ? 'active' : ''}" data-app-mode="dark">Dark</button>
          <button type="button" class="seg-btn ${currentAppearance === 'system' ? 'active' : ''}" data-app-mode="system">System</button>
        </div>
      </div>

      <div class="insp-card">
        <div class="card-kicker" style="display:flex;justify-content:space-between;align-items:center;">
          <span>BAROQUE STUDIO TEMPLATES (${STUDIO_50_THEMES.length})</span>
          <button type="button" class="btn-outline btn-xs" id="bqResetThemeBtn">Reset Defaults</button>
        </div>
        <div class="chip-row" style="margin-bottom:10px;">
          ${[
            ['all', `All (${countOf('all')})`],
            ['hindu', `Hindu (${countOf('hindu')})`],
            ['christian', `Christian (${countOf('christian')})`],
            ['muslim', `Muslim (${countOf('muslim')})`],
            ['any', `Neutral (${countOf('any')})`],
          ].map(([k, lbl]) => `
            <button type="button" class="chip-filter ${faithFilter === k ? 'active' : ''}" data-bq-faith="${k}">${escHtml(lbl)}</button>
          `).join('')}
        </div>
        <div class="theme-picker-grid">
          ${filtered.map((t) => `
            <button type="button" class="theme-pick-card ${t.slug === bq.themeSlug ? 'active' : ''}" data-bq-theme="${escHtml(t.slug)}">
              <div class="tpg-thumb">
                <img src="./${escHtml(t.coverUrl)}" alt="${escHtml(t.name)}" loading="lazy" />
                <span class="tpg-swatches">
                  <i style="background:${escHtml(t.bg)}"></i>
                  <i style="background:${escHtml(t.gold || t.accent)}"></i>
                </span>
              </div>
              <strong>${escHtml(t.name)}</strong>
              <small>${escHtml(t.stageLabel || t.faith)}</small>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-switch-maker]').forEach((b) => {
      b.onclick = () => onSwitchMaker(b.dataset.switchMaker);
    });
    root.querySelectorAll('[data-app-mode]').forEach((b) => {
      b.onclick = () => onSetAppearance(b.dataset.appMode);
    });
    root.querySelectorAll('[data-bq-faith]').forEach((b) => {
      b.onclick = () => onChangeFaithFilter(b.dataset.bqFaith);
    });
    root.querySelectorAll('[data-bq-theme]').forEach((b) => {
      b.onclick = () => onSwitchTheme(b.dataset.bqTheme);
    });
    root.querySelector('#bqResetThemeBtn')?.addEventListener('click', () => onReset());
    return;
  }

  if (rightTab === 'publish') {
    const missing = validateBaroqueState(bq);
    const warnings = [];
    if (bq.eventType === 'wedding') {
      (bq.functions || []).filter((f) => !f.date).forEach((f) => {
        warnings.push(`“${f.name}” has no date and will be skipped.`);
      });
    }
    if (!String(bq.venueName || '').trim() && !String(bq.venueAddress || '').trim()) {
      warnings.push('No venue added, so the location section is hidden.');
    }

    root.innerHTML = `
      <div class="insp-head">
        <h3>Readiness &amp; Export</h3>
        <p>Validate required details, check WhatsApp OG preview, download your ZIP, or publish live.</p>
      </div>

      <div class="insp-card">
        <div class="card-kicker">VALIDATION STATUS</div>
        ${missing.length === 0 ? `
          <div class="status-banner ok" style="margin-top:4px;">
            ${icon('check', 14)} <span>All required fields are complete and ready to publish!</span>
          </div>
        ` : `
          <div class="miss-list">
            ${missing.map((m, idx) => `
              <button type="button" class="miss-item" data-bq-miss="${idx}">
                <span>${escHtml(m.label)}</span>
                <span>Go to field →</span>
              </button>
            `).join('')}
          </div>
        `}
        ${warnings.length ? `
          <div class="warn-callout" style="margin-top:10px;">
            ${warnings.map((w) => `<div>• ${escHtml(w)}</div>`).join('')}
          </div>
        ` : ''}
      </div>

      <div class="insp-card">
        <div class="card-kicker">SHARE &amp; EXPORT</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn-outline" id="bqPubOgBtn">💬 Preview &amp; adjust WhatsApp link photo</button>
          <button type="button" class="btn-primary" id="bqPubDlBtn">Download ZIP &amp; Publish Live</button>
        </div>
      </div>

      <div class="insp-card">
        <div class="card-kicker">HOSTING GUIDE</div>
        <p style="margin:0 0 8px;font-size:12px;color:var(--muted);">Drag and drop the unzipped folder onto Netlify Drop, Vercel, or publish directly inside Invite Studio.</p>
        <img src="./assets/images/vercel-guide.jpg" alt="Guide showing how to publish the invitation ZIP" style="width:100%;border-radius:10px;border:1px solid var(--line);" />
      </div>
    `;

    root.querySelectorAll('[data-bq-miss]').forEach((b) => {
      b.onclick = () => {
        const item = missing[Number(b.dataset.bqMiss)];
        if (item) onJumpToField(item.sec, item.selector);
      };
    });
    root.querySelector('#bqPubOgBtn')?.addEventListener('click', () => onOpenOgModal());
    root.querySelector('#bqPubDlBtn')?.addEventListener('click', () => onOpenDownload());
    return;
  }

  // rightTab === 'widget' -> Render the active Baroque numbered section inspector
  const sections = getBaroqueSections(bq);
  const curIdx = Math.max(0, sections.findIndex((s) => s.key === activeSection));
  const cur = sections[curIdx] || sections[0];
  const prevSec = sections[curIdx - 1];
  const nextSec = sections[curIdx + 1];
  const typeMeta = BAROQUE_EVENT_TYPES[bq.eventType] || BAROQUE_EVENT_TYPES.wedding;
  const emblemLabel = getBaroqueEmblemLabel(bq.themeSlug);

  let bodyHtml = '';

  if (cur.key === 'opening') {
    const logoUrl = await resolveDisplayImg(bq.customLogoSrc, bq.customLogoBlob);
    bodyHtml = `
      <div class="field">
        <label class="lbl" for="bqOpeningTitle">Opening title</label>
        <input id="bqOpeningTitle" class="inp" data-bq-bind="openingTitle" value="${escHtml(bq.openingTitle)}" placeholder="e.g. ${escHtml(typeMeta.openingTitle)}" />
      </div>
      <div class="field">
        <label class="lbl" for="bqOpeningSub">Line under it <span class="opt">optional</span></label>
        <input id="bqOpeningSub" class="inp" data-bq-bind="openingSub" value="${escHtml(bq.openingSub)}" placeholder="e.g. You are invited" />
      </div>
      <div class="field">
        <span class="lbl">Logo</span>
        <div class="seg" role="group" aria-label="Opening logo mode">
          <button type="button" class="seg-btn ${bq.logoMode === 'default' ? 'active' : ''}" data-bq-logo="default">${escHtml(emblemLabel)}</button>
          <button type="button" class="seg-btn ${bq.logoMode === 'custom' ? 'active' : ''}" data-bq-logo="custom">My PNG logo</button>
          <button type="button" class="seg-btn ${bq.logoMode === 'none' ? 'active' : ''}" data-bq-logo="none">No logo</button>
        </div>
        ${bq.logoMode === 'custom' ? `
          <div class="bq-logo-upload-bar">
            <label class="btn-soft btn-sm" style="cursor:pointer;">
              <span>⬆ Upload PNG logo</span>
              <input type="file" accept="image/png,image/svg+xml,image/webp,image/*" id="bqCustomLogoInp" hidden />
            </label>
            ${logoUrl ? `
              <img src="${escHtml(logoUrl)}" class="bq-logo-thumb" alt="Custom logo" />
              <button type="button" class="btn-link danger" id="bqRmLogoBtn">Remove</button>
            ` : '<span style="font-size:12px;color:var(--muted);">Transparent PNG looks best.</span>'}
          </div>
        ` : ''}
      </div>
    `;
  } else if (cur.key === 'couple') {
    if (bq.eventType === 'wedding' || bq.eventType === 'engagement') {
      const groomFirst = bq.displayOrder !== 'bride';
      const firstBind = groomFirst ? 'groomName' : 'brideName';
      const secondBind = groomFirst ? 'brideName' : 'groomName';
      const firstLabel = groomFirst ? 'Groom’s name' : 'Bride’s name';
      const secondLabel = groomFirst ? 'Bride’s name' : 'Groom’s name';
      const firstPh = groomFirst ? 'e.g. Aarav' : 'e.g. Ananya';
      const secondPh = groomFirst ? 'e.g. Ananya' : 'e.g. Aarav';

      const firstParBind = groomFirst ? 'groomParents' : 'brideParents';
      const secondParBind = groomFirst ? 'brideParents' : 'groomParents';
      const firstParLbl = groomFirst ? 'Son of ( parents )' : 'Daughter of ( parents )';
      const secondParLbl = groomFirst ? 'Daughter of ( parents )' : 'Son of ( parents )';

      bodyHtml = `
        <div class="field">
          <span class="lbl">Display order</span>
          <div class="seg">
            <button type="button" class="seg-btn ${groomFirst ? 'active' : ''}" data-bq-order="groom">🤵 Groom’s family first</button>
            <button type="button" class="seg-btn ${!groomFirst ? 'active' : ''}" data-bq-order="bride">👰 Bride’s family first</button>
          </div>
        </div>
        <div class="grid2">
          <div class="field">
            <label class="lbl" for="bqNameA">${escHtml(firstLabel)}</label>
            <input id="bqNameA" class="inp" data-bq-bind="${firstBind}" value="${escHtml(bq[firstBind])}" placeholder="${firstPh}" />
          </div>
          <div class="field">
            <label class="lbl" for="bqNameB">${escHtml(secondLabel)}</label>
            <input id="bqNameB" class="inp" data-bq-bind="${secondBind}" value="${escHtml(bq[secondBind])}" placeholder="${secondPh}" />
          </div>
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="namesStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.namesStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="namesStyle" aria-label="Bold names">B</button>
          <button type="button" class="btn-fmt italic ${bq.namesStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="namesStyle" aria-label="Italic names">I</button>
        </div>
        <div class="grid2">
          <div class="field">
            <label class="lbl" for="bqParA">${escHtml(firstParLbl)}</label>
            <input id="bqParA" class="inp" data-bq-bind="${firstParBind}" value="${escHtml(bq[firstParBind])}" placeholder="Mr. &amp; Mrs. ..." />
          </div>
          <div class="field">
            <label class="lbl" for="bqParB">${escHtml(secondParLbl)}</label>
            <input id="bqParB" class="inp" data-bq-bind="${secondParBind}" value="${escHtml(bq[secondParBind])}" placeholder="Mr. &amp; Mrs. ..." />
          </div>
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="parentsStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.parentsStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="parentsStyle" aria-label="Bold parents">B</button>
          <button type="button" class="btn-fmt italic ${bq.parentsStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="parentsStyle" aria-label="Italic parents">I</button>
        </div>
      `;
    } else if (bq.eventType === 'birthday') {
      bodyHtml = `
        <div class="field">
          <label class="lbl" for="bqChildName">Birthday child’s name</label>
          <input id="bqChildName" class="inp" data-bq-bind="childName" value="${escHtml(bq.childName)}" placeholder="e.g. Kiaan" />
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="namesStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.namesStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="namesStyle">B</button>
          <button type="button" class="btn-fmt italic ${bq.namesStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="namesStyle">I</button>
        </div>
        <div class="field">
          <span class="lbl">Relation</span>
          <div class="seg">
            <button type="button" class="seg-btn ${bq.childRelation === 'Son of' ? 'active' : ''}" data-bq-rel="Son of">Son of</button>
            <button type="button" class="seg-btn ${bq.childRelation === 'Daughter of' ? 'active' : ''}" data-bq-rel="Daughter of">Daughter of</button>
          </div>
        </div>
        <div class="field">
          <label class="lbl" for="bqChildParents">Parents’ names</label>
          <input id="bqChildParents" class="inp" data-bq-bind="childParents" value="${escHtml(bq.childParents)}" placeholder="Mr. Rohit &amp; Mrs. Neha Verma" />
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="parentsStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.parentsStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="parentsStyle">B</button>
          <button type="button" class="btn-fmt italic ${bq.parentsStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="parentsStyle">I</button>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="field">
          <label class="lbl" for="bqFamilyName">Family name</label>
          <input id="bqFamilyName" class="inp" data-bq-bind="familyName" value="${escHtml(bq.familyName)}" placeholder="e.g. The Sharma Family" />
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="namesStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.namesStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="namesStyle">B</button>
          <button type="button" class="btn-fmt italic ${bq.namesStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="namesStyle">I</button>
        </div>
        <div class="field">
          <label class="lbl" for="bqFamilyHosts">Hosts</label>
          <input id="bqFamilyHosts" class="inp" data-bq-bind="familyHosts" value="${escHtml(bq.familyHosts)}" placeholder="Mr. Rajesh &amp; Mrs. Sunita Sharma" />
        </div>
        <div class="bq-typog-bar">
          <button type="button" class="btn-soft btn-sm" data-bq-font="parentsStyle">Aa Change font</button>
          <button type="button" class="btn-fmt bold ${bq.parentsStyle?.bold ? 'active' : ''}" data-bq-fmt="bold" data-bq-target="parentsStyle">B</button>
          <button type="button" class="btn-fmt italic ${bq.parentsStyle?.italic ? 'active' : ''}" data-bq-fmt="italic" data-bq-target="parentsStyle">I</button>
        </div>
      `;
    }

    bodyHtml += `
      <div class="field" style="margin-top:8px;">
        <label class="lbl" for="bqLineAbove">Line above the names <span class="opt">optional</span></label>
        <input id="bqLineAbove" class="inp" data-bq-bind="lineAbove" value="${escHtml(bq.lineAbove)}" />
      </div>
      <div class="field">
        <label class="lbl" for="bqInvLine">Invitation line <span class="opt">optional</span></label>
        <textarea id="bqInvLine" class="txtarea" data-bq-bind="invitationLine">${escHtml(bq.invitationLine)}</textarea>
      </div>
    `;
  } else if (cur.key === 'cover') {
    const coverImg = await resolveDisplayImg(bq.cover?.src, bq.cover?.blob);
    bodyHtml = coverImg ? `
      <div class="bq-cover-wrap">
        <div class="bq-cover-box ${bq.cover?.adjusting ? 'adjusting' : ''}" id="bqCoverCropBox">
          <img src="${escHtml(coverImg)}" alt="Cover photo preview" style="transform:translate(${bq.cover?.x || 0}px, ${bq.cover?.y || 0}px) scale(${bq.cover?.scale || 1});" />
          <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="bq-cover-actions">
          <button type="button" id="bqBtnCoverAdjust" class="btn-soft btn-sm ${bq.cover?.adjusting ? 'btn-adjust-done' : ''}">
            ${bq.cover?.adjusting ? 'Done adjusting' : '✋ Adjust photo'}
          </button>
          <label class="btn-outline btn-sm" style="cursor:pointer;">
            <span>Change photo</span>
            <input type="file" accept="image/*" id="bqCoverUpload" hidden />
          </label>
          <button type="button" id="bqBtnCoverReset" class="btn-link">Reset position</button>
          <button type="button" id="bqBtnCoverRemove" class="btn-link danger">Remove</button>
        </div>
        <p class="bq-cover-hint">${bq.cover?.adjusting ? 'Drag to move, scroll or pinch to zoom inside the 9:19 frame.' : 'Your cover blends subtly into the opening card.'}</p>
      </div>
    ` : `
      <label class="btn-soft" style="cursor:pointer;display:inline-flex;justify-content:center;width:100%;">
        <span>⬆ Upload cover photo</span>
        <input type="file" accept="image/*" id="bqCoverUpload" hidden />
      </label>
    `;
  } else if (cur.key === 'date') {
    bodyHtml = `
      <div class="grid2">
        <div class="field">
          <label class="lbl" for="bqMainDate">Date</label>
          <input id="bqMainDate" type="date" class="inp" data-bq-bind="mainDate" value="${escHtml(bq.mainDate)}" />
        </div>
        <div class="field">
          <label class="lbl" for="bqMainTime">Time <span class="opt">optional</span></label>
          <input id="bqMainTime" type="time" class="inp" data-bq-bind="mainTime" value="${escHtml(bq.mainTime)}" />
        </div>
      </div>
      <div class="field">
        <label class="lbl" for="bqMainTimeLabel">What happens at this time <span class="opt">optional</span></label>
        <input id="bqMainTimeLabel" class="inp" data-bq-bind="mainTimeLabel" value="${escHtml(bq.mainTimeLabel)}" placeholder="${escHtml(typeMeta.timeLabelPh)}" />
      </div>
      <label class="chk-row">
        <input type="checkbox" id="bqChkCal" ${bq.showAddToCalendar ? 'checked' : ''} />
        <span>Show “Add to calendar” button</span>
      </label>
    `;
  } else if (cur.key === 'functions') {
    const fns = bq.functions || [];
    bodyHtml = `
      ${fns.map((fn, idx) => {
        const noDate = !fn.date;
        return `
          <div class="bq-fn-card ${noDate ? 'warn' : ''}" data-bq-fn-idx="${idx}">
            <div class="bq-fn-head">
              <div class="bq-fn-title"><span>${escHtml(fn.emo)}</span><span>${escHtml(fn.name)}</span></div>
              <button type="button" class="bq-fn-del" data-bq-fn-del="${idx}">✕ Remove</button>
            </div>
            <div class="grid2">
              <div class="field">
                <label class="lbl">Date</label>
                <input type="date" class="inp" data-bq-fn-field="date" data-bq-fn-i="${idx}" value="${escHtml(fn.date)}" />
              </div>
              <div class="field">
                <label class="lbl">Time <span class="opt">optional</span></label>
                <input type="time" class="inp" data-bq-fn-field="time" data-bq-fn-i="${idx}" value="${escHtml(fn.time)}" />
              </div>
            </div>
            <div class="field">
              <label class="lbl">Venue <span class="opt">optional</span></label>
              <input type="text" class="inp" data-bq-fn-field="venue" data-bq-fn-i="${idx}" value="${escHtml(fn.venue)}" placeholder="e.g. Garden Lawns" />
            </div>
            <div>
              ${fn.dressCode ? `
                <button type="button" class="bq-dress-chip" data-bq-dress="${idx}">
                  <span class="bq-dress-dot" style="background:${escHtml(fn.dressCode.color)}"></span>
                  <span>Dress code: ${escHtml(fn.dressCode.label || 'Custom')}</span>
                </button>
              ` : `
                <button type="button" class="btn-dashed" data-bq-dress="${idx}">+ Add dress code</button>
              `}
            </div>
            ${noDate ? '<div class="bq-fn-warn-note">Add a date — the final invite only shows functions that have a date.</div>' : ''}
          </div>
        `;
      }).join('')}
      <button type="button" id="bqAddFnBtn" class="btn-add-fn">+ Add function</button>
    `;
  } else if (cur.key === 'venue') {
    bodyHtml = `
      <div class="field">
        <label class="lbl" for="bqVenueName">Venue name</label>
        <input id="bqVenueName" class="inp" data-bq-bind="venueName" value="${escHtml(bq.venueName)}" placeholder="e.g. Taj Lake Palace" />
      </div>
      <div class="field">
        <label class="lbl" for="bqVenueAddress">Full address</label>
        <textarea id="bqVenueAddress" class="txtarea" data-bq-bind="venueAddress" placeholder="Street, area, landmark, city">${escHtml(bq.venueAddress)}</textarea>
      </div>
      <div class="field">
        <label class="lbl" for="bqMapsLink">Google Maps link <span class="opt">optional</span></label>
        <input id="bqMapsLink" class="inp" data-bq-bind="mapsLink" value="${escHtml(bq.mapsLink)}" placeholder="https://maps.app.goo.gl/..." />
        <div style="font-size:11.5px;color:var(--muted);">Leave empty and we make the map link from the address.</div>
      </div>
      <div class="field">
        <label class="lbl" for="bqCityWord">City (big background word) <span class="opt">optional</span></label>
        <input id="bqCityWord" class="inp" data-bq-bind="cityWord" value="${escHtml(bq.cityWord)}" placeholder="e.g. UDAIPUR" />
      </div>
    `;
  } else if (cur.key === 'photos') {
    const imgs = await Promise.all((bq.photos || []).map(async (p) => ({
      ...p,
      dispSrc: await resolveDisplayImg(p.src, p.blob),
    })));
    bodyHtml = `
      <div class="bq-gal-grid">
        ${imgs.map((p, idx) => `
          <div class="bq-gal-item">
            <div class="bq-gal-thumb">
              <img src="${escHtml(p.dispSrc)}" alt="Gallery photo ${idx + 1}" style="transform:translate(${(p.x || 0) * 0.4}px, ${(p.y || 0) * 0.4}px) scale(${p.scale || 1});" />
              <button type="button" class="bq-gal-del" data-bq-ph-del="${idx}" aria-label="Remove photo">×</button>
              <button type="button" class="bq-gal-adj" data-bq-ph-adj="${idx}">✥ Adjust</button>
            </div>
            <input type="text" class="inp" style="min-height:30px;font-size:11.5px;padding:4px 8px;" data-bq-ph-cap="${idx}" value="${escHtml(p.caption)}" placeholder="Caption" />
          </div>
        `).join('')}
        <label class="bq-gal-add">
          <span style="font-size:18px;">⬆</span>
          <span>Add more</span>
          <input type="file" accept="image/*" multiple id="bqPhotosUpload" hidden />
        </label>
      </div>
      <div class="field" style="margin-top:10px;">
        <label class="lbl" for="bqGalHead">Gallery heading <span class="opt">optional</span></label>
        <input id="bqGalHead" class="inp" data-bq-bind="galleryHeading" value="${escHtml(bq.galleryHeading)}" placeholder="e.g. Our Story" />
      </div>
    `;
  } else if (cur.key === 'music') {
    const m = bq.music || {};
    const loopLabel = (m.loopLen || 0) > 0 ? `${m.loopLen}s loop` : 'repeats';
    bodyHtml = `
      <div class="bq-music-card">
        <div class="bq-music-ico">♪</div>
        <div class="bq-music-meta">
          <div class="bq-music-title">♪ · ${escHtml(m.title)} · ${escHtml(m.artist)}</div>
          <div class="bq-music-sub">From ${formatBaroqueTime(m.startSec)}, ${loopLabel}</div>
        </div>
      </div>
      <button type="button" id="bqSelectSongBtn" class="btn-primary" style="width:100%;justify-content:center;">🎵 Select song</button>
    `;
  } else if (cur.key === 'welcome') {
    bodyHtml = `
      <div class="field">
        <label class="lbl" for="bqWelcomeMsg">Welcome message <span class="opt">optional</span></label>
        <textarea id="bqWelcomeMsg" class="txtarea" data-bq-bind="welcomeMsg">${escHtml(bq.welcomeMsg)}</textarea>
      </div>
      <div class="field">
        <label class="lbl" for="bqSignOff">Sign-off <span class="opt">optional</span></label>
        <input id="bqSignOff" class="inp" data-bq-bind="signOff" value="${escHtml(bq.signOff)}" placeholder="e.g. With love, the Sharma family" />
      </div>
      <div class="field">
        <label class="lbl" for="bqExtraLine">Extra line <span class="opt">optional</span></label>
        <input id="bqExtraLine" class="inp" data-bq-bind="extraLine" value="${escHtml(bq.extraLine)}" placeholder="e.g. Please bless us with your presence" />
      </div>
    `;
  } else if (cur.key === 'og') {
    const ogImg = bq.og?.dataUrl
      || await resolveDisplayImg(bq.og?.defaultSrc, '')
      || await resolveDisplayImg(bq.cover?.src, bq.cover?.blob)
      || (bq.photos?.[0] ? await resolveDisplayImg(bq.photos[0].src, bq.photos[0].blob) : '');
    bodyHtml = `
      <button type="button" id="bqOgModalBtn" class="bq-og-summary">
        ${ogImg ? `<img src="${escHtml(ogImg)}" alt="WhatsApp link preview" class="bq-og-thumb" />` : ''}
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--ink);">See it &amp; adjust it</div>
          <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">Check the photo guests see on WhatsApp.</div>
          <div style="font-size:12px;font-weight:700;color:var(--acc);margin-top:4px;">💬 Preview &amp; adjust link photo</div>
        </div>
      </button>
    `;
  }

  root.innerHTML = `
    <div class="insp-head" style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
      <div>
        <div class="card-kicker" style="margin-bottom:4px;">SECTION ${String(cur.num).padStart(2, '0')} OF ${String(sections.length).padStart(2, '0')}</div>
        <h3>${escHtml(cur.title)}</h3>
        <p>${escHtml(cur.sub)}</p>
      </div>
      <div class="bq-nav-pair">
        <button type="button" class="btn-outline btn-xs" id="bqPrevSecBtn" ${prevSec ? '' : 'disabled'}>‹ Prev</button>
        <button type="button" class="btn-outline btn-xs" id="bqNextSecBtn" ${nextSec ? '' : 'disabled'}>Next ›</button>
      </div>
    </div>
    <div class="insp-card">
      ${bodyHtml}
    </div>
  `;

  root.querySelector('#bqPrevSecBtn')?.addEventListener('click', () => prevSec && onSelectSection(prevSec.key, true));
  root.querySelector('#bqNextSecBtn')?.addEventListener('click', () => nextSec && onSelectSection(nextSec.key, true));

  root.querySelectorAll('[data-bq-bind]').forEach((inp) => {
    const k = inp.dataset.bqBind;
    inp.addEventListener('input', () => {
      bq[k] = inp.value;
      onLiveChange(cur.key);
    });
  });

  root.querySelectorAll('[data-bq-logo]').forEach((b) => {
    b.addEventListener('click', () => {
      bq.logoMode = b.dataset.bqLogo;
      onRerender();
      onLiveChange('opening');
    });
  });

  root.querySelector('#bqCustomLogoInp')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !putBlobFn) return;
    const key = `bq-logo-${Date.now()}`;
    await putBlobFn(key, file);
    bq.customLogoBlob = key;
    onRerender();
    onLiveChange('opening');
  });
  root.querySelector('#bqRmLogoBtn')?.addEventListener('click', () => {
    bq.customLogoBlob = null;
    bq.customLogoSrc = '';
    onRerender();
    onLiveChange('opening');
  });

  root.querySelectorAll('[data-bq-order]').forEach((b) => {
    b.addEventListener('click', () => {
      bq.displayOrder = b.dataset.bqOrder;
      onRerender();
      onLiveChange('couple');
    });
  });
  root.querySelectorAll('[data-bq-rel]').forEach((b) => {
    b.addEventListener('click', () => {
      bq.childRelation = b.dataset.bqRel;
      onRerender();
      onLiveChange('couple');
    });
  });
  root.querySelectorAll('[data-bq-font]').forEach((b) => {
    b.addEventListener('click', () => onOpenFontModal(b.dataset.bqFont));
  });
  root.querySelectorAll('[data-bq-fmt]').forEach((b) => {
    b.addEventListener('click', () => {
      const target = b.dataset.bqTarget;
      const fmt = b.dataset.bqFmt;
      bq[target][fmt] = !bq[target][fmt];
      b.classList.toggle('active', bq[target][fmt]);
      onLiveChange('couple');
    });
  });

  // Cover 9:19 pan/zoom
  const btnCoverAdj = root.querySelector('#bqBtnCoverAdjust');
  const coverBox = root.querySelector('#bqCoverCropBox');
  if (btnCoverAdj && coverBox) {
    btnCoverAdj.addEventListener('click', () => {
      bq.cover.adjusting = !bq.cover.adjusting;
      onRerender();
    });
    if (bq.cover.adjusting) {
      let drag = false;
      let sx = 0;
      let sy = 0;
      let ox = bq.cover.x || 0;
      let oy = bq.cover.y || 0;
      const img = coverBox.querySelector('img');
      const syncTransform = () => {
        if (img) img.style.transform = `translate(${bq.cover.x}px, ${bq.cover.y}px) scale(${bq.cover.scale})`;
      };
      coverBox.addEventListener('pointerdown', (e) => {
        drag = true;
        sx = e.clientX;
        sy = e.clientY;
        ox = bq.cover.x || 0;
        oy = bq.cover.y || 0;
        coverBox.setPointerCapture(e.pointerId);
      });
      coverBox.addEventListener('pointermove', (e) => {
        if (!drag) return;
        bq.cover.x = Math.max(-80, Math.min(80, ox + (e.clientX - sx)));
        bq.cover.y = Math.max(-140, Math.min(140, oy + (e.clientY - sy)));
        syncTransform();
        onLiveChange('cover');
      });
      coverBox.addEventListener('pointerup', () => { drag = false; });
      coverBox.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        bq.cover.scale = Math.max(1, Math.min(2.6, +((bq.cover.scale || 1) + delta).toFixed(2)));
        syncTransform();
        onLiveChange('cover');
      }, { passive: false });
    }
  }
  root.querySelector('#bqCoverUpload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !putBlobFn) return;
    const key = `bq-cover-${Date.now()}`;
    await putBlobFn(key, file);
    bq.cover = { src: '', blob: key, x: 0, y: 0, scale: 1, adjusting: false };
    onRerender();
    onLiveChange('cover');
  });
  root.querySelector('#bqBtnCoverReset')?.addEventListener('click', () => {
    bq.cover.x = 0;
    bq.cover.y = 0;
    bq.cover.scale = 1;
    onRerender();
    onLiveChange('cover');
  });
  root.querySelector('#bqBtnCoverRemove')?.addEventListener('click', () => {
    bq.cover = { src: '', blob: null, x: 0, y: 0, scale: 1, adjusting: false };
    onRerender();
    onLiveChange('cover');
  });

  // Main Date Calendar checkbox
  root.querySelector('#bqChkCal')?.addEventListener('change', (e) => {
    bq.showAddToCalendar = e.target.checked;
    onLiveChange('date');
  });

  // Functions
  root.querySelectorAll('[data-bq-fn-field]').forEach((inp) => {
    const i = Number(inp.dataset.bqFnI);
    const f = inp.dataset.bqFnField;
    inp.addEventListener('input', () => {
      const fn = bq.functions[i];
      if (!fn) return;
      const wasEmpty = !fn.date;
      fn[f] = inp.value;
      if (f === 'date' && wasEmpty !== !fn.date) {
        const card = inp.closest('.bq-fn-card');
        card?.classList.toggle('warn', !fn.date);
        const note = card?.querySelector('.bq-fn-warn-note');
        if (!fn.date && card && !note) {
          const div = document.createElement('div');
          div.className = 'bq-fn-warn-note';
          div.textContent = 'Add a date — the final invite only shows functions that have a date.';
          card.appendChild(div);
        } else if (fn.date && note) {
          note.remove();
        }
      }
      onLiveChange('functions');
    });
  });
  root.querySelectorAll('[data-bq-fn-del]').forEach((b) => {
    b.addEventListener('click', () => {
      bq.functions.splice(Number(b.dataset.bqFnDel), 1);
      onRerender();
      onLiveChange('functions');
    });
  });
  root.querySelectorAll('[data-bq-dress]').forEach((b) => {
    b.addEventListener('click', () => onOpenDressModal(Number(b.dataset.bqDress)));
  });
  root.querySelector('#bqAddFnBtn')?.addEventListener('click', () => onOpenAddFnModal());

  // Photos
  root.querySelectorAll('[data-bq-ph-del]').forEach((b) => {
    b.addEventListener('click', () => {
      bq.photos.splice(Number(b.dataset.bqPhDel), 1);
      onRerender();
      onLiveChange('photos');
    });
  });
  root.querySelectorAll('[data-bq-ph-adj]').forEach((b) => {
    b.addEventListener('click', () => onOpenPhotoCropModal(Number(b.dataset.bqPhAdj)));
  });
  root.querySelectorAll('[data-bq-ph-cap]').forEach((inp) => {
    const i = Number(inp.dataset.bqPhCap);
    inp.addEventListener('input', () => {
      if (bq.photos[i]) bq.photos[i].caption = inp.value;
      onLiveChange('photos');
    });
  });
  root.querySelector('#bqPhotosUpload')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !putBlobFn) return;
    for (let idx = 0; idx < files.length; idx += 1) {
      const f = files[idx];
      const key = `bq-ph-${Date.now()}-${idx}`;
      await putBlobFn(key, f);
      bq.photos.push({ id: key, src: '', blob: key, caption: '', x: 0, y: 0, scale: 1 });
    }
    onRerender();
    onLiveChange('photos');
  });

  // Music & OG modals
  root.querySelector('#bqSelectSongBtn')?.addEventListener('click', () => onOpenMusicModal());
  root.querySelector('#bqOgModalBtn')?.addEventListener('click', () => onOpenOgModal());
}
