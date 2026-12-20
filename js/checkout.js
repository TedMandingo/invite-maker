import { getTheme, MUSIC_TRACKS } from './themes.js';
import { EVENT_TYPE_META } from './state.js';
import { openModal, closeModal, openTermsModal, openRefundModal } from './modals.js';
import { buildInvitationHtmlAsync } from './inviteRenderer.js';
import { buildZipBlob, dataUrlToBytes } from './zipBuilder.js';

const COUNTRIES = [
  { flag: '🇮🇳', name: 'India', code: '+91', min: 10, max: 10, fx: null },
  { flag: '🇺🇸', name: 'United States', code: '+1', min: 10, max: 10, fx: '~$3.60 USD' },
  { flag: '🇬🇧', name: 'United Kingdom', code: '+44', min: 10, max: 10, fx: '~£2.85 GBP' },
  { flag: '🇦🇪', name: 'United Arab Emirates', code: '+971', min: 9, max: 9, fx: '~13.20 AED' },
  { flag: '🇨🇦', name: 'Canada', code: '+1', min: 10, max: 10, fx: '~$4.95 CAD' },
  { flag: '🇦🇺', name: 'Australia', code: '+61', min: 9, max: 9, fx: '~$5.50 AUD' },
  { flag: '🇸🇬', name: 'Singapore', code: '+65', min: 8, max: 8, fx: '~$4.85 SGD' },
  { flag: '🇩🇪', name: 'Germany', code: '+49', min: 10, max: 11, fx: '~€3.30 EUR' },
  { flag: '🇫🇷', name: 'France', code: '+33', min: 9, max: 9, fx: '~€3.30 EUR' },
  { flag: '🇸🇦', name: 'Saudi Arabia', code: '+966', min: 9, max: 9, fx: '~13.50 SAR' },
  { flag: '🇶🇦', name: 'Qatar', code: '+974', min: 8, max: 8, fx: '~13.10 QAR' },
  { flag: '🇳🇵', name: 'Nepal', code: '+977', min: 10, max: 10, fx: '~478 NPR' },
  { flag: '🇲🇾', name: 'Malaysia', code: '+60', min: 9, max: 10, fx: '~16.00 MYR' },
  { flag: '🇳🇿', name: 'New Zealand', code: '+64', min: 8, max: 10, fx: '~$6.00 NZD' },
  { flag: '🇿🇦', name: 'South Africa', code: '+27', min: 9, max: 9, fx: '~64 ZAR' },
];

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function validateState(state) {
  const missing = [];
  if (state.mode === 'luxury') {
    if (state.category === 'card') {
      if (state.templateId === 'noel') {
        if (!state.noelCard?.title?.trim()) missing.push({ label: 'Globe greeting title', sec: 'noelCard', selector: '#noelTitle' });
        if (!state.noelCard?.to?.trim()) missing.push({ label: 'Recipient', sec: 'noelBody', selector: '#luxCardTo' });
      } else if (state.templateId === 'through-the-frost') {
        if (!state.frostPoem?.greeting?.trim()) missing.push({ label: 'Salutation', sec: 'frostGlass', selector: '#frostGreet' });
      } else {
        if (!state.cardExtras?.headline?.trim()) missing.push({ label: 'Card headline', sec: 'albumCover', selector: '#luxCardHead' });
        if (!state.cardExtras?.recipient?.trim()) missing.push({ label: 'Recipient', sec: 'carouselLetter', selector: '#luxCardTo' });
      }
    } else if (state.category === 'birthday') {
      if (!state.hero?.primaryName?.trim()) missing.push({ label: 'Honoree name', sec: 'names', selector: '#luxP1' });
      if (!state.scheduleDate?.mainDate) missing.push({ label: 'Event date', sec: 'date', selector: '#luxDate' });
    } else {
      if (!state.hero?.primaryName?.trim()) missing.push({ label: 'Partner 1 / Groom', sec: 'names', selector: '#luxP1' });
      if (!state.hero?.secondaryName?.trim()) missing.push({ label: 'Partner 2 / Bride', sec: 'names', selector: '#luxP2' });
      if (!state.scheduleDate?.mainDate) missing.push({ label: 'Event date', sec: 'date', selector: '#luxDate' });
    }
    return missing;
  }

  if (state.eventType === 'wedding' || state.eventType === 'engagement') {
    const groomFirst = state.displayOrder !== 'bride';
    if (!state.groomName.trim()) {
      missing.push({ label: 'Groom’s name', sec: 'couple', selector: groomFirst ? '#inpNameA' : '#inpNameB' });
    }
    if (!state.brideName.trim()) {
      missing.push({ label: 'Bride’s name', sec: 'couple', selector: groomFirst ? '#inpNameB' : '#inpNameA' });
    }
    if (!state.groomParents.trim()) {
      missing.push({ label: 'Groom’s parents (Son of)', sec: 'couple', selector: groomFirst ? '#inpParA' : '#inpParB' });
    }
    if (!state.brideParents.trim()) {
      missing.push({ label: 'Bride’s parents (Daughter of)', sec: 'couple', selector: groomFirst ? '#inpParB' : '#inpParA' });
    }
  } else if (state.eventType === 'birthday') {
    if (!state.childName.trim()) missing.push({ label: 'Birthday child’s name', sec: 'couple', selector: '#inpChildName' });
    if (!state.childParents.trim()) missing.push({ label: 'Parents’ names', sec: 'couple', selector: '#inpChildParents' });
  } else {
    if (!state.familyName.trim()) missing.push({ label: 'Family name', sec: 'couple', selector: '#inpFamilyName' });
    if (!state.familyHosts.trim()) missing.push({ label: 'Hosts', sec: 'couple', selector: '#inpFamilyHosts' });
  }

  if (!state.mainDate) {
    missing.push({ label: 'Main date', sec: 'date', selector: '#inpMainDate' });
  }
  return missing;
}

