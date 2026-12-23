import { FONT_CHOICES, COLOR_SWATCHES, DRESS_SWATCHES, PRESET_FUNCTIONS, getTheme } from './themes.js';
import { MUSIC_TRACKS, getMusicTrack } from './musicList.js';
import { OCCASION_META, computeIdentityParts, normalizeIdentityKey, validateForExport } from './state.js';
import { validateSponsaliaState } from './sponsaliaStateUtil.js';
import { computeSponsaliaIdentity } from './sponsaliaMaker.js';
import { collectSponsaliaUsedAssets, collectSponsaliaAssetsFromCss } from './sponsaliaRenderer.js';
import { putBlob, getBlob, getBlobObjectUrl, blobToUint8Array, loadPaidReceipt, savePaidReceipt, loadPendingOrder, savePendingOrder, loadAiSettings, saveAiSettings } from './storage.js';
import { generateOgPreview } from './ogCanvas.js';
import { buildIcsContent } from './ics.js';
import { buildZipBlob } from './zipExport.js';
import { escHtml } from './formBuilder.js';
import { icon } from './icons.js';

const backdrop = document.getElementById('modalBackdrop');
const modalTitle = document.getElementById('modalTitle');
const modalSub = document.getElementById('modalSub');
const modalBody = document.getElementById('modalBody');
const modalFoot = document.getElementById('modalFoot');
const modalCloseX = document.getElementById('modalCloseX');
const modalCard = document.getElementById('editorModalCard') || backdrop?.querySelector('.modal-card');
if (modalCloseX) modalCloseX.innerHTML = icon('x', 14);

const COUNTRY_CODES = [
  { code: '+91', name: 'India', flag: '🇮🇳' },
  { code: '+971', name: 'UAE', flag: '🇦🇪' },
  { code: '+1', name: 'USA / Canada', flag: '🇺🇸' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+965', name: 'Kuwait', flag: '🇰🇼' },
  { code: '+974', name: 'Qatar', flag: '🇶🇦' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪' },
  { code: '+65', name: 'Singapore', flag: '🇸🇬' },
  { code: '+61', name: 'Australia', flag: '🇦🇺' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+33', name: 'France', flag: '🇫🇷' },
  { code: '+34', name: 'Spain', flag: '🇪🇸' },
  { code: '+52', name: 'Mexico', flag: '🇲🇽' },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬' },
];

let previewAudio = null;
let onModalClosed = null;

function fmtSec(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function closeModal() {
  if (previewAudio) { previewAudio.pause(); previewAudio = null; }
  backdrop.hidden = true;
  if (modalCard) modalCard.style.maxWidth = '';
  modalBody.innerHTML = '';
  modalFoot.innerHTML = '';
  if (onModalClosed) {
    const cb = onModalClosed;
    onModalClosed = null;
    cb();
  }
}

export function openModal({ title, sub = '', bodyHtml = '', footHtml = '', maxWidth = '', onClose = null }) {
  if (previewAudio) { previewAudio.pause(); previewAudio = null; }
  onModalClosed = onClose;
  if (modalCard) modalCard.style.maxWidth = maxWidth;
  modalTitle.textContent = title;
  modalSub.textContent = sub;
  modalSub.hidden = !sub;
  modalBody.innerHTML = bodyHtml;
  modalFoot.innerHTML = footHtml;
  backdrop.hidden = false;
}

modalCloseX?.addEventListener('click', closeModal);
backdrop?.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && backdrop && !backdrop.hidden) closeModal(); });

export function openTermsModal(onBack = null) {
  openModal({
    title: 'Terms of Use',
    sub: 'Invite Studio · Digital Invitations & Luxury Collection',
    bodyHtml: `
      <p style="font-size:13px;line-height:1.55;color:var(--ink2);margin:0 0 10px;">Each unlocked order generates a standalone downloadable ZIP package and live hosted invitation page under <code>/p/&lt;slug&gt;</code>.</p>
      <p style="font-size:13px;line-height:1.55;color:var(--ink2);margin:0 0 10px;">Identity lock binds an unlocked order to the primary names and main event date while allowing unlimited edits to schedule, dress swatches, photos, FAQ, and music.</p>
      <p style="font-size:13px;line-height:1.55;color:var(--ink2);margin:0;">All localized images, videos, fonts, and soundtrack assets inside exported ZIP bundles are cleared for personal celebration distribution.</p>
    `,
    footHtml: `<button type="button" class="btn-primary" id="termsOkBtn">${onBack ? 'Back to Checkout' : 'Close'}</button>`,
  });
  document.getElementById('termsOkBtn').onclick = () => { if (onBack) onBack(); else closeModal(); };
}

export function openRefundModal(onBack = null) {
  openModal({
    title: 'Refund Policy',
    sub: 'Invite Studio · Fair Digital Goods Guarantee',
    bodyHtml: `
      <p style="font-size:13px;line-height:1.55;color:var(--ink2);margin:0 0 10px;">You can preview every Studio &amp; Luxury design interactively before unlocking.</p>
      <p style="font-size:13px;line-height:1.55;color:var(--ink2);margin:0;">Because digital packages and hosted assets are generated immediately after unlock, completed orders are generally non-refundable. Duplicate transactions or unresolved technical defects are refunded in full within 7 days.</p>
    `,
    footHtml: `<button type="button" class="btn-primary" id="refundOkBtn">${onBack ? 'Back to Checkout' : 'Close'}</button>`,
  });
  document.getElementById('refundOkBtn').onclick = () => { if (onBack) onBack(); else closeModal(); };
}

export function openAiSettingsModal() {
  const cur = loadAiSettings();
  openModal({
    title: 'AI Copilot Settings',
    sub: 'Connect Gemini or OpenAI for live copywriting—or use the built-in zero-key synthesizer.',
    bodyHtml: `
      <div class="field">
        <label for="stAiProv">AI Provider</label>
        <select id="stAiProv" class="sel">
          <option value="" ${!cur.provider ? 'selected' : ''}>Built-in Zero-Key Synthesizer (Offline)</option>
          <option value="gemini" ${cur.provider === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
          <option value="openai" ${cur.provider === 'openai' ? 'selected' : ''}>OpenAI API</option>
        </select>
      </div>
      <div class="field">
        <label for="stAiKey">API Key <span class="opt">stored locally only</span></label>
        <input id="stAiKey" type="password" class="inp" value="${escHtml(cur.apiKey || '')}" placeholder="Optional key..." />
      </div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="stAiCancel">Cancel</button>
      <button type="button" class="btn-primary" id="stAiSave">Save Settings</button>
    `,
  });
  document.getElementById('stAiCancel').onclick = closeModal;
  document.getElementById('stAiSave').onclick = () => {
    saveAiSettings({ provider: document.getElementById('stAiProv').value, apiKey: document.getElementById('stAiKey').value.trim() });
    closeModal();
  };
}

export function openQuickPromptModal(state, onApplyPatch, { isLuxury = false, lux = null } = {}) {
  const curPrompt = isLuxury && lux ? (state.promptText || '') : (state.promptText || '');
  openModal({
    title: 'Generate or Restructure with AI Prompt',
    sub: isLuxury
      ? 'Rewrites your Luxury template letter, names, date, programme, dress swatches, and FAQs.'
      : 'Updates your invitation copy, 8-step storyboard, schedule, dress code & FAQs from a natural prompt.',
    bodyHtml: `
      <div class="field">
        <label for="qPromptTxt">Describe your celebration</label>
        <textarea id="qPromptTxt" class="txt" style="min-height:110px;" placeholder="e.g. Ruby Hour black-tie wedding for Aurelia & Sebastian on June 12, 2027 at Villa Balbiano in Lake Como...">${escHtml(curPrompt)}</textarea>
      </div>
      <div id="qPromptStatus"></div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="qPromptCancel">Cancel</button>
      <button type="button" class="btn-primary" id="qPromptGo">${icon('sparkles', 13)}<span>Apply AI Generation</span><span class="btn-circle-ico">${icon('arrowUpRight', 11)}</span></button>
    `,
  });
  document.getElementById('qPromptCancel').onclick = closeModal;
  document.getElementById('qPromptGo').onclick = async () => {
    const prompt = document.getElementById('qPromptTxt').value.trim();
    if (!prompt) return;
    const btn = document.getElementById('qPromptGo');
    btn.disabled = true; btn.textContent = 'Generating...';
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        themeSlug: isLuxury && lux ? lux.themeSlug : state.theme,
        mode: isLuxury ? 'luxury' : '',
        aiConfig: loadAiSettings(),
      }),
    });
    const data = await res.json();
    closeModal();
    if (data.patch) onApplyPatch(data.patch);
  };
}

