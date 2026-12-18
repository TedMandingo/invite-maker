import { EVENT_TYPE_META, getFaithDefaults } from './state.js';
import { formatTime } from './audioEngine.js';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeCard(num, key, title, sub, bodyHtml, isCollapsed) {
  return `
    <article class="card ${isCollapsed ? 'collapsed' : ''}" data-sec-key="${key}">
      <button type="button" class="card-head" data-toggle-sec="${key}" aria-expanded="${!isCollapsed}">
        <span class="card-head-left">
          <span class="sec-num">${num}</span>
          <span>
            <div class="sec-title">${esc(title)}</div>
            ${sub ? `<div class="sec-sub">${esc(sub)}</div>` : ''}
          </span>
        </span>
        <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div class="card-body">${bodyHtml}</div>
    </article>
  `;
}

export function renderFormSections(root, state, callbacks) {
  const faithDefs = getFaithDefaults(state.themeSlug, state.eventType);
  const typeMeta = EVENT_TYPE_META[state.eventType] || EVENT_TYPE_META.wedding;
  const isWedding = state.eventType === 'wedding';
  let n = 1;

  const cards = [];

  // 1. Opening & logo
  const s1Body = `
    <div class="field">
      <label class="lbl" for="inpOpeningTitle">Opening title</label>
      <input id="inpOpeningTitle" class="inp" data-bind="openingTitle" data-focus-sec="opening" value="${esc(state.openingTitle)}" placeholder="e.g. ${esc(faithDefs.openingTitle)}" />
    </div>
    <div class="field">
      <label class="lbl" for="inpOpeningSub">Line under it <span class="opt">optional</span></label>
      <input id="inpOpeningSub" class="inp" data-bind="openingSub" data-focus-sec="opening" value="${esc(state.openingSub)}" placeholder="e.g. You are invited" />
    </div>
    <div class="field">
      <span class="lbl">Logo</span>
      <div class="seg" role="group" aria-label="Opening logo mode">
        <button type="button" class="seg-btn ${state.logoMode === 'default' ? 'active' : ''}" data-logo-mode="default">${esc(faithDefs.emblemLabel)}</button>
        <button type="button" class="seg-btn ${state.logoMode === 'custom' ? 'active' : ''}" data-logo-mode="custom">My PNG logo</button>
        <button type="button" class="seg-btn ${state.logoMode === 'none' ? 'active' : ''}" data-logo-mode="none">No logo</button>
      </div>
      ${state.logoMode === 'custom' ? `
        <div class="logo-upload-bar">
          ${state.customLogoSrc ? `<img src="${state.customLogoSrc}" alt="Custom logo" class="logo-thumb" />` : ''}
          <label class="btn-soft" style="cursor:pointer;">
            <span>${state.customLogoSrc ? 'Change PNG logo' : 'Upload PNG logo'}</span>
            <input type="file" accept="image/png,image/*" id="inpCustomLogo" hidden />
          </label>
          ${state.customLogoSrc ? `<button type="button" class="btn-link danger" id="btnRemoveLogo">Remove</button>` : ''}
        </div>
      ` : ''}
    </div>
  `;
  cards.push(makeCard(n++, 'opening', 'Opening & logo', 'The first screen your guests tap to open.', s1Body, !!state.collapsed.opening));

  // 2. Couple / Birthday / Family
  let s2Title = 'Couple & families';
  let s2Sub = 'Long names shrink to stay on one line.';
  let s2Fields = '';

  if (state.eventType === 'wedding' || state.eventType === 'engagement') {
    const groomFirst = state.displayOrder !== 'bride';
    const firstName = groomFirst ? 'groomName' : 'brideName';
    const secondName = groomFirst ? 'brideName' : 'groomName';
    const firstLbl = groomFirst ? 'Groom’s name' : 'Bride’s name';
    const secondLbl = groomFirst ? 'Bride’s name' : 'Groom’s name';
    const firstPh = groomFirst ? 'e.g. Aarav' : 'e.g. Ananya';
    const secondPh = groomFirst ? 'e.g. Ananya' : 'e.g. Aarav';

    const firstPar = groomFirst ? 'groomParents' : 'brideParents';
    const secondPar = groomFirst ? 'brideParents' : 'groomParents';
    const firstParLbl = groomFirst ? 'Son of ( parents )' : 'Daughter of ( parents )';
    const secondParLbl = groomFirst ? 'Daughter of ( parents )' : 'Son of ( parents )';

    s2Fields = `
      <div class="field">
        <span class="lbl">Display order</span>
        <div class="seg full">
          <button type="button" class="seg-btn ${groomFirst ? 'active' : ''}" data-order="groom">🤵 Groom’s family first</button>
          <button type="button" class="seg-btn ${!groomFirst ? 'active' : ''}" data-order="bride">👰 Bride’s family first</button>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="inpNameA">${firstLbl}</label>
          <input id="inpNameA" class="inp" data-bind="${firstName}" data-focus-sec="couple" value="${esc(state[firstName])}" placeholder="${firstPh}" />
        </div>
        <div class="field">
          <label class="lbl" for="inpNameB">${secondLbl}</label>
          <input id="inpNameB" class="inp" data-bind="${secondName}" data-focus-sec="couple" value="${esc(state[secondName])}" placeholder="${secondPh}" />
        </div>
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="namesStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.namesStyle.bold ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="bold" aria-label="Bold names">B</button>
        <button type="button" class="btn-fmt italic ${state.namesStyle.italic ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="italic" aria-label="Italic names">I</button>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="inpParA">${firstParLbl}</label>
          <input id="inpParA" class="inp" data-bind="${firstPar}" data-focus-sec="couple" value="${esc(state[firstPar])}" placeholder="Mr. &amp; Mrs. ..." />
        </div>
        <div class="field">
          <label class="lbl" for="inpParB">${secondParLbl}</label>
          <input id="inpParB" class="inp" data-bind="${secondPar}" data-focus-sec="couple" value="${esc(state[secondPar])}" placeholder="Mr. &amp; Mrs. ..." />
        </div>
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="parentsStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.parentsStyle.bold ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="bold" aria-label="Bold parents">B</button>
        <button type="button" class="btn-fmt italic ${state.parentsStyle.italic ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="italic" aria-label="Italic parents">I</button>
      </div>
    `;
  } else if (state.eventType === 'birthday') {
    s2Title = 'Birthday child & parents';
    s2Sub = 'Long names shrink to stay on one line.';
    s2Fields = `
      <div class="field">
        <label class="lbl" for="inpChildName">Birthday child’s name</label>
        <input id="inpChildName" class="inp" data-bind="childName" data-focus-sec="couple" value="${esc(state.childName)}" placeholder="e.g. Kiaan" />
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="namesStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.namesStyle.bold ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="bold">B</button>
        <button type="button" class="btn-fmt italic ${state.namesStyle.italic ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="italic">I</button>
      </div>
      <div class="field">
        <span class="lbl">Relation</span>
        <div class="seg">
          <button type="button" class="seg-btn ${state.childRelation === 'Son of' ? 'active' : ''}" data-child-rel="Son of">Son of</button>
          <button type="button" class="seg-btn ${state.childRelation === 'Daughter of' ? 'active' : ''}" data-child-rel="Daughter of">Daughter of</button>
        </div>
      </div>
      <div class="field">
        <label class="lbl" for="inpChildParents">Parents’ names</label>
        <input id="inpChildParents" class="inp" data-bind="childParents" data-focus-sec="couple" value="${esc(state.childParents)}" placeholder="Mr. Rohit &amp; Mrs. Neha Verma" />
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="parentsStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.parentsStyle.bold ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="bold">B</button>
        <button type="button" class="btn-fmt italic ${state.parentsStyle.italic ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="italic">I</button>
      </div>
    `;
  } else {
    s2Title = 'Family';
    s2Sub = 'Hosts welcoming guests to the new home.';
    s2Fields = `
      <div class="field">
        <label class="lbl" for="inpFamilyName">Family name</label>
        <input id="inpFamilyName" class="inp" data-bind="familyName" data-focus-sec="couple" value="${esc(state.familyName)}" placeholder="e.g. The Sharma Family" />
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="namesStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.namesStyle.bold ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="bold">B</button>
        <button type="button" class="btn-fmt italic ${state.namesStyle.italic ? 'active' : ''}" data-fmt-target="namesStyle" data-fmt="italic">I</button>
      </div>
      <div class="field">
        <label class="lbl" for="inpFamilyHosts">Hosts</label>
        <input id="inpFamilyHosts" class="inp" data-bind="familyHosts" data-focus-sec="couple" value="${esc(state.familyHosts)}" placeholder="Mr. Rajesh &amp; Mrs. Sunita Sharma" />
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-open-font="parentsStyle"><span class="aa">Aa</span> Change font</button>
        <button type="button" class="btn-fmt bold ${state.parentsStyle.bold ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="bold">B</button>
        <button type="button" class="btn-fmt italic ${state.parentsStyle.italic ? 'active' : ''}" data-fmt-target="parentsStyle" data-fmt="italic">I</button>
      </div>
    `;
  }

  const s2Body = `
    ${s2Fields}
    <div class="field">
      <label class="lbl" for="inpLineAbove">Line above the names <span class="opt">optional</span></label>
      <input id="inpLineAbove" class="inp" data-bind="lineAbove" data-focus-sec="couple" value="${esc(state.lineAbove)}" />
    </div>
    <div class="field">
      <label class="lbl" for="inpInvLine">Invitation line <span class="opt">optional</span></label>
      <textarea id="inpInvLine" class="txtarea" data-bind="invitationLine" data-focus-sec="couple">${esc(state.invitationLine)}</textarea>
    </div>
  `;
  cards.push(makeCard(n++, 'couple', s2Title, s2Sub, s2Body, !!state.collapsed.couple));

  // 3. Photo behind the names
  const cov = state.cover;
  const covTransform = `translate(${cov.x}px, ${cov.y}px) scale(${cov.scale})`;
  const s3Body = `
    <div class="cover-wrap">
      ${cov.src ? `
        <div class="cover-box ${cov.adjusting ? 'adjusting' : ''}" id="coverCropBox">
          <img src="${cov.src}" alt="Cover photo preview" style="transform: ${covTransform}" />
          <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
        </div>
      ` : `<div class="cover-box" style="display:flex;align-items:center;justify-content:center;color:#6e6e73;font-size:12px;text-align:center;padding:8px;">No cover photo</div>`}
      <div class="cover-actions">
        ${cov.src ? `
          <button type="button" id="btnCoverAdjust" class="btn-soft ${cov.adjusting ? 'btn-adjust-done' : ''}">
            ${cov.adjusting ? 'Done adjusting' : '✋ Adjust photo'}
          </button>
        ` : ''}
        <label class="btn-soft" style="cursor:pointer;">
          <span>${cov.src ? 'Change photo' : 'Upload photo'}</span>
          <input type="file" accept="image/*" id="inpCoverUpload" hidden />
        </label>
        ${cov.src ? `
          <div style="display:flex;gap:14px;">
            <button type="button" id="btnCoverReset" class="btn-link">Reset position</button>
            <button type="button" id="btnCoverRemove" class="btn-link danger">Remove</button>
          </div>
          <p class="cover-hint">${cov.adjusting ? 'Drag to move, scroll or pinch to zoom inside the 9:19 frame.' : 'Click Adjust photo to pan or zoom how it appears behind the names.'}</p>
        ` : ''}
      </div>
    </div>
  `;
  cards.push(makeCard(n++, 'cover', 'Photo behind the names', 'Vertical 9:19 frame — blends softly behind the opening names.', s3Body, !!state.collapsed.cover));

  // 4. Main date
  const s4Body = `
    <div class="field-row">
      <div class="field">
        <label class="lbl" for="inpMainDate">Date</label>
        <input id="inpMainDate" type="date" class="inp" data-bind="mainDate" data-focus-sec="date" value="${esc(state.mainDate)}" />
      </div>
      <div class="field">
        <label class="lbl" for="inpMainTime">Time <span class="opt">optional</span></label>
        <input id="inpMainTime" type="time" class="inp" data-bind="mainTime" data-focus-sec="date" value="${esc(state.mainTime)}" />
      </div>
    </div>
    <div class="field">
      <label class="lbl" for="inpMainTimeLabel">What happens at this time <span class="opt">optional</span></label>
      <input id="inpMainTimeLabel" class="inp" data-bind="mainTimeLabel" data-focus-sec="date" value="${esc(state.mainTimeLabel)}" placeholder="${esc(typeMeta.datePlaceholder)}" />
    </div>
    <label class="chk-row">
      <input type="checkbox" id="chkAddToCal" ${state.showAddToCalendar ? 'checked' : ''} />
      <span>Show “Add to calendar” button</span>
    </label>
  `;
  cards.push(makeCard(n++, 'date', 'Main date', 'Revealed by the design’s reveal effect. The countdown uses it too.', s4Body, !!state.collapsed.date));

  // 5. Functions (Wedding only)
  if (isWedding) {
    const fnListHtml = state.functions.map((fn, idx) => {
      const noDate = !fn.date;
      return `
        <div class="evbox ${noDate ? 'warn' : ''}" data-fn-idx="${idx}">
          <div class="ev-head">
            <div class="ev-title"><span>${esc(fn.emo)}</span><span>${esc(fn.name)}</span></div>
            <button type="button" class="ev-remove" data-fn-del="${idx}">✕ Remove</button>
          </div>
          <div class="field-row">
            <div class="field">
              <label class="lbl">Date</label>
              <input type="date" class="inp" data-fn-field="date" data-fn-idx="${idx}" data-focus-sec="functions" value="${esc(fn.date)}" />
            </div>
            <div class="field">
              <label class="lbl">Time <span class="opt">optional</span></label>
              <input type="time" class="inp" data-fn-field="time" data-fn-idx="${idx}" data-focus-sec="functions" value="${esc(fn.time)}" />
            </div>
          </div>
          <div class="field">
            <label class="lbl">Venue <span class="opt">optional</span></label>
            <input type="text" class="inp" data-fn-field="venue" data-fn-idx="${idx}" data-focus-sec="functions" value="${esc(fn.venue)}" placeholder="e.g. Garden Lawns" />
          </div>
          <div>
            ${fn.dressCode ? `
              <button type="button" class="dress-chip" data-fn-dress="${idx}">
                <span class="dress-dot" style="background:${esc(fn.dressCode.color)}"></span>
                <span>Dress code: ${esc(fn.dressCode.label || 'Custom')}</span>
              </button>
            ` : `
              <button type="button" class="btn-dashed" data-fn-dress="${idx}">+ Add dress code</button>
            `}
          </div>
          ${noDate ? `<div class="ev-warn-note">Add a date — the final invite only shows functions that have a date.</div>` : ''}
        </div>
      `;
    }).join('');

    const s5Body = `
      ${fnListHtml}
      <button type="button" id="btnAddFunction" class="btn-add-fn">+ Add function</button>
    `;
    cards.push(makeCard(n++, 'functions', 'Functions', 'Swipeable cards for Haldi, Mehendi, Sangeet & more.', s5Body, !!state.collapsed.functions));
  }

  // 6 (or 5). Venue & location
  const s6Body = `
    <div class="field">
      <label class="lbl" for="inpVenueName">Venue name</label>
      <input id="inpVenueName" class="inp" data-bind="venueName" data-focus-sec="venue" value="${esc(state.venueName)}" placeholder="e.g. Taj Lake Palace" />
    </div>
    <div class="field">
      <label class="lbl" for="inpVenueAddress">Full address</label>
      <textarea id="inpVenueAddress" class="txtarea" data-bind="venueAddress" data-focus-sec="venue" placeholder="Street, area, landmark, city">${esc(state.venueAddress)}</textarea>
    </div>
    <div class="field">
      <label class="lbl" for="inpMapsLink">Google Maps link <span class="opt">optional</span></label>
      <input id="inpMapsLink" class="inp" data-bind="mapsLink" data-focus-sec="venue" value="${esc(state.mapsLink)}" placeholder="https://maps.app.goo.gl/..." />
      <div style="font-size:12px;color:var(--muted);">Leave empty and we make the map link from the address.</div>
    </div>
    <div class="field">
      <label class="lbl" for="inpCityWord">City (big background word) <span class="opt">optional</span></label>
      <input id="inpCityWord" class="inp" data-bind="cityWord" data-focus-sec="venue" value="${esc(state.cityWord)}" placeholder="e.g. UDAIPUR" />
    </div>
  `;
  cards.push(makeCard(n++, 'venue', 'Venue & location', 'Shows an address card and a direct Google Maps button.', s6Body, !!state.collapsed.venue));

  // 7 (or 6). Photos
  const photosHtml = state.photos.map((p, idx) => `
    <div class="gal-item">
      <div class="gal-thumb">
        <img src="${p.src}" alt="Gallery photo ${idx + 1}" style="transform: translate(${p.x * 0.4}px, ${p.y * 0.4}px) scale(${p.scale})" />
        <button type="button" class="gal-del" data-photo-del="${idx}" aria-label="Remove photo">×</button>
        <button type="button" class="gal-adj" data-photo-adj="${idx}">✥ Adjust</button>
      </div>
      <input type="text" class="gal-cap" data-photo-cap="${idx}" data-focus-sec="photos" value="${esc(p.caption)}" placeholder="Caption" />
    </div>
  `).join('');

  const s7Body = `
    <div class="gal-grid">
      ${photosHtml}
      <label class="gal-add">
        <span style="font-size:18px;">⬆</span>
        <span>Add more</span>
        <input type="file" accept="image/*" multiple id="inpPhotosUpload" hidden />
      </label>
    </div>
    <div class="field">
      <label class="lbl" for="inpGalHead">Gallery heading <span class="opt">optional</span></label>
      <input id="inpGalHead" class="inp" data-bind="galleryHeading" data-focus-sec="photos" value="${esc(state.galleryHeading)}" placeholder="e.g. Our Story" />
    </div>
  `;
  cards.push(makeCard(n++, 'photos', 'Photos', 'Shown in a 3:4 swipeable gallery.', s7Body, !!state.collapsed.photos));

  // 8 (or 7). Music
  const m = state.music;
  const loopLabel = m.loopLen > 0 ? `${m.loopLen}s loop` : 'repeats';
  const s8Body = `
    <div class="music-card">
      <div class="music-icon">♪</div>
      <div class="music-meta">
        <div class="music-title">♪ · ${esc(m.title)} · ${esc(m.artist)}</div>
        <div class="music-sub">From ${formatTime(m.startSec)}, ${loopLabel}</div>
      </div>
    </div>
    <button type="button" id="btnSelectSong" class="btn-maroon-wide">🎵 Select song</button>
  `;
  cards.push(makeCard(n++, 'music', 'Music', 'Plays when guests open the invitation.', s8Body, !!state.collapsed.music));

  // 9 (or 8). Welcome message
  const s9Body = `
    <div class="field">
      <label class="lbl" for="inpWelcome">Welcome message <span class="opt">optional</span></label>
      <textarea id="inpWelcome" class="txtarea" data-bind="welcomeMsg" data-focus-sec="welcome">${esc(state.welcomeMsg)}</textarea>
    </div>
    <div class="field">
      <label class="lbl" for="inpSignOff">Sign-off <span class="opt">optional</span></label>
      <input id="inpSignOff" class="inp" data-bind="signOff" data-focus-sec="welcome" value="${esc(state.signOff)}" placeholder="e.g. With love, the Sharma family" />
    </div>
    <div class="field">
      <label class="lbl" for="inpExtraLine">Extra line <span class="opt">optional</span></label>
      <input id="inpExtraLine" class="inp" data-bind="extraLine" data-focus-sec="welcome" value="${esc(state.extraLine)}" placeholder="e.g. Please bless us with your presence" />
    </div>
  `;
  cards.push(makeCard(n++, 'welcome', 'Welcome message', 'Shown at the end of the invite.', s9Body, !!state.collapsed.welcome));

  // 10 (or 9). WhatsApp link preview
  const ogSrcImg = state.og.dataUrl || state.og.defaultSrc || state.cover.src || (state.photos[0] && state.photos[0].src) || '';
  const s10Body = `
    <button type="button" id="btnOgModal" class="og-summary-row">
      ${ogSrcImg ? `<img src="${ogSrcImg}" alt="WhatsApp link preview" class="og-thumb-mini" />` : ''}
      <div>
        <div style="font-size:13.5px;font-weight:650;color:var(--ink);">See it &amp; adjust it</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px;">Check the photo guests see on WhatsApp.</div>
        <div style="font-size:12.5px;font-weight:600;color:var(--acc);margin-top:4px;">💬 Preview &amp; adjust link photo</div>
      </div>
    </button>
  `;
  cards.push(makeCard(n++, 'og', 'WhatsApp link preview', 'How your link looks when you send it.', s10Body, !!state.collapsed.og));

  root.innerHTML = cards.join('');

  // Bind section toggles
  root.querySelectorAll('[data-toggle-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-toggle-sec');
      state.collapsed[key] = !state.collapsed[key];
      btn.closest('.card').classList.toggle('collapsed', state.collapsed[key]);
      btn.setAttribute('aria-expanded', String(!state.collapsed[key]));
    });
  });

  // Bind text/date/time inputs
  root.querySelectorAll('[data-bind]').forEach((el) => {
    const field = el.getAttribute('data-bind');
    const sec = el.getAttribute('data-focus-sec');
    el.addEventListener('focus', () => callbacks.onFocusSection(sec));
    el.addEventListener('input', () => {
      state[field] = el.value;
      callbacks.onLiveChange(sec);
    });
  });

  // Logo mode
  root.querySelectorAll('[data-logo-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.logoMode = btn.getAttribute('data-logo-mode');
      callbacks.onRerenderForm();
      callbacks.onLiveChange('opening');
    });
  });

  const inpCustomLogo = root.querySelector('#inpCustomLogo');
  if (inpCustomLogo) {
    inpCustomLogo.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.customLogoSrc = reader.result;
        callbacks.onRerenderForm();
        callbacks.onLiveChange('opening');
      };
      reader.readAsDataURL(file);
    });
  }
  const btnRemoveLogo = root.querySelector('#btnRemoveLogo');
  if (btnRemoveLogo) {
    btnRemoveLogo.addEventListener('click', () => {
      state.customLogoSrc = '';
      callbacks.onRerenderForm();
      callbacks.onLiveChange('opening');
    });
  }

  // Display order & child relation
  root.querySelectorAll('[data-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.displayOrder = btn.getAttribute('data-order');
      callbacks.onRerenderForm();
      callbacks.onLiveChange('couple');
    });
  });
  root.querySelectorAll('[data-child-rel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.childRelation = btn.getAttribute('data-child-rel');
      callbacks.onRerenderForm();
      callbacks.onLiveChange('couple');
    });
  });

  // Font modal triggers & B/I toggles
  root.querySelectorAll('[data-open-font]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onOpenFontModal(btn.getAttribute('data-open-font')));
  });
  root.querySelectorAll('[data-fmt-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-fmt-target');
      const fmt = btn.getAttribute('data-fmt');
      state[target][fmt] = !state[target][fmt];
      btn.classList.toggle('active', state[target][fmt]);
      callbacks.onLiveChange('couple');
    });
  });

  // Cover inline pan/zoom & upload
  const btnCoverAdjust = root.querySelector('#btnCoverAdjust');
  const coverBox = root.querySelector('#coverCropBox');
  if (btnCoverAdjust && coverBox) {
    btnCoverAdjust.addEventListener('click', () => {
      state.cover.adjusting = !state.cover.adjusting;
      callbacks.onRerenderForm();
    });

    if (state.cover.adjusting) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origX = state.cover.x;
      let origY = state.cover.y;
      const img = coverBox.querySelector('img');

      const applyTransform = () => {
        if (img) img.style.transform = `translate(${state.cover.x}px, ${state.cover.y}px) scale(${state.cover.scale})`;
      };

      coverBox.addEventListener('pointerdown', (e) => {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origX = state.cover.x;
        origY = state.cover.y;
        coverBox.setPointerCapture(e.pointerId);
      });
      coverBox.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        state.cover.x = Math.max(-80, Math.min(80, origX + (e.clientX - startX)));
        state.cover.y = Math.max(-140, Math.min(140, origY + (e.clientY - startY)));
        applyTransform();
        callbacks.onLiveChange('cover');
      });
      coverBox.addEventListener('pointerup', () => { dragging = false; });
      coverBox.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        state.cover.scale = Math.max(1, Math.min(2.6, +(state.cover.scale + delta).toFixed(2)));
        applyTransform();
        callbacks.onLiveChange('cover');
      }, { passive: false });
    }
  }

  const inpCoverUpload = root.querySelector('#inpCoverUpload');
  if (inpCoverUpload) {
    inpCoverUpload.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.cover = { src: reader.result, x: 0, y: 0, scale: 1, adjusting: false };
        callbacks.onRerenderForm();
        callbacks.onLiveChange('cover');
      };
      reader.readAsDataURL(file);
    });
  }

  const btnCoverReset = root.querySelector('#btnCoverReset');
  if (btnCoverReset) {
    btnCoverReset.addEventListener('click', () => {
      state.cover.x = 0;
      state.cover.y = 0;
      state.cover.scale = 1;
      callbacks.onRerenderForm();
      callbacks.onLiveChange('cover');
    });
  }

  const btnCoverRemove = root.querySelector('#btnCoverRemove');
  if (btnCoverRemove) {
    btnCoverRemove.addEventListener('click', () => {
      state.cover = { src: '', x: 0, y: 0, scale: 1, adjusting: false };
      callbacks.onRerenderForm();
      callbacks.onLiveChange('cover');
    });
  }

  // Add to calendar checkbox
  const chkCal = root.querySelector('#chkAddToCal');
  if (chkCal) {
    chkCal.addEventListener('change', () => {
      state.showAddToCalendar = chkCal.checked;
      callbacks.onLiveChange('date');
    });
  }

  // Functions
  root.querySelectorAll('[data-fn-field]').forEach((el) => {
    const idx = Number(el.getAttribute('data-fn-idx'));
    const field = el.getAttribute('data-fn-field');
    el.addEventListener('focus', () => callbacks.onFocusSection('functions'));
    el.addEventListener('input', () => {
      const wasEmpty = !state.functions[idx].date;
      state.functions[idx][field] = el.value;
      if (field === 'date') {
        const isEmptyNow = !el.value;
        if (wasEmpty !== isEmptyNow) {
          const box = el.closest('.evbox');
          box.classList.toggle('warn', isEmptyNow);
          const note = box.querySelector('.ev-warn-note');
          if (isEmptyNow && !note) {
            const div = document.createElement('div');
            div.className = 'ev-warn-note';
            div.textContent = 'Add a date — the final invite only shows functions that have a date.';
            box.appendChild(div);
          } else if (!isEmptyNow && note) {
            note.remove();
          }
        }
      }
      callbacks.onLiveChange('functions');
    });
  });

  root.querySelectorAll('[data-fn-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-fn-del'));
      state.functions.splice(idx, 1);
      callbacks.onRerenderForm();
      callbacks.onLiveChange('functions');
    });
  });

  root.querySelectorAll('[data-fn-dress]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onOpenDressModal(Number(btn.getAttribute('data-fn-dress')));
    });
  });

  const btnAddFn = root.querySelector('#btnAddFunction');
  if (btnAddFn) {
    btnAddFn.addEventListener('click', () => callbacks.onOpenAddFunctionModal());
  }

  // Photos
  root.querySelectorAll('[data-photo-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-photo-del'));
      state.photos.splice(idx, 1);
      callbacks.onRerenderForm();
      callbacks.onLiveChange('photos');
    });
  });

  root.querySelectorAll('[data-photo-adj]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onOpenPhotoCropModal(Number(btn.getAttribute('data-photo-adj'))));
  });

  root.querySelectorAll('[data-photo-cap]').forEach((inp) => {
    const idx = Number(inp.getAttribute('data-photo-cap'));
    inp.addEventListener('focus', () => callbacks.onFocusSection('photos'));
    inp.addEventListener('input', () => {
      state.photos[idx].caption = inp.value;
      callbacks.onLiveChange('photos');
    });
  });

  const inpPhotosUpload = root.querySelector('#inpPhotosUpload');
  if (inpPhotosUpload) {
    inpPhotosUpload.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      let loaded = 0;
      files.forEach((f) => {
        const reader = new FileReader();
        reader.onload = () => {
          state.photos.push({
            id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            src: reader.result,
            caption: '',
            x: 0,
            y: 0,
            scale: 1,
          });
          loaded += 1;
          if (loaded === files.length) {
            callbacks.onRerenderForm();
            callbacks.onLiveChange('photos');
          }
        };
        reader.readAsDataURL(f);
      });
    });
  }

  // Music & OG modals
  const btnSelectSong = root.querySelector('#btnSelectSong');
  if (btnSelectSong) btnSelectSong.addEventListener('click', () => callbacks.onOpenMusicModal());

  const btnOgModal = root.querySelector('#btnOgModal');
  if (btnOgModal) btnOgModal.addEventListener('click', () => callbacks.onOpenOgModal());
}