function launchConfetti() {
  const layer = document.getElementById('confettiLayer');
  if (!layer) return;
  const colors = ['#8a1f3d', '#d4af37', '#16a34a', '#e86a9a', '#2563eb'];
  for (let i = 0; i < 42; i++) {
    const dot = document.createElement('span');
    dot.className = 'cfx';
    dot.style.left = `${20 + Math.random() * 60}%`;
    dot.style.top = '35%';
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty('--dx', `${(Math.random() - 0.5) * 320}px`);
    dot.style.setProperty('--dy', `${120 + Math.random() * 340}px`);
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 1400);
  }
}

export function triggerDownloadFlow(state, onJumpToField) {
  const missing = validateState(state);
  if (missing.length) {
    openModal({
      title: 'A few things are missing',
      sub: 'Fill these in so your invitation looks complete.',
      bodyHtml: `
        <div class="miss-list">
          ${missing.map((m, i) => `
            <button type="button" class="miss-item" data-miss-idx="${i}">
              <span>${esc(m.label)}</span>
              <span>Go to field →</span>
            </button>
          `).join('')}
        </div>
      `,
      footHtml: `<button type="button" class="btn-outline" id="missOk">Got it</button>`,
    });

    const body = document.getElementById('modalBody');
    body.querySelectorAll('[data-miss-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = missing[Number(btn.getAttribute('data-miss-idx'))];
        closeModal();
        onJumpToField(item.sec, item.selector);
      });
    });
    document.getElementById('missOk').addEventListener('click', closeModal);
    return;
  }

  openSummaryModal(state);
}