export function openFontModal(state, targetKey, onChange, { isLuxury = false, lux = null } = {}) {
  const draft = isLuxury && lux
    ? {
        f: lux.hero.namesStyle.font || '',
        b: lux.hero.namesStyle.bold ? 1 : 0,
        i: lux.hero.namesStyle.italic ? 1 : 0,
        c: lux.hero.namesStyle.color || '',
      }
    : { ...state.sty[targetKey] };

  let specimenText = 'Aurelia & Sebastian';
  if (isLuxury && lux) {
    specimenText = lux.hero.secondaryName && lux.category === 'wedding'
      ? `${lux.hero.primaryName} & ${lux.hero.secondaryName}`
      : (lux.hero.primaryName || 'Celebration');
  } else {
    const id = computeIdentityParts(state, true);
    specimenText = targetKey === 'n'
      ? (id.name2 ? `${id.name1} & ${id.name2}` : id.name1)
      : (id.par1 || 'Mr. & Mrs. Sharma');
  }

  function renderBody() {
    const specStyle = [
      draft.f ? `font-family:${draft.f}` : '',
      draft.b ? 'font-weight:700' : 'font-weight:400',
      draft.i ? 'font-style:italic' : 'font-style:normal',
      draft.c ? `color:${draft.c}` : '',
    ].filter(Boolean).join(';');

    openModal({
      title: 'Change font & colour style',
      sub: isLuxury ? 'Applies directly to Luxury headline typography' : (targetKey === 'n' ? 'Applies to headline names' : 'Applies to parent / host lines'),
      bodyHtml: `
        <div class="font-specimen" id="fontSpec" style="${escHtml(specStyle)}">${escHtml(specimenText)}</div>
        <div class="style-row" style="justify-content:center;">
          <button type="button" class="tb-btn ${draft.b ? 'active' : ''}" id="fBoldBtn"><b>B</b> Bold</button>
          <button type="button" class="tb-btn ${draft.i ? 'active' : ''}" id="fItalicBtn"><i>I</i> Italic</button>
          <label class="tb-btn" style="cursor:pointer;">
            Color <input type="color" id="fColorInp" value="${escHtml(draft.c || '#d9b47c')}" style="width:20px;height:20px;border:0;padding:0;background:none;" />
          </label>
          ${draft.c ? `<button type="button" class="tb-btn" id="fColorReset">Reset color</button>` : ''}
        </div>
        <div class="swatch-grid" style="justify-content:center;">
          ${COLOR_SWATCHES.map((sw) => `
            <button type="button" class="swatch-chip" data-f-sw="${escHtml(sw.value)}">
              ${sw.value ? `<span class="swatch-dot" style="background:${escHtml(sw.value)};"></span>` : ''}
              <span>${escHtml(sw.label)}</span>
            </button>
          `).join('')}
        </div>
        <div class="font-grid">
          ${FONT_CHOICES.map((fc, idx) => `
            <button type="button" class="font-opt ${draft.f === fc.value ? 'active' : ''}" data-f-idx="${idx}" style="${fc.value ? `font-family:${escHtml(fc.value)}` : ''}">
              ${escHtml(fc.label)}
            </button>
          `).join('')}
        </div>
      `,
      footHtml: `
        <button type="button" class="btn-outline" id="fCancelBtn">Cancel</button>
        <button type="button" class="btn-primary" id="fSaveBtn">Apply font</button>
      `,
    });

    const updateSpec = () => {
      const spec = document.getElementById('fontSpec');
      if (!spec) return;
      spec.style.fontFamily = draft.f || '';
      spec.style.fontWeight = draft.b ? '700' : '400';
      spec.style.fontStyle = draft.i ? 'italic' : 'normal';
      spec.style.color = draft.c || '';
    };

    document.getElementById('fBoldBtn').onclick = (e) => { draft.b = draft.b ? 0 : 1; e.currentTarget.classList.toggle('active', Boolean(draft.b)); updateSpec(); };
    document.getElementById('fItalicBtn').onclick = (e) => { draft.i = draft.i ? 0 : 1; e.currentTarget.classList.toggle('active', Boolean(draft.i)); updateSpec(); };
    document.getElementById('fColorInp').oninput = (e) => { draft.c = e.target.value; updateSpec(); };
    const rBtn = document.getElementById('fColorReset');
    if (rBtn) rBtn.onclick = () => { draft.c = ''; renderBody(); };

    modalBody.querySelectorAll('[data-f-sw]').forEach((btn) => {
      btn.onclick = () => { draft.c = btn.dataset.fSw; updateSpec(); };
    });

    modalBody.querySelectorAll('[data-f-idx]').forEach((btn) => {
      btn.onclick = () => {
        draft.f = FONT_CHOICES[Number(btn.dataset.fIdx)].value;
        modalBody.querySelectorAll('[data-f-idx]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateSpec();
      };
    });

    document.getElementById('fCancelBtn').onclick = closeModal;
    document.getElementById('fSaveBtn').onclick = () => {
      if (isLuxury && lux) {
        lux.hero.namesStyle = { font: draft.f, bold: Boolean(draft.b), italic: Boolean(draft.i), color: draft.c };
        lux.dirty.names = true;
      } else {
        state.sty[targetKey] = draft;
      }
      closeModal();
      onChange();
    };
  }
  renderBody();
}

export function openAddFunctionModal(state, onAdd) {
  openModal({
    title: 'Add a function',
    sub: 'Choose a ceremony preset or create a custom event.',
    bodyHtml: `
      <div class="preset-grid">
        ${PRESET_FUNCTIONS.map((p, idx) => `<button type="button" class="preset-btn" data-preset="${idx}"><span>${p.emo}</span><span>${escHtml(p.name)}</span></button>`).join('')}
        <button type="button" class="preset-btn" id="customFnBtn" style="border-style:dashed;"><span>${icon('plus', 14)}</span><span>Custom function</span></button>
      </div>
    `,
    footHtml: `<button type="button" class="btn-outline" id="fnCloseBtn">Cancel</button>`,
  });

  modalBody.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.onclick = () => {
      const p = PRESET_FUNCTIONS[Number(btn.dataset.preset)];
      onAdd({ id: `fn-${p.id}-${Date.now()}`, key: p.id, emo: p.emo, name: p.name, scene: p.scene, date: state.date, time: '18:00', venue: state.venue.name || '', dress: p.defaultDress, c1: p.c1, c2: p.c2 });
      closeModal();
    };
  });
  document.getElementById('customFnBtn').onclick = () => {
    onAdd({ id: `fn-custom-${Date.now()}`, key: 'custom', emo: '✨', name: 'Special Ceremony', scene: 'pheras', date: state.date, time: '19:00', venue: state.venue.name || '', dress: '', c1: '#8a1f3d', c2: '#d9b47c' });
    closeModal();
  };
  document.getElementById('fnCloseBtn').onclick = closeModal;
}