function openSummaryModal(state) {
  const theme = getTheme(state.themeSlug);
  let rows = [];
  const warnings = [];

  if (state.mode === 'luxury') {
    const catLabel = state.category === 'card' ? 'Luxury Greeting Card' : (state.category === 'birthday' ? 'Luxury Birthday' : 'Luxury Wedding');
    rows = [
      ['Luxury Design', theme.name],
      ['Category', catLabel],
    ];
    if (state.category === 'card') {
      rows.push(['Headline', state.cardExtras?.headline || '']);
      rows.push(['To / From', `${state.cardExtras?.recipient || ''} / ${state.cardExtras?.sender || ''}`]);
    } else {
      const names = state.category === 'birthday'
        ? state.hero.primaryName
        : `${state.hero.primaryName} & ${state.hero.secondaryName}`;
      rows.push(['Names', names]);
      if (state.scheduleDate?.mainDate) {
        rows.push(['Date', state.scheduleDate.mainDate]);
      }
      if (state.venue?.name || state.venue?.address) {
        rows.push(['Venue', [state.venue.name, state.venue.address].filter(Boolean).join(', ')]);
      }
      rows.push(['Programme', `${state.programme?.length || 0} milestones`]);
      rows.push(['RSVP', state.rsvp?.enabled ? 'Enabled' : 'Hidden']);
    }
    rows.push(['Audio', state.music?.useOriginal ? 'Design Original Score' : (state.music?.title || 'Custom')]);
  } else {
    const typeMeta = EVENT_TYPE_META[state.eventType] || EVENT_TYPE_META.wedding;

    const dateText = new Date(state.mainDate + 'T12:00:00').toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    rows = [
      ['Design', theme.name],
      ['Type', typeMeta.label],
    ];

    if (state.eventType === 'wedding' || state.eventType === 'engagement') {
      const names = state.displayOrder === 'bride'
        ? `${state.brideName} & ${state.groomName}`
        : `${state.groomName} & ${state.brideName}`;
      rows.push(['Names', names]);
      rows.push(['Son of', state.groomParents]);
      rows.push(['Daughter of', state.brideParents]);
    } else if (state.eventType === 'birthday') {
      rows.push(['Name', state.childName]);
      rows.push([state.childRelation, state.childParents]);
    } else {
      rows.push(['Family', state.familyName]);
      rows.push(['Hosts', state.familyHosts]);
    }

    rows.push(['Main date', dateText]);
    if (state.venueName || state.venueAddress) {
      rows.push(['Venue', [state.venueName, state.venueAddress].filter(Boolean).join(', ')]);
    }
    rows.push(['Photos', `${state.photos.length} photo${state.photos.length === 1 ? '' : 's'}`]);
    rows.push(['Music', `${state.music.title} · ${state.music.artist}`]);

    if (state.eventType === 'wedding') {
      state.functions.filter((f) => !f.date).forEach((f) => {
        warnings.push(`“${f.name}” has no date and will be skipped.`);
      });
    }
    if (!state.venueName.trim() && !state.venueAddress.trim()) {
      warnings.push('No venue added, so the location section is hidden.');
    }
  }

  openModal({
    title: 'Check your details',
    sub: 'Check spellings, dates, times and venue.',
    bodyHtml: `
      <table class="sum-table">
        ${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}
      </table>
      ${warnings.length ? `
        <div class="warn-callout">
          <ul class="wl">${warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
        </div>
      ` : ''}
    `,
    footHtml: `
      <button type="button" class="btn-primary" id="sumContinue">Continue · ₹299 (launch price)</button>
    `,
  });

  document.getElementById('sumContinue').addEventListener('click', () => openContactCheckoutModal(state));
}

async function fetchFileBytes(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function buildAndDownloadZip(state) {
  const entries = [];
  const assetMap = {};

  const addAsset = async (key, baseName, src) => {
    if (!src) return;
    if (src.startsWith('data:')) {
      const parsed = dataUrlToBytes(src);
      if (!parsed) return;
      const p = `assets/${baseName}.${parsed.ext}`;
      assetMap[key] = p;
      entries.push({ name: p, data: parsed.bytes });
      return;
    }
    const bytes = await fetchFileBytes(src);
    if (!bytes) return;
    const extMatch = src.split('?')[0].match(/\.([a-z0-9]+)$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'bin';
    const p = `assets/${baseName}.${ext}`;
    assetMap[key] = p;
    entries.push({ name: p, data: bytes });
  };

  if (state.mode === 'luxury') {
    if (state.photos?.portraitSrc) await addAsset('luxPortrait', 'custom-portrait', state.photos.portraitSrc);
    if (state.photos?.venueSrc) await addAsset('luxVenue', 'custom-venue', state.photos.venueSrc);
    const ogSource = state.og?.dataUrl || state.og?.defaultSrc;
    if (ogSource) await addAsset('og', 'og-image', ogSource);
    if (state.music && !state.music.useOriginal) {
      const track = MUSIC_TRACKS.find((t) => t.id === state.music.trackId);
      const audioUrl = state.music.customSrc || (track ? track.file : '');
      if (audioUrl) await addAsset('audio', 'music', audioUrl);
    }
  } else {
    if (state.cover.src) await addAsset('cover', 'cover', state.cover.src);
    if (state.customLogoSrc) await addAsset('logo', 'logo', state.customLogoSrc);
    const ogSource = state.og.dataUrl || state.og.defaultSrc;
    if (ogSource) await addAsset('og', 'og-image', ogSource);

    for (let i = 0; i < state.photos.length; i++) {
      await addAsset(`photo_${i}`, `photo-${i + 1}`, state.photos[i].src);
    }

    const track = MUSIC_TRACKS.find((t) => t.id === state.music.trackId);
    const audioUrl = state.music.customSrc || (track ? track.file : '');
    if (audioUrl) {
      await addAsset('audio', 'music', audioUrl);
    }
  }

  const html = await buildInvitationHtmlAsync(state, { mode: 'play', isExport: true, assetMap });
  entries.unshift({ name: 'index.html', data: html });

  // When exporting an OTL template, bundle all its localized static assets from manifest
  if (state.themeSlug.startsWith('otl:')) {
    const id = state.themeSlug.slice(4);
    const baseSiteUrl = `./otl/sites/${id}/`;
    const existingNames = new Set(entries.map((e) => e.name));
    let relFiles = null;
    try {
      const mRes = await fetch('./otl/site-manifests.json');
      if (mRes.ok) {
        const manifests = await mRes.json();
        if (Array.isArray(manifests[id])) relFiles = manifests[id];
      }
    } catch { /* fallback below */ }
    if (!relFiles) {
      const refs = new Set();
      for (const m of html.matchAll(/(?:src|href|poster)=["']([^"'#?]+)["']/gi)) {
        const r = m[1];
        if (!r.startsWith('http') && !r.startsWith('data:')) refs.add(r);
      }
      relFiles = [...refs];
    }
    const batchSize = 8;
    for (let i = 0; i < relFiles.length; i += batchSize) {
      const chunk = relFiles.slice(i, i + batchSize);
      const loaded = await Promise.all(
        chunk.map(async (rel) => {
          if (existingNames.has(rel)) return null;
          const bytes = await fetchFileBytes(baseSiteUrl + rel);
          return bytes ? { name: rel, data: bytes } : null;
        }),
      );
      for (const item of loaded) {
        if (item) {
          existingNames.add(item.name);
          entries.push(item);
        }
      }
    }
  }

  entries.push({
    name: 'vercel.json',
    data: JSON.stringify({ cleanUrls: true, trailingSlash: false }, null, 2),
  });
  entries.push({
    name: 'HOW-TO-PUBLISH.txt',
    data: '1. Unzip this folder.\n2. Drag and drop the unzipped folder onto Netlify Drop (app.netlify.com/drop) or Vercel (vercel.com/new).\n3. Copy your live HTTPS URL and share it on WhatsApp!\nTutorial: https://youtube.com/shorts/7hRwpmy5iG0\n',
  });

  const blob = buildZipBlob(entries);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.themeSlug || 'invitation'}-invite.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function openContactCheckoutModal(state) {
  let price = 299;
  let selectedCountry = COUNTRIES[0];
  let ddOpen = false;

  const renderCheckout = () => {
    openModal({
      title: 'Your contact details',
      sub: 'We send your invite and payment receipt here, and use it if you need help.',
      bodyHtml: `
        <div class="field">
          <label class="lbl" for="pemail">Email</label>
          <input id="pemail" type="email" class="inp" placeholder="you@example.com" />
        </div>

        <div class="field" style="position:relative;">
          <label class="lbl" for="pphone">WhatsApp number</label>
          <div class="ccw">
            <button type="button" id="ccb" class="ccdd" style="width:auto;min-width:96px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;">
              <span>${selectedCountry.flag} ${selectedCountry.code}</span>
              <span style="font-size:10px;">▾</span>
            </button>
            <input id="pphone" type="tel" maxlength="16" class="inp" placeholder="${selectedCountry.code === '+91' ? '10-digit mobile number' : 'Mobile number'}" />
          </div>
          <div id="ccdd" class="cc-dropdown" hidden>
            <input id="ccq" class="inp" placeholder="Search country or code..." style="min-height:34px;font-size:13px;margin-bottom:6px;" />
            <div id="ccList" class="cc-list"></div>
          </div>
          <small style="font-size:11.5px;color:var(--muted);">Pick your country if you are outside India.</small>
          <div id="pfx" style="font-size:11.5px;color:var(--acc);font-weight:600;${selectedCountry.fx ? '' : 'display:none;'}">
            ${selectedCountry.fx ? `Approx. ${selectedCountry.fx} depending on your card/bank` : ''}
          </div>
        </div>

        <div class="field">
          <label class="lbl" for="pcode">Have a code? <span class="opt">(optional)</span></label>
          <div class="promo-row">
            <input id="pcode" maxlength="20" class="inp" placeholder="AIKA-XXXXX" />
            <button type="button" id="papply" class="btn-outline">Apply</button>
          </div>
        </div>

        <div id="pprice" class="price-box" style="flex-direction:column;gap:4px;align-items:flex-start;background:#fdf4f6;border-color:rgba(138,31,61,0.16);">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span id="pwas" style="font-size:14px;color:var(--muted);text-decoration:line-through;">₹499</span>
            <span id="pnow" style="font-size:22px;font-weight:800;color:var(--acc);">₹299</span>
            <span id="plaunch" style="background:#fde68a;color:#78350f;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;">Launch price</span>
          </div>
          <div style="font-size:12px;color:var(--muted);">One invite · instant download</div>
        </div>

        <div id="chkErr" style="display:none;font-size:12.5px;color:var(--bad);font-weight:600;"></div>
        <div id="postDownloadBox" hidden></div>

        <div style="text-align:center;font-size:11.5px;color:var(--muted);line-height:1.5;padding-top:4px;">
          <div>🔒 Secure payment by Cashfree Payments · UPI, cards, netbanking</div>
          <div style="margin-top:4px;">
            Digital file · instant download + email. By paying you agree to our
            <button type="button" id="chkTermsLink" class="btn-link" style="font-size:11.5px;text-decoration:underline;">Terms</button>
            and
            <button type="button" id="chkRefundLink" class="btn-link" style="font-size:11.5px;text-decoration:underline;">Refund Policy</button>.
          </div>
        </div>
      `,
      footHtml: `
        <button type="button" class="btn-outline" id="chkBack">Back</button>
        <button type="button" class="btn-primary" id="psave">Pay ₹299 &amp; Download</button>
      `,
    });

    const ccb = document.getElementById('ccb');
    const ccdd = document.getElementById('ccdd');
    const ccq = document.getElementById('ccq');
    const ccList = document.getElementById('ccList');
    const pphone = document.getElementById('pphone');
    const pemail = document.getElementById('pemail');
    const pfx = document.getElementById('pfx');
    const pcode = document.getElementById('pcode');
    const pprice = document.getElementById('pprice');
    const pnow = document.getElementById('pnow');
    const plaunch = document.getElementById('plaunch');
    const psave = document.getElementById('psave');
    const chkErr = document.getElementById('chkErr');

    const renderCountries = (q = '') => {
      const term = q.trim().toLowerCase();
      const items = COUNTRIES.filter((c) => !term || c.name.toLowerCase().includes(term) || c.code.includes(term));
      ccList.innerHTML = items.map((c) => `
        <button type="button" class="cc-item" data-cc="${esc(c.name)}">
          <span>${c.flag} ${esc(c.name)}</span>
          <span style="color:var(--muted);">${esc(c.code)}</span>
        </button>
      `).join('');
      ccList.querySelectorAll('.cc-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = COUNTRIES.find((x) => x.name === btn.getAttribute('data-cc'));
          if (found) {
            selectedCountry = found;
            ccb.innerHTML = `<span>${found.flag} ${found.code}</span><span style="font-size:10px;">▾</span>`;
            pphone.placeholder = found.code === '+91' ? '10-digit mobile number' : 'Mobile number';
            if (found.fx) {
              pfx.style.display = 'block';
              pfx.textContent = `Approx. ${found.fx} depending on your card/bank`;
            } else {
              pfx.style.display = 'none';
            }
          }
          ddOpen = false;
          ccdd.hidden = true;
        });
      });
    };
    renderCountries();

    ccb.addEventListener('click', () => {
      ddOpen = !ddOpen;
      ccdd.hidden = !ddOpen;
      if (ddOpen) ccq.focus();
    });
    ccq.addEventListener('input', () => renderCountries(ccq.value));

    document.getElementById('papply').addEventListener('click', () => {
      const code = pcode.value.trim().toUpperCase();
      if (!code) return;
      if (code === 'FREE' || code === 'TEST') {
        price = 0;
        plaunch.textContent = '100% off applied!';
      } else if (code === 'LAUNCH100' || code === 'SAVE100') {
        price = 199;
        plaunch.textContent = '₹100 off applied!';
      } else {
        price = 249;
        plaunch.textContent = '₹50 off applied!';
      }
      pprice.classList.add('price', 'deal');
      pnow.textContent = price === 0 ? 'FREE' : `₹${price}`;
      psave.textContent = price === 0 ? 'Download free' : `Pay ₹${price} & Download`;
      launchConfetti();
    });

    document.getElementById('chkTermsLink').addEventListener('click', () => openTermsModal(() => renderCheckout()));
    document.getElementById('chkRefundLink').addEventListener('click', () => openRefundModal(() => renderCheckout()));
    document.getElementById('chkBack').addEventListener('click', () => openSummaryModal(state));

    psave.addEventListener('click', async () => {
      const email = pemail.value.trim();
      const digits = pphone.value.replace(/\D/g, '');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        chkErr.style.display = 'block';
        chkErr.textContent = 'Please enter a valid email address.';
        pemail.focus();
        return;
      }
      if (digits.length > 0 && (digits.length < selectedCountry.min || digits.length > selectedCountry.max)) {
        chkErr.style.display = 'block';
        chkErr.textContent = `Please enter a valid ${selectedCountry.name} mobile number (${selectedCountry.min} digits).`;
        pphone.focus();
        return;
      }
      chkErr.style.display = 'none';
      psave.disabled = true;
      psave.textContent = 'Generating ZIP…';

      await buildAndDownloadZip(state);
      try { localStorage.setItem('inv-paid', '1'); } catch {}

      launchConfetti();
      const postBox = document.getElementById('postDownloadBox');
      postBox.hidden = false;
      postBox.innerHTML = `
        <div class="livebox">
          <strong>ZIP downloaded!</strong> Unzip and upload the folder to Vercel, Netlify Drop, or Tiiny.host to get your instant shareable WhatsApp link.
          <img src="./guide/vercel-guide.jpg" alt="How to publish your invite ZIP live" style="width:100%;border-radius:8px;margin-top:8px;border:1px solid var(--line);" />
          <div style="margin-top:10px;">
            <a class="ytcard" href="https://youtube.com/shorts/7hRwpmy5iG0" target="_blank" rel="noopener noreferrer">
              <span>▶ How to get live link after download ZIP</span>
              <span style="color:var(--acc);">Watch →</span>
            </a>
          </div>
        </div>
      `;
      psave.disabled = false;
      psave.textContent = 'Download ZIP again';
    });
  };

  renderCheckout();
}