export function openDressModal(ev, onSave) {
  openModal({
    title: `Dress code · ${ev.name}`,
    sub: 'Set attire description and color swatches.',
    bodyHtml: `
      <div class="field"><label for="dressTextInp">Dress code</label><input id="dressTextInp" class="inp" value="${escHtml(ev.dress || '')}" /></div>
      <div class="swatch-grid">
        ${DRESS_SWATCHES.map((s, idx) => `<button type="button" class="swatch-chip" data-sw="${idx}"><span class="swatch-dot" style="background:${s.c1};"></span><span>${escHtml(s.name)}</span></button>`).join('')}
      </div>
      <div class="grid2">
        <div class="field"><label>Primary color</label><input id="dressC1" type="color" value="${escHtml(ev.c1 || '#b8893d')}" /></div>
        <div class="field"><label>Accent color</label><input id="dressC2" type="color" value="${escHtml(ev.c2 || '#f3d78a')}" /></div>
      </div>
    `,
    footHtml: `<button type="button" class="btn-outline" id="drClearBtn">Clear</button><button type="button" class="btn-primary" id="drSaveBtn">Save</button>`,
  });
  const inp = document.getElementById('dressTextInp');
  const col1 = document.getElementById('dressC1');
  const col2 = document.getElementById('dressC2');
  modalBody.querySelectorAll('[data-sw]').forEach((btn) => {
    btn.onclick = () => { const s = DRESS_SWATCHES[Number(btn.dataset.sw)]; if (!inp.value.trim()) inp.value = s.name; col1.value = s.c1; col2.value = s.c2; };
  });
  document.getElementById('drClearBtn').onclick = () => { onSave({ dress: '', c1: '#b8893d', c2: '#f3d78a' }); closeModal(); };
  document.getElementById('drSaveBtn').onclick = () => { onSave({ dress: inp.value.trim(), c1: col1.value, c2: col2.value }); closeModal(); };
}

export function openPhotoCropModal({ title = 'Adjust photo', imgUrl, x = 50, y = 50, zoom = 1, landscape = false, onSave }) {
  let fx = Number(x ?? 50), fy = Number(y ?? 50), fz = Number(zoom ?? 1);
  openModal({
    title,
    sub: 'Drag to pan focal point and slide to zoom.',
    bodyHtml: `
      <div class="crop-stage ${landscape ? 'landscape' : ''}" id="cropStage">
        <img id="cropImg" src="${escHtml(imgUrl)}" alt="Crop preview" style="object-position:${fx}% ${fy}%;transform:scale(${fz});" />
      </div>
      <div class="field"><label>Zoom: <span id="cropZoomLbl">${fz.toFixed(2)}×</span></label><input id="cropZoom" type="range" min="1" max="2.5" step="0.05" value="${fz}" style="width:100%;" /></div>
    `,
    footHtml: `<button type="button" class="btn-outline" id="cropResetBtn">Reset</button><button type="button" class="btn-primary" id="cropSaveBtn">Save</button>`,
  });
  const stage = document.getElementById('cropStage'), img = document.getElementById('cropImg'), zInp = document.getElementById('cropZoom'), zLbl = document.getElementById('cropZoomLbl');
  const sync = () => { img.style.objectPosition = `${fx}% ${fy}%`; img.style.transform = `scale(${fz})`; zLbl.textContent = `${fz.toFixed(2)}×`; };
  let dr = false, sx = 0, sy = 0, ox = fx, oy = fy;
  stage.onpointerdown = (e) => { dr = true; sx = e.clientX; sy = e.clientY; ox = fx; oy = fy; stage.setPointerCapture(e.pointerId); };
  stage.onpointermove = (e) => { if (!dr) return; fx = Math.max(0, Math.min(100, ox - (e.clientX - sx) * 0.35)); fy = Math.max(0, Math.min(100, oy - (e.clientY - sy) * 0.35)); sync(); };
  stage.onpointerup = () => { dr = false; };
  zInp.oninput = (e) => { fz = Number(e.target.value); sync(); };
  document.getElementById('cropResetBtn').onclick = () => { fx = 50; fy = 50; fz = 1; zInp.value = '1'; sync(); };
  document.getElementById('cropSaveBtn').onclick = () => { onSave({ x: Math.round(fx), y: Math.round(fy), zoom: Number(fz.toFixed(2)) }); closeModal(); };
}

export function openMusicModal(state, onApply, onOpenTrim, { isLuxury = false, lux = null } = {}) {
  let selMode = isLuxury && lux ? (lux.music.customSrc ? 'upload' : 'lib') : state.song;
  let selId = isLuxury && lux ? lux.music.trackId : state.songId;
  let playingId = '';

  openModal({
    title: `Select background song (${MUSIC_TRACKS.length} tracks)`,
    sub: 'Choose any localized Studio / Luxury track or upload your own MP3 / M4A.',
    bodyHtml: `
      <div style="margin-bottom:12px;"><label class="btn-soft" style="cursor:pointer;">${icon('arrowUp', 13)} Upload Audio<input type="file" id="inpUploadAudio" accept="audio/mpeg,.mp3,.m4a,audio/*" hidden /></label></div>
      <div class="track-list">
        ${MUSIC_TRACKS.map((t) => `
          <div class="track-row ${selMode !== 'upload' && selId === t.id ? 'active' : ''}" data-track-id="${escHtml(t.id)}">
            <div><strong>${escHtml(t.title)}</strong><div style="font-size:11.5px;color:var(--muted);">${escHtml(t.artist)} · ${fmtSec(t.dur)}</div></div>
            <button type="button" class="btn-outline btn-sm" data-play-id="${escHtml(t.id)}">${icon('play', 12)}</button>
          </div>
        `).join('')}
      </div>
    `,
    footHtml: isLuxury
      ? `<button type="button" class="btn-outline" id="musCancelBtn">Cancel</button><button type="button" class="btn-primary" id="musSaveBtn">Use song</button>`
      : `<button type="button" class="btn-outline" id="musTrimBtn">${icon('scissors', 12)} Trim clip</button><button type="button" class="btn-primary" id="musSaveBtn">Use song</button>`,
  });

  modalBody.querySelectorAll('[data-track-id]').forEach((row) => {
    row.onclick = (e) => {
      if (e.target.closest('[data-play-id]')) return;
      selMode = 'lib'; selId = row.dataset.trackId;
      modalBody.querySelectorAll('[data-track-id]').forEach((r) => r.classList.remove('active'));
      row.classList.add('active');
    };
  });

  modalBody.querySelectorAll('[data-play-id]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.playId;
      if (previewAudio) { previewAudio.pause(); previewAudio = null; }
      if (playingId === id) { playingId = ''; btn.innerHTML = icon('play', 12); return; }
      const tr = MUSIC_TRACKS.find((x) => x.id === id);
      if (!tr) return;
      playingId = id;
      modalBody.querySelectorAll('[data-play-id]').forEach((b) => { b.innerHTML = b.dataset.playId === id ? icon('stop', 12) : icon('play', 12); });
      previewAudio = new Audio(`/${tr.file}`);
      if (tr.hook && tr.hook < tr.dur) previewAudio.currentTime = tr.hook;
      previewAudio.play().catch(() => {});
      previewAudio.onended = () => { playingId = ''; btn.innerHTML = icon('play', 12); };
    };
  });

  document.getElementById('inpUploadAudio').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isLuxury && lux) {
      const reader = new FileReader();
      reader.onload = () => {
        lux.music.useOriginal = false;
        lux.music.trackId = 'custom';
        lux.music.title = file.name.replace(/\.[^.]+$/, '');
        lux.music.artist = 'Uploaded Audio';
        lux.music.customSrc = String(reader.result || '');
        lux.dirty.music = true;
        closeModal();
        onApply();
      };
      reader.readAsDataURL(file);
      return;
    }
    const key = `audio-${Date.now()}`;
    await putBlob(key, file);
    state.song = 'upload'; state.songBlob = key; state.songName = file.name.replace(/\.[^.]+$/, '');
    state.songArtist = 'Uploaded'; state.songDur = 30; state.songA = 0; state.songLen = 30;
    state.songPeaks = Array.from({ length: 120 }, (_, i) => Number((0.25 + 0.65 * Math.abs(Math.sin(i * 0.31))).toFixed(2)));
    closeModal(); onApply();
  };

  const applySel = () => {
    if (selMode !== 'upload') {
      const tr = getMusicTrack(selId);
      if (isLuxury && lux) {
        lux.music.useOriginal = false;
        lux.music.trackId = tr.id;
        lux.music.title = tr.title;
        lux.music.artist = tr.artist;
        lux.music.customSrc = '';
        lux.dirty.music = true;
      } else {
        state.song = 'lib'; state.songId = tr.id; state.songName = tr.title; state.songArtist = tr.artist; state.songDur = tr.dur; state.songPeaks = tr.peaks; state.songA = tr.hook || 0; state.songLen = tr.dur;
      }
    }
  };

  const cancelBtn = document.getElementById('musCancelBtn');
  if (cancelBtn) cancelBtn.onclick = closeModal;
  const trimBtn = document.getElementById('musTrimBtn');
  if (trimBtn) trimBtn.onclick = () => { applySel(); closeModal(); onOpenTrim?.(); };
  document.getElementById('musSaveBtn').onclick = () => { applySel(); closeModal(); onApply(); };
}

export async function openTrimModal(state, onSave) {
  const dur = Math.max(5, state.songDur || 18);
  let start = Math.max(0, Math.min(dur - 5, state.songA || 0));
  let len = Math.max(5, Math.min(dur - start, state.songLen || dur));
  const peaks = Array.isArray(state.songPeaks) && state.songPeaks.length ? state.songPeaks : Array.from({ length: 120 }, () => 0.5);
  const tr = getMusicTrack(state.songId);
  const src = state.song === 'upload' && state.songBlob ? await getBlobObjectUrl(state.songBlob) : `/${tr.file}`;

  openModal({
    title: `Trim · ${state.songName}`,
    sub: 'Drag waveform to pick start point & loop duration.',
    bodyHtml: `
      <div class="wave-box">
        <div class="wave-bars" id="waveBars">${peaks.map((p, idx) => `<span class="wave-bar" data-bi="${idx}" style="height:${Math.round(p * 100)}%"></span>`).join('')}</div>
        <div style="display:flex;justify-content:space-between;color:#d1d5db;font-size:12px;margin-top:8px;">
          <span>Start: <strong id="trimStartLbl">${start}s</strong></span>
          <span>End: <strong id="trimEndLbl">${Math.min(dur, start + len)}s</strong></span>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;align-items:center;">
        ${[15, 30, 45, 60, dur].filter((v, i, a) => v <= dur && a.indexOf(v) === i).map((sec) => `<button type="button" class="tb-btn ${len === sec ? 'active' : ''}" data-len="${sec}">${sec === dur ? 'Full' : `${sec}s`}</button>`).join('')}
        <button type="button" class="btn-soft btn-sm" id="trimPlayBtn" style="margin-left:auto;">${icon('play', 12)} Preview loop</button>
      </div>
    `,
    footHtml: `<button type="button" class="btn-outline" id="trimCancel">Cancel</button><button type="button" class="btn-primary" id="trimSave">Save trim</button>`,
  });
  const barsEl = document.getElementById('waveBars'), sLbl = document.getElementById('trimStartLbl'), eLbl = document.getElementById('trimEndLbl'), pBtn = document.getElementById('trimPlayBtn');
  const syncBars = () => {
    const end = Math.min(dur, start + len);
    sLbl.textContent = `${start}s`; eLbl.textContent = `${end}s`;
    const sIdx = Math.floor((start / dur) * peaks.length), eIdx = Math.ceil((end / dur) * peaks.length);
    barsEl.querySelectorAll('.wave-bar').forEach((b, i) => b.classList.toggle('in', i >= sIdx && i <= eIdx));
  };
  syncBars();
  const scrub = (cx) => {
    const r = barsEl.getBoundingClientRect();
    start = Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * Math.max(0, dur - 5));
    if (start + len > dur) len = Math.max(5, dur - start);
    syncBars();
    if (previewAudio) previewAudio.currentTime = start;
  };
  let dr = false;
  barsEl.onpointerdown = (e) => { dr = true; scrub(e.clientX); barsEl.setPointerCapture(e.pointerId); };
  barsEl.onpointermove = (e) => { if (dr) scrub(e.clientX); };
  barsEl.onpointerup = () => { dr = false; };
  modalBody.querySelectorAll('[data-len]').forEach((b) => { b.onclick = () => { len = Number(b.dataset.len); if (start + len > dur) start = Math.max(0, dur - len); modalBody.querySelectorAll('[data-len]').forEach((x) => x.classList.toggle('active', x === b)); syncBars(); }; });
  pBtn.onclick = () => {
    if (previewAudio) { previewAudio.pause(); previewAudio = null; pBtn.innerHTML = `${icon('play', 12)} Preview loop`; return; }
    previewAudio = new Audio(src); previewAudio.currentTime = start; previewAudio.play().catch(() => {}); pBtn.innerHTML = `${icon('stop', 12)} Stop`;
    previewAudio.ontimeupdate = () => { if (previewAudio && previewAudio.currentTime >= Math.min(dur, start + len)) previewAudio.currentTime = start; };
  };
  document.getElementById('trimCancel').onclick = closeModal;
  document.getElementById('trimSave').onclick = () => { state.songA = start; state.songLen = len; closeModal(); onSave(); };
}

export async function openOgModal(state, resolvedUrls, onSave) {
  const theme = getTheme(state.theme);
  const id = computeIdentityParts(state, true);
  const headline = id.name2 ? `${id.name1} & ${id.name2}` : id.name1;
  const draftOg = { ...(state.og || { from: 'cover', x: 50, y: 50, z: 1, names: true }) };
  const resolveSrc = () => {
    if (draftOg.from === 'cover') return state.cover.blob ? resolvedUrls[state.cover.blob] : state.cover.demo ? `/${state.cover.demo}` : '';
    const p = state.photos[Number(draftOg.from)];
    return p ? (p.blob ? resolvedUrls[p.blob] : p.demo ? `/${p.demo}` : '') : '';
  };
  async function refreshCard() {
    const { dataUrl } = await generateOgPreview({ state: { ...state, og: draftOg }, theme, photoUrl: resolveSrc() });
    const imgEl = document.getElementById('waOgImg');
    if (imgEl) imgEl.src = dataUrl;
  }
  openModal({
    title: 'WhatsApp & Social OG Card',
    sub: '1200×630 share card generated automatically.',
    bodyHtml: `
      <div class="wa-card"><img id="waOgImg" alt="OG Preview" src="" /><div class="wa-card-txt"><b>${escHtml(headline)} · ${escHtml(state.openTitle)}</b><small>You are invited · Tap to open the interactive invitation.</small></div></div>
      <div class="field"><label for="ogSrcSel">Photo source</label><select id="ogSrcSel" class="sel"><option value="cover" ${draftOg.from === 'cover' ? 'selected' : ''}>Cover backdrop</option>${state.photos.map((_, idx) => `<option value="${idx}" ${String(draftOg.from) === String(idx) ? 'selected' : ''}>Gallery photo ${idx + 1}</option>`).join('')}</select></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn-outline btn-sm" id="ogCropBtn">${icon('sliders', 12)} Adjust crop</button>
        <label class="check-row" style="margin:0;"><input type="checkbox" id="ogNamesChk" ${draftOg.names !== false ? 'checked' : ''} /> Show names on photo</label>
      </div>
    `,
    footHtml: `<button type="button" class="btn-outline" id="ogCancelBtn">Cancel</button><button type="button" class="btn-primary" id="ogDoneBtn">Save</button>`,
  });
  await refreshCard();
  document.getElementById('ogSrcSel').onchange = (e) => { draftOg.from = e.target.value; refreshCard(); };
  document.getElementById('ogNamesChk').onchange = (e) => { draftOg.names = e.target.checked; refreshCard(); };
  document.getElementById('ogCropBtn').onclick = () => {
    const src = resolveSrc();
    if (!src) return;
    openPhotoCropModal({ title: 'Adjust OG crop', imgUrl: src, x: draftOg.x, y: draftOg.y, zoom: draftOg.z, landscape: true, onSave: ({ x, y, zoom }) => { draftOg.x = x; draftOg.y = y; draftOg.z = zoom; state.og = draftOg; onSave(); } });
  };
  document.getElementById('ogCancelBtn').onclick = closeModal;
  document.getElementById('ogDoneBtn').onclick = () => { state.og = draftOg; closeModal(); onSave(); };
}

export async function openRsvpInboxModal(state) {
  openModal({
    title: 'Guest RSVP Inbox',
    sub: `Invitation ID: ${state.inviteId}`,
    bodyHtml: `<p style="color:var(--muted);">Loading RSVPs...</p>`,
    footHtml: `<button type="button" class="btn-primary" id="rsvpCloseBtn">Close</button>`,
  });
  document.getElementById('rsvpCloseBtn').onclick = closeModal;
  try {
    const res = await fetch(`/api/rsvps?invite_id=${encodeURIComponent(state.inviteId)}`);
    const data = await res.json();
    const list = data.rsvps || [];
    if (!list.length) {
      modalBody.innerHTML = `<div class="hint-box">No replies yet. Switch RSVP to <strong>Live Endpoint</strong>, open <strong>Play preview</strong>, and submit a test RSVP!</div>`;
      return;
    }
    const total = list.filter((r) => r.attendance === 'yes').reduce((s, r) => s + Number(r.guests_count || 1), 0);
    modalBody.innerHTML = `
      <div class="status-banner ok" style="margin-top:0;margin-bottom:10px;"><strong>${list.length}</strong> response(s) · <strong>${total}</strong> attending</div>
      <table class="summary-tbl">${list.map((r) => `<tr><td><strong>${escHtml(r.guest_name)}</strong><br><small style="color:var(--muted);">${escHtml(r.created_at)}</small></td><td>${r.attendance === 'yes' ? `<span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;color:var(--ok);">${icon('check', 12)} Yes (${r.guests_count})</span>` : r.attendance === 'maybe' ? 'Maybe' : `<span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;color:var(--bad);">${icon('x', 12)} Regrets</span>`}${r.note ? `<br><small style="font-weight:400;">“${escHtml(r.note)}”</small>` : ''}</td></tr>`).join('')}</table>
    `;
  } catch {
    modalBody.innerHTML = `<div class="status-banner err">Failed to load RSVPs.</div>`;
  }
}

export async function openDownloadFlow({ state, lux = null, isLuxury = false, sponsalia = null, isSponsalia = false, compileExportHtml, resolvedUrls, onJumpToWidget }) {
  if (isSponsalia && sponsalia) {
    const missing = validateSponsaliaState(sponsalia);
    if (missing.length) {
      openModal({
        title: 'A few details are missing',
        sub: 'Complete required fields before exporting.',
        bodyHtml: `<div class="miss-list">${missing.map((m, i) => `<button type="button" class="miss-item" data-miss="${i}"><span>${escHtml(m.label)}</span><span>Fix →</span></button>`).join('')}</div>`,
        footHtml: `<button type="button" class="btn-outline" id="missClose">Close</button>`,
      });
      modalBody.querySelectorAll('[data-miss]').forEach((b) => { b.onclick = () => { const item = missing[Number(b.dataset.miss)]; closeModal(); onJumpToWidget(item.sec, ''); }; });
      document.getElementById('missClose').onclick = closeModal;
      return;
    }
  } else if (!isLuxury) {
    const missing = validateForExport(state);
    if (missing.length) {
      openModal({
        title: 'A few details are missing',
        sub: 'Complete required fields before exporting.',
        bodyHtml: `<div class="miss-list">${missing.map((m, i) => `<button type="button" class="miss-item" data-miss="${i}"><span>${escHtml(m.label)}</span><span>Fix →</span></button>`).join('')}</div>`,
        footHtml: `<button type="button" class="btn-outline" id="missClose">Close</button>`,
      });
      modalBody.querySelectorAll('[data-miss]').forEach((b) => { b.onclick = () => { const item = missing[Number(b.dataset.miss)]; closeModal(); onJumpToWidget(item.sec, item.selector); }; });
      document.getElementById('missClose').onclick = closeModal;
      return;
    }
  } else if (lux && lux.category !== 'card' && (!lux.hero.primaryName.trim() || !lux.scheduleDate.mainDate)) {
    openModal({
      title: 'A few details are missing',
      sub: 'Add your primary name and main celebration date before exporting.',
      bodyHtml: `<div class="miss-list">${!lux.hero.primaryName.trim() ? '<button type="button" class="miss-item" data-lmiss="names"><span>Primary name</span><span>Fix →</span></button>' : ''}${!lux.scheduleDate.mainDate ? '<button type="button" class="miss-item" data-lmiss="date"><span>Event date</span><span>Fix →</span></button>' : ''}</div>`,
      footHtml: `<button type="button" class="btn-outline" id="missClose">Close</button>`,
    });
    modalBody.querySelectorAll('[data-lmiss]').forEach((b) => { b.onclick = () => { const s = b.dataset.lmiss; closeModal(); onJumpToWidget(s, ''); }; });
    document.getElementById('missClose').onclick = closeModal;
    return;
  }

  const theme = getTheme(isSponsalia && sponsalia ? sponsalia.themeSlug : isLuxury && lux ? lux.themeSlug : state.theme);
  const id = isSponsalia && sponsalia
    ? {
        ...computeSponsaliaIdentity(sponsalia),
        invite: sponsalia.hero?.eyebrow || 'You are warmly invited to celebrate with us.',
      }
    : isLuxury && lux
      ? (() => {
          const n1 = lux.category === 'card'
            ? (lux.cardExtras?.recipient || lux.noelCard?.to || 'Guest')
            : (lux.hero.primaryName || 'Celebrate');
          const n2 = lux.category === 'card'
            ? (lux.cardExtras?.sender || lux.noelCard?.from || '')
            : (lux.hero.secondaryName || '');
          const dt = lux.scheduleDate?.mainDate || '2027-12-25';
          return {
            name1: n1,
            name2: n2,
            date: dt,
            title: n2 ? `${n1} & ${n2}` : (lux.cardExtras?.headline || n1),
            invite: lux.letter?.body?.slice(0, 120) || 'You are warmly invited. Tap to open.',
          };
        })()
      : { ...computeIdentityParts(state, false), date: state.date, invite: state.invite };

  const curIdentKey = normalizeIdentityKey(id.name1, id.name2, id.date);
  const occLabel = isSponsalia ? 'Minimalism' : isLuxury && lux ? (lux.category === 'card' ? 'Greeting Card' : lux.category) : (OCCASION_META[state.type]?.label || 'Wedding');

  async function buildAndSaveZip(unlockedHtml, shareUrl = '') {
    let zipEntries = [];
    if (isSponsalia && sponsalia) {
      const zipHtml = await compileExportHtml('zip');
      zipEntries.push({ name: 'index.html', data: zipHtml });
      const bridgeBytes = await fetchUrlBytes('/js/sponsaliaBridge.js');
      if (bridgeBytes) zipEntries.push({ name: 'assets/sponsalia/sponsaliaBridge.js', data: bridgeBytes });
      const seen = new Set(['assets/sponsalia/sponsaliaBridge.js']);
      const extraCssAssets = [];
      const htmlPaths = collectSponsaliaUsedAssets(zipHtml);
      const dec = new TextDecoder();
      const enc = new TextEncoder();
      for (const relPath of htmlPaths) {
        if (seen.has(relPath)) continue;
        seen.add(relPath);
        const bytes = await fetchUrlBytes(`/${relPath}`);
        if (!bytes) continue;
        if (relPath.endsWith('.css')) {
          const cssText = dec.decode(bytes);
          for (const nested of collectSponsaliaAssetsFromCss(cssText)) {
            if (!seen.has(nested)) extraCssAssets.push(nested);
          }
          zipEntries.push({ name: relPath, data: enc.encode(cssText.replace(/\/assets\/sponsalia\//g, '../')) });
        } else {
          zipEntries.push({ name: relPath, data: bytes });
        }
      }
      const uniqueNested = [...new Set(extraCssAssets)].filter((p) => !seen.has(p));
      for (let i = 0; i < uniqueNested.length; i += 12) {
        const chunk = uniqueNested.slice(i, i + 12);
        const loaded = await Promise.all(chunk.map(async (relPath) => {
          seen.add(relPath);
          const bytes = await fetchUrlBytes(`/${relPath}`);
          return bytes ? { name: relPath, data: bytes } : null;
        }));
        for (const item of loaded) {
          if (item) zipEntries.push(item);
        }
      }
    } else if (isLuxury && lux) {
      const manifestsRes = await fetch('/assets/luxury/site-manifests.json');
      const manifests = manifestsRes.ok ? await manifestsRes.json() : {};
      const files = Array.isArray(manifests[lux.templateId]) ? manifests[lux.templateId] : [];
      const bridgeBytes = await fetchUrlBytes('/js/otlBridge.js');
      zipEntries.push({ name: 'index.html', data: unlockedHtml });
      if (bridgeBytes) zipEntries.push({ name: 'otlBridge.js', data: bridgeBytes });

      for (const rel of files) {
        if (!rel || rel === 'index.html') continue;
        const bytes = await fetchUrlBytes(`/assets/luxury/sites/${lux.templateId}/${rel}`);
        if (bytes) zipEntries.push({ name: rel, data: bytes });
      }
      if (!lux.music.useOriginal) {
        if (lux.music.customSrc && lux.music.customSrc.startsWith('data:')) {
          const b64 = lux.music.customSrc.split(',')[1] || '';
          const bin = atob(b64);
          const u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) u8[i] = bin.charCodeAt(i);
          zipEntries.push({ name: 'custom-song.mp3', data: u8 });
        } else {
          const tr = getMusicTrack(lux.music.trackId);
          const ext = tr.file.endsWith('.m4a') ? 'm4a' : 'mp3';
          const bytes = await fetchUrlBytes(`/${tr.file}`);
          if (bytes) zipEntries.push({ name: `custom-song.${ext}`, data: bytes });
        }
      }
    } else {
      const { entries, assetMap } = await collectZipAssets(state);
      const baseHtml = unlockedHtml || (await compileExportHtml('zip', assetMap));
      zipEntries = [{ name: 'index.html', data: baseHtml }, ...entries];
    }

    const icsStr = (isSponsalia ? true : isLuxury ? lux.scheduleDate?.showCalendar !== false : state.calendar) ? buildIcsContent({
      inviteId: isSponsalia ? `sp-${sponsalia.templateId}` : state.inviteId,
      date: id.date,
      time: isSponsalia ? (sponsalia.couple?.weddingTime || '16:30') : isLuxury && lux ? (lux.scheduleDate?.mainTime || '18:00') : state.time,
      timezone: state.timezone || 'UTC',
      title: id.title,
      ceremony: isSponsalia ? (sponsalia.hero?.eyebrow || theme.name) : isLuxury && lux ? (lux.hero?.eyebrow || theme.name) : state.ceremony,
      invite: id.invite,
      venueName: isSponsalia ? (sponsalia.travel?.venues?.[0]?.name || '') : isLuxury && lux ? lux.venue?.name : state.venue.name,
      venueAddr: isSponsalia ? (sponsalia.travel?.venues?.[0]?.address || '') : isLuxury && lux ? lux.venue?.address : state.venue.addr,
      venueMap: isSponsalia ? (sponsalia.travel?.venues?.[0]?.mapUrl || '') : isLuxury && lux ? lux.venue?.mapsLink : state.venue.map,
    }) : '';

    if (icsStr) {
      zipEntries.push({ name: 'invite.ics', data: icsStr });
      zipEntries.push({ name: 'vercel.json', data: JSON.stringify({ headers: [{ source: '/invite.ics', headers: [{ key: 'Content-Type', value: 'text/calendar; charset=utf-8' }, { key: 'Content-Disposition', value: 'inline; filename="invite.ics"' }] }] }, null, 2) });
    }
    zipEntries.push({
      name: 'HOW-TO-PUBLISH.txt',
      data: ['INVITE STUDIO — PUBLISH GUIDE', '===========================', '1. Unzip folder.', '2. Upload to Vercel or Netlify Drop.', shareUrl ? `3. Local Share URL: ${shareUrl}` : ''].filter(Boolean).join('\n'),
    });

    const blob = buildZipBlob(zipEntries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safe = (id.name2 ? `${id.name1}-${id.name2}` : id.name1).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `${safe || 'invitation'}-${isSponsalia && sponsalia ? sponsalia.templateId : isLuxury && lux ? lux.templateId : state.theme}.zip`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function executeUnlockAndZip(receipt) {
    modalBody.innerHTML = `<p style="text-align:center;padding:24px 0;">Generating OG image, unlocking HTML &amp; packaging ZIP...</p>`;
    modalFoot.innerHTML = '';
    try {
      const ogSrc = isSponsalia && sponsalia
        ? (sponsalia.hero?.image || (theme.vetrinaUrl ? `/${theme.vetrinaUrl}` : theme.coverUrl ? `/${theme.coverUrl}` : ''))
        : isLuxury && lux
          ? (lux.og.dataUrl || lux.photos.portraitSrc || `/${lux.og.defaultSrc}`)
          : (state.og.from === 'cover'
              ? (state.cover.blob ? resolvedUrls[state.cover.blob] : state.cover.demo ? `/${state.cover.demo}` : '')
              : (() => { const p = state.photos[Number(state.og.from)]; return p ? (p.blob ? resolvedUrls[p.blob] : p.demo ? `/${p.demo}` : '') : ''; })());

      const { blob: ogBlob } = await generateOgPreview({
        state,
        theme,
        photoUrl: ogSrc,
        identity: isSponsalia && sponsalia
          ? { headline: id.title, eyebrow: sponsalia.hero?.eyebrow || theme.name }
          : isLuxury && lux
            ? { headline: id.title, eyebrow: lux.hero?.eyebrow || theme.name }
            : null,
      });
      if (ogBlob) {
        await fetch('/api/invite/og', {
          method: 'POST',
          headers: { 'Content-Type': 'image/jpeg', 'X-Order': receipt.order_id, 'X-Signature': receipt.signature },
          body: ogBlob,
        });
      }

      let rawHtml = '';
      let serializedAssets = [];
      let luxurySiteId = '';

      if (isSponsalia && sponsalia) {
        rawHtml = await compileExportHtml('hosted');
      } else if (isLuxury && lux) {
        luxurySiteId = lux.templateId;
        rawHtml = await compileExportHtml('zip');
        const bridgeBytes = await fetchUrlBytes('/js/otlBridge.js');
        if (bridgeBytes) serializedAssets.push({ name: 'otlBridge.js', base64: uint8ToBase64(bridgeBytes) });
        if (!lux.music.useOriginal) {
          if (lux.music.customSrc && lux.music.customSrc.startsWith('data:')) {
            serializedAssets.push({ name: 'custom-song.mp3', base64: lux.music.customSrc.split(',')[1] || '' });
          } else {
            const tr = getMusicTrack(lux.music.trackId);
            const ext = tr.file.endsWith('.m4a') ? 'm4a' : 'mp3';
            const bytes = await fetchUrlBytes(`/${tr.file}`);
            if (bytes) serializedAssets.push({ name: `custom-song.${ext}`, base64: uint8ToBase64(bytes) });
          }
        }
      } else {
        const { entries, assetMap } = await collectZipAssets(state);
        rawHtml = await compileExportHtml('zip', assetMap);
        serializedAssets = entries.map((e) => ({ name: e.name, base64: uint8ToBase64(e.data) }));
      }

      const unlockRes = await fetch('/api/invite/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: receipt.order_id,
          payment_id: receipt.payment_id,
          signature: receipt.signature,
          theme: isSponsalia && sponsalia ? sponsalia.themeSlug : isLuxury && lux ? lux.themeSlug : state.theme,
          luxurySiteId,
          html: rawHtml,
          assets: serializedAssets,
          config: { name1: id.name1, name2: id.name2, date: id.date, title: id.title, invite: id.invite },
        }),
      });
      const unlockData = await unlockRes.json();
      if (unlockRes.status === 409) {
        modalBody.innerHTML = `<div class="status-banner err"><strong>Identity Locked (409):</strong> Locked to <strong>${escHtml(unlockData.paid_for)}</strong>. Names/date cannot change after unlock.</div>`;
        modalFoot.innerHTML = `<button type="button" class="btn-outline" id="resetPaidBtn">New invite</button><button type="button" class="btn-primary" id="close409Btn">Close</button>`;
        document.getElementById('resetPaidBtn').onclick = () => { savePaidReceipt(null); closeModal(); openDownloadFlow({ state, lux, isLuxury, compileExportHtml, resolvedUrls, onJumpToWidget }); };
        document.getElementById('close409Btn').onclick = closeModal;
        return;
      }
      if (!unlockRes.ok) throw new Error(unlockData.error || 'Unlock failed');
      await buildAndSaveZip(unlockData.html, unlockData.shareUrl);
      modalBody.innerHTML = `
        <div class="status-banner ok" style="margin-top:0;">${icon('check', 13)} <strong>ZIP Downloaded &amp; Published Live!</strong></div>
        <div class="field" style="margin-top:12px;">
          <label>Live Share URL</label>
          <div style="display:flex;gap:8px;"><input class="inp" readonly value="${escHtml(unlockData.shareUrl)}" /><a class="btn-soft" href="${escHtml(unlockData.shareUrl)}" target="_blank" rel="noopener">Open ↗</a></div>
        </div>
        <div class="insp-card" style="padding:10px;margin-top:10px;">
          <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">Host Your ZIP in 60 Seconds (Vercel / Netlify Drop)</div>
          <img src="/assets/images/vercel-guide.jpg" alt="Guide showing how to drop your invitation ZIP folder onto Vercel" style="width:100%;border-radius:10px;border:1px solid var(--line);" />
        </div>
      `;
      modalFoot.innerHTML = `<button type="button" class="btn-primary" id="doneZipBtn">Done</button>`;
      document.getElementById('doneZipBtn').onclick = closeModal;
    } catch (err) {
      modalBody.innerHTML = `<div class="status-banner err">${escHtml(err.message)}</div>`;
      modalFoot.innerHTML = `<button type="button" class="btn-primary" id="errCloseBtn">Close</button>`;
      document.getElementById('errCloseBtn').onclick = closeModal;
    }
  }

  function renderCheckout() {
    const paid = loadPaidReceipt();
    const isPaidForThis = paid && paid.key === curIdentKey;
    let selectedCc = state.contact.cc || '+91';
    const curCountry = COUNTRY_CODES.find((c) => c.code === selectedCc) || COUNTRY_CODES[0];

    openModal({
      title: 'Export & Publish Invitation',
      sub: isPaidForThis ? 'Receipt verified — free re-download unlocked.' : 'Review details and unlock static ZIP + live share URL.',
      maxWidth: '520px',
      bodyHtml: `
        <table class="summary-tbl">
          <tr><td>Design</td><td>${escHtml(theme.name)} (${isSponsalia ? 'Minimalism · Sponsalia' : isLuxury ? 'Luxury Collection' : escHtml(theme.stageLabel)})</td></tr>
          <tr><td>Category</td><td>${escHtml(occLabel)}</td></tr>
          <tr><td>Headline</td><td>${escHtml(id.title)}</td></tr>
          <tr><td>Main Date</td><td>${escHtml(id.date)}</td></tr>
          <tr><td>Venue</td><td>${escHtml(isSponsalia && sponsalia ? (sponsalia.travel?.venues?.[0]?.name || '—') : isLuxury && lux ? (lux.venue?.name || '—') : (state.venue?.name || '—'))}</td></tr>
        </table>
        ${!isPaidForThis ? `
          <div class="field">
            <label for="chkEmail">Email for Receipt</label>
            <input id="chkEmail" type="email" class="inp" value="${escHtml(state.contact.email || 'host@example.com')}" />
          </div>
          <div class="grid2">
            <div class="field">
              <label>WhatsApp Country</label>
              <div class="cc-wrap" id="ccWrap">
                <button type="button" class="cc-trigger" id="ccTrigger">
                  <span>${curCountry.flag} ${escHtml(curCountry.code)} ${escHtml(curCountry.name)}</span>
                  <span>▾</span>
                </button>
                <div class="cc-dropdown" id="ccDropdown" hidden>
                  <input type="search" class="inp" id="ccSearch" placeholder="Search country..." style="height:32px;margin-bottom:6px;" />
                  <div id="ccList"></div>
                </div>
              </div>
            </div>
            <div class="field">
              <label for="chkPhone">WhatsApp Number <span class="opt">optional</span></label>
              <input id="chkPhone" type="tel" class="inp" value="${escHtml(state.contact.phone || '')}" placeholder="98765 43210" />
            </div>
          </div>
          <div class="field">
            <label for="chkPromo">Promo <span class="opt">FREE / TEST / FREE100 / LAUNCH50 / SAVE100</span></label>
            <div style="display:flex;gap:6px;"><input id="chkPromo" class="inp" value="${escHtml(state.contact.code || '')}" placeholder="FREE" /><button type="button" class="btn-outline btn-sm" id="applyPromoBtn">Apply</button></div>
          </div>
          <div id="promoMsg"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11.5px;color:var(--muted);">
            <span>Identity lock applies to main names &amp; date.</span>
            <span><button type="button" class="btn-link" id="chkTermsBtn" style="background:none;border:0;color:var(--acc-deep);cursor:pointer;font-weight:600;">Terms</button> · <button type="button" class="btn-link" id="chkRefundBtn" style="background:none;border:0;color:var(--acc-deep);cursor:pointer;font-weight:600;">Refunds</button></span>
          </div>
        ` : ''}
      `,
      footHtml: isPaidForThis
        ? `<button type="button" class="btn-outline" id="newPaidBtn">New order</button><button type="button" class="btn-primary" id="reDlBtn"><span>Re-download ZIP</span><span class="btn-circle-ico">${icon('download', 11)}</span></button>`
        : `<button type="button" class="btn-outline" id="chkCancelBtn">Cancel</button><button type="button" class="btn-primary" id="chkContinueBtn"><span>Continue · ₹299 (Sandbox)</span><span class="btn-circle-ico">${icon('arrowUpRight', 11)}</span></button>`,
    });

    if (isPaidForThis) {
      document.getElementById('newPaidBtn').onclick = () => { savePaidReceipt(null); renderCheckout(); };
      document.getElementById('reDlBtn').onclick = () => executeUnlockAndZip(paid);
      return;
    }

    const ccDrop = document.getElementById('ccDropdown');
    const ccList = document.getElementById('ccList');
    const ccSearch = document.getElementById('ccSearch');
    const ccTrigger = document.getElementById('ccTrigger');

    const renderCcList = (q = '') => {
      const clean = q.trim().toLowerCase();
      const filtered = COUNTRY_CODES.filter((c) => !clean || c.name.toLowerCase().includes(clean) || c.code.includes(clean));
      ccList.innerHTML = filtered.map((c) => `<button type="button" class="cc-item" data-cc="${escHtml(c.code)}"><span>${c.flag} ${escHtml(c.name)}</span><strong>${escHtml(c.code)}</strong></button>`).join('');
      ccList.querySelectorAll('[data-cc]').forEach((b) => {
        b.onclick = () => {
          selectedCc = b.dataset.cc;
          state.contact.cc = selectedCc;
          const found = COUNTRY_CODES.find((x) => x.code === selectedCc) || COUNTRY_CODES[0];
          ccTrigger.innerHTML = `<span>${found.flag} ${escHtml(found.code)} ${escHtml(found.name)}</span><span>▾</span>`;
          ccDrop.hidden = true;
        };
      });
    };
    renderCcList();
    ccTrigger.onclick = () => { ccDrop.hidden = !ccDrop.hidden; if (!ccDrop.hidden) ccSearch.focus(); };
    ccSearch.oninput = () => renderCcList(ccSearch.value);

    document.getElementById('chkTermsBtn').onclick = () => openTermsModal(renderCheckout);
    document.getElementById('chkRefundBtn').onclick = () => openRefundModal(renderCheckout);

    let curPrice = 299;
    const contBtn = document.getElementById('chkContinueBtn'), promoInp = document.getElementById('chkPromo'), promoMsg = document.getElementById('promoMsg');
    document.getElementById('applyPromoBtn').onclick = async () => {
      const code = promoInp.value.trim(); state.contact.code = code;
      const res = await fetch('/api/invite/code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name1: id.name1, name2: id.name2, date: id.date }) });
      const data = await res.json();
      if (!res.ok) { promoMsg.innerHTML = `<div class="status-banner err">${escHtml(data.error)}</div>`; return; }
      curPrice = data.price;
      promoMsg.innerHTML = `<div class="status-banner ok">${icon('check', 13)} <span>${escHtml(data.label)} — ₹${data.price}</span></div>`;
      contBtn.innerHTML = curPrice === 0
        ? `<span>Unlock Free &amp; Download ZIP</span><span class="btn-circle-ico">${icon('download', 11)}</span>`
        : `<span>Continue · ₹${curPrice} (Sandbox)</span><span class="btn-circle-ico">${icon('arrowUpRight', 11)}</span>`;
    };
    document.getElementById('chkCancelBtn').onclick = closeModal;
    contBtn.onclick = async () => {
      const email = document.getElementById('chkEmail').value.trim(); state.contact.email = email;
      const phone = document.getElementById('chkPhone').value.trim(); state.contact.phone = phone;
      const code = promoInp.value.trim(); state.contact.code = code;
      const res = await fetch('/api/invite/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, phone, cc: selectedCc, code,
          theme: isSponsalia && sponsalia ? sponsalia.themeSlug : isLuxury && lux ? lux.themeSlug : state.theme,
          type: occLabel,
          name1: id.name1,
          name2: id.name2,
          date: id.date,
        }),
      });
      const data = await res.json();
      if (!res.ok) { promoMsg.innerHTML = `<div class="status-banner err">${escHtml(data.error)}</div>`; return; }
      if (data.free) {
        const receipt = { order_id: data.order_id, payment_id: data.payment_id, signature: data.signature, key: curIdentKey };
        savePaidReceipt(receipt); savePendingOrder(null);
        await executeUnlockAndZip(receipt); return;
      }
      savePendingOrder({ order_id: data.order_id, key: curIdentKey, t: Date.now() });
      modalBody.innerHTML = `<div class="hint-box" style="margin-top:0;"><strong>Sandbox Checkout:</strong> <code>${escHtml(data.order_id)}</code> · ₹${data.amount}</div>`;
      modalFoot.innerHTML = `<button type="button" class="btn-outline" id="sbxCancel">Cancel</button><button type="button" class="btn-primary" id="sbxConfirm"><span>Confirm Payment</span><span class="btn-circle-ico">${icon('check', 11)}</span></button>`;
      document.getElementById('sbxCancel').onclick = closeModal;
      document.getElementById('sbxConfirm').onclick = async () => {
        const st = await (await fetch('/api/invite/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: data.order_id, confirm: true }) })).json();
        if (st.paid) {
          const receipt = { order_id: st.order_id, payment_id: st.payment_id, signature: st.signature, key: curIdentKey };
          savePaidReceipt(receipt); savePendingOrder(null);
          await executeUnlockAndZip(receipt);
        }
      };
    };
  }

  renderCheckout();
}

async function fetchUrlBytes(url) {
  const res = await fetch(url);
  return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
}

function uint8ToBase64(u8) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < u8.length; i += chunk) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function collectZipAssets(state) {
  const entries = [], assetMap = {};
  if (state.cover.blob) {
    const b = await getBlob(state.cover.blob);
    if (b) { entries.push({ name: 'photos/cover.jpg', data: await blobToUint8Array(b) }); assetMap.cover = 'photos/cover.jpg'; }
  } else if (state.cover.demo) {
    const bytes = await fetchUrlBytes(`/${state.cover.demo}`);
    if (bytes) { entries.push({ name: 'photos/cover.jpg', data: bytes }); assetMap.cover = 'photos/cover.jpg'; }
  }
  for (let i = 0; i < (state.photos || []).length; i++) {
    const p = state.photos[i], target = `photos/photo-${i + 1}.jpg`;
    if (p.blob) {
      const b = await getBlob(p.blob);
      if (b) { entries.push({ name: target, data: await blobToUint8Array(b) }); assetMap[`photo_${i}`] = target; }
    } else if (p.demo) {
      const bytes = await fetchUrlBytes(`/${p.demo}`);
      if (bytes) { entries.push({ name: target, data: bytes }); assetMap[`photo_${i}`] = target; }
    }
  }
  if (state.logoMode === 'png' && state.logo) { const b = await getBlob(state.logo); if (b) { entries.push({ name: 'logo.png', data: await blobToUint8Array(b) }); assetMap.logo = 'logo.png'; } }
  if (state.decorBlob) { const b = await getBlob(state.decorBlob); if (b) { entries.push({ name: 'decor.png', data: await blobToUint8Array(b) }); assetMap.decor = 'decor.png'; } }
  if (state.openingMode === 'video' && state.openingVideoBlob) {
    const vb = await getBlob(state.openingVideoBlob); if (vb) { entries.push({ name: 'opening.mp4', data: await blobToUint8Array(vb) }); assetMap.openingVideo = 'opening.mp4'; }
    if (state.openingPosterBlob) { const pb = await getBlob(state.openingPosterBlob); if (pb) { entries.push({ name: 'poster.jpg', data: await blobToUint8Array(pb) }); assetMap.openingPoster = 'poster.jpg'; } }
  }
  if (state.song === 'upload' && state.songBlob) {
    const sb = await getBlob(state.songBlob); if (sb) { entries.push({ name: 'song.m4a', data: await blobToUint8Array(sb) }); assetMap.song = 'song.m4a'; }
  } else {
    const tr = getMusicTrack(state.songId);
    const ext = tr.file.endsWith('.mp3') ? 'mp3' : 'm4a';
    const bytes = await fetchUrlBytes(`/${tr.file}`);
    if (bytes) { entries.push({ name: `song.${ext}`, data: bytes }); assetMap.song = `song.${ext}`; }
  }
  return { entries, assetMap };
}
