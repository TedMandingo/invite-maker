import {
  FONT_CHOICES,
  COLOR_SWATCHES,
  DRESS_SWATCHES,
  PRESET_FUNCTIONS,
  getTheme,
} from './themes.js';
import { MUSIC_TRACKS } from './musicList.js';
import { icon } from './icons.js';
import { escHtml } from './formBuilder.js';
import {
  openModal,
  closeModal,
  openTermsModal,
  openRefundModal,
} from './modals.js';
import {
  putBlob,
  getBlob,
  getBlobObjectUrl,
  blobToUint8Array,
  loadPaidReceipt,
  savePaidReceipt,
} from './storage.js';
import { buildZipBlob } from './zipExport.js';
import { buildIcsContent } from './ics.js';
import {
  BAROQUE_EVENT_TYPES,
  computeBaroqueIdentity,
  validateBaroqueState,
  formatBaroqueTime,
} from './baroqueState.js';
import { normalizeIdentityKey } from './state.js';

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

let previewAudioEl = null;
let previewTimer = null;
let previewPlayingId = null;

function stopBaroqueAudio(onTick = null) {
  if (previewTimer) {
    clearInterval(previewTimer);
    previewTimer = null;
  }
  if (previewAudioEl) {
    previewAudioEl.pause();
    previewAudioEl.src = '';
    previewAudioEl = null;
  }
  previewPlayingId = null;
  if (onTick) onTick(null);
}

async function playBaroqueAudioTrack(musicDraft, onTick = null) {
  stopBaroqueAudio();
  const tr = MUSIC_TRACKS.find((t) => t.id === musicDraft.trackId)
    || MUSIC_TRACKS.find((t) => t.id === 'a-thousand-years')
    || MUSIC_TRACKS[0];
  let src = '';
  if (musicDraft.trackId === 'custom' && musicDraft.songBlob) {
    src = await getBlobObjectUrl(musicDraft.songBlob);
  }
  if (!src) src = musicDraft.customSrc || `./${tr.file.replace(/^\.\//, '')}`;
  const startSec = Math.max(0, Number(musicDraft.startSec) || 0);
  const dur = Math.max(10, Number(musicDraft.duration) || tr.dur || 180);
  const loopEnd = musicDraft.loopLen > 0 ? Math.min(dur, startSec + musicDraft.loopLen) : dur;

  previewPlayingId = musicDraft.trackId;
  const audio = new Audio(src);
  previewAudioEl = audio;
  audio.addEventListener('loadedmetadata', () => {
    try { audio.currentTime = Math.min(startSec, Math.max(0, (audio.duration || dur) - 1)); } catch {}
    audio.play().catch(() => {});
  });
  try { audio.currentTime = startSec; } catch {}
  audio.play().catch(() => {});

  previewTimer = setInterval(() => {
    if (!previewAudioEl) return;
    const pos = previewAudioEl.currentTime || 0;
    if (pos >= loopEnd || previewAudioEl.ended) {
      try {
        previewAudioEl.currentTime = startSec;
        previewAudioEl.play().catch(() => {});
      } catch {}
    }
    if (onTick) onTick(pos);
  }, 120);
}

async function fetchUrlBytes(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

function uint8ToBase64(u8) {
  const bytes = typeof u8 === 'string'
    ? new TextEncoder().encode(u8)
    : (u8 instanceof Uint8Array ? u8 : new Uint8Array(u8));
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function dataUrlToBytes(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith('data:')) return null;
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return null;
  const meta = dataUrl.slice(5, comma);
  const body = dataUrl.slice(comma + 1);
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  const ext = meta.includes('png') ? 'png' : meta.includes('webp') ? 'webp' : 'jpg';
  return { bytes, ext };
}

/* 1. BAROQUE FONT & COLOUR PICKER MODAL */
export function openBaroqueFontModal(bq, targetKey, onApply) {
  const theme = getTheme(bq.themeSlug);
  const style = bq[targetKey] || { font: '', bold: false, italic: false, color: '' };
  const draft = { ...style };
  const id = computeBaroqueIdentity(bq, true);
  const sampleText = targetKey === 'parentsStyle'
    ? (id.par1 || 'Mr. & Mrs. Sharma')
    : id.headline;

  const bodyEl = document.getElementById('modalBody');
  const footEl = document.getElementById('modalFoot');

  openModal({
    title: targetKey === 'parentsStyle' ? 'Parents text style' : 'Names font & colour',
    sub: 'Applies directly to Baroque invitation typography.',
    bodyHtml: `
      <div id="bqFontLiveBox" class="bq-font-preview-box">${escHtml(sampleText)}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" id="bqMfBold" class="btn-fmt bold ${draft.bold ? 'active' : ''}">B</button>
          <button type="button" id="bqMfItalic" class="btn-fmt italic ${draft.italic ? 'active' : ''}">I</button>
        </div>
        <div class="swatch-row">
          ${COLOR_SWATCHES.map((sw) => `
            <button type="button" class="bq-swatch ${sw.reset ? 'reset-swatch' : ''} ${draft.color === sw.value ? 'active' : ''}"
              data-bq-sw="${escHtml(sw.value)}"
              title="${escHtml(sw.label)}"
              style="${sw.value ? `background:${escHtml(sw.value)};` : ''}"></button>
          `).join('')}
          <label class="bq-swatch conic" title="Custom colour" style="overflow:hidden;">
            <input type="color" id="bqMfCustomColor" value="${escHtml(draft.color || theme.ink || '#2d2422')}" style="opacity:0;width:100%;height:100%;cursor:pointer;" />
          </label>
        </div>
      </div>
      <div class="font-grid" style="margin-top:10px;">
        ${FONT_CHOICES.map((f) => `
          <button type="button" class="font-opt ${draft.font === f.value ? 'active' : ''}" data-bq-fopt="${escHtml(f.value)}" style="font-family:${f.value || theme.fontDisplay};">
            <span>${escHtml(f.label)}</span>
          </button>
        `).join('')}
      </div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="bqMfCancel">Cancel</button>
      <button type="button" class="btn-primary" id="bqMfSave">Apply</button>
    `,
  });

  const liveBox = bodyEl.querySelector('#bqFontLiveBox');
  const syncPreview = () => {
    liveBox.style.fontFamily = draft.font || theme.fontDisplay;
    liveBox.style.fontWeight = draft.bold ? '700' : '500';
    liveBox.style.fontStyle = draft.italic ? 'italic' : 'normal';
    liveBox.style.color = draft.color || theme.ink || '#2d2422';
    liveBox.style.background = draft.color === '#ffffff' ? '#261820' : '';
  };
  syncPreview();

  bodyEl.querySelector('#bqMfBold').onclick = (e) => {
    draft.bold = !draft.bold;
    e.currentTarget.classList.toggle('active', draft.bold);
    syncPreview();
  };
  bodyEl.querySelector('#bqMfItalic').onclick = (e) => {
    draft.italic = !draft.italic;
    e.currentTarget.classList.toggle('active', draft.italic);
    syncPreview();
  };
  bodyEl.querySelectorAll('[data-bq-sw]').forEach((btn) => {
    btn.onclick = () => {
      draft.color = btn.dataset.bqSw;
      bodyEl.querySelectorAll('[data-bq-sw]').forEach((b) => b.classList.toggle('active', b === btn));
      syncPreview();
    };
  });
  bodyEl.querySelector('#bqMfCustomColor').oninput = (e) => {
    draft.color = e.target.value;
    bodyEl.querySelectorAll('[data-bq-sw]').forEach((b) => b.classList.remove('active'));
    syncPreview();
  };
  bodyEl.querySelectorAll('[data-bq-fopt]').forEach((btn) => {
    btn.onclick = () => {
      draft.font = btn.dataset.bqFopt;
      bodyEl.querySelectorAll('[data-bq-fopt]').forEach((b) => b.classList.toggle('active', b === btn));
      syncPreview();
    };
  });

  footEl.querySelector('#bqMfCancel').onclick = closeModal;
  footEl.querySelector('#bqMfSave').onclick = () => {
    bq[targetKey] = { ...draft };
    closeModal();
    onApply();
  };
}

/* 2. BAROQUE DRESS CODE MODAL */
export function openBaroqueDressModal(bq, fnIdx, onApply) {
  const fn = bq.functions[fnIdx];
  if (!fn) return;
  const draft = fn.dressCode ? { ...fn.dressCode } : { label: '', color: '#f5b82e' };
  const bodyEl = document.getElementById('modalBody');
  const footEl = document.getElementById('modalFoot');

  openModal({
    title: `${fn.emo} ${fn.name} · Dress code`,
    sub: 'Pick a dress theme & colour swatch.',
    bodyHtml: `
      <div class="field">
        <label class="lbl" for="bqMdLabel">Dress code theme</label>
        <input id="bqMdLabel" class="inp" value="${escHtml(draft.label)}" placeholder="e.g. Shades of Yellow, Pastel Ethnic" />
      </div>
      <div class="field">
        <span class="lbl">Colour swatch</span>
        <div class="swatch-row">
          ${DRESS_SWATCHES.map((s) => `
            <button type="button" class="bq-swatch ${draft.color.toLowerCase() === s.c1.toLowerCase() ? 'active' : ''}" data-bq-dc="${escHtml(s.c1)}" data-bq-dc-name="${escHtml(s.name)}" title="${escHtml(s.name)}" style="background:${escHtml(s.c1)};"></button>
          `).join('')}
          <label class="bq-swatch conic" title="Custom colour" style="overflow:hidden;">
            <input type="color" id="bqMdCustom" value="${escHtml(draft.color)}" style="opacity:0;width:100%;height:100%;cursor:pointer;" />
          </label>
        </div>
      </div>
    `,
    footHtml: `
      ${fn.dressCode ? '<button type="button" class="btn-link danger" id="bqMdRm" style="margin-right:auto;">Remove dress code</button>' : ''}
      <button type="button" class="btn-outline" id="bqMdCancel">Cancel</button>
      <button type="button" class="btn-primary" id="bqMdSave">Save</button>
    `,
  });

  const inpLabel = bodyEl.querySelector('#bqMdLabel');
  bodyEl.querySelectorAll('[data-bq-dc]').forEach((btn) => {
    btn.onclick = () => {
      draft.color = btn.dataset.bqDc;
      if (!inpLabel.value.trim()) inpLabel.value = btn.dataset.bqDcName;
      bodyEl.querySelectorAll('[data-bq-dc]').forEach((b) => b.classList.toggle('active', b === btn));
    };
  });
  bodyEl.querySelector('#bqMdCustom').oninput = (e) => {
    draft.color = e.target.value;
    bodyEl.querySelectorAll('[data-bq-dc]').forEach((b) => b.classList.remove('active'));
  };
  footEl.querySelector('#bqMdRm')?.addEventListener('click', () => {
    fn.dressCode = null;
    closeModal();
    onApply();
  });
  footEl.querySelector('#bqMdCancel').onclick = closeModal;
  footEl.querySelector('#bqMdSave').onclick = () => {
    fn.dressCode = { label: inpLabel.value.trim() || 'Festive Attire', color: draft.color };
    closeModal();
    onApply();
  };
}

/* 3. BAROQUE ADD FUNCTION PRESET MODAL */
export function openBaroqueAddFunctionModal(bq, onApply) {
  const existingIds = new Set((bq.functions || []).map((f) => f.id));
  const bodyEl = document.getElementById('modalBody');

  openModal({
    title: 'Add function',
    sub: 'Pick a ceremony or create your own.',
    bodyHtml: `
      <div class="preset-grid">
        ${PRESET_FUNCTIONS.map((p) => {
          const added = existingIds.has(p.id);
          return `
            <button type="button" class="preset-btn" data-bq-preset="${escHtml(p.id)}" ${added ? 'disabled' : ''}>
              <span>${p.emo} ${escHtml(p.name)}</span>
              ${added ? '<span class="fn-added-tag">Added</span>' : ''}
            </button>
          `;
        }).join('')}
        <button type="button" class="preset-btn" id="bqBtnCustomFn" style="grid-column:1 / -1;justify-content:center;border-style:dashed;color:var(--acc);">
          ✚ Custom function
        </button>
      </div>
      <div id="bqCustomFnWrap" hidden style="display:none;gap:8px;flex-direction:column;padding-top:10px;">
        <div class="grid2">
          <div class="field">
            <label class="lbl" for="bqCfEmo">Emoji</label>
            <input id="bqCfEmo" class="inp" value="🎉" maxlength="4" />
          </div>
          <div class="field">
            <label class="lbl" for="bqCfName">Function name</label>
            <input id="bqCfName" class="inp" placeholder="e.g. Sufi Night" />
          </div>
        </div>
        <button type="button" id="bqCfAddBtn" class="btn-primary" style="justify-content:center;">Add custom function</button>
      </div>
    `,
    footHtml: '<button type="button" class="btn-outline" id="bqFnClose">Close</button>',
  });

  bodyEl.querySelectorAll('[data-bq-preset]').forEach((btn) => {
    btn.onclick = () => {
      const p = PRESET_FUNCTIONS.find((x) => x.id === btn.dataset.bqPreset);
      if (!p) return;
      bq.functions.push({ id: p.id, emo: p.emo, name: p.name, date: '', time: '', venue: '', dressCode: null });
      closeModal();
      onApply();
    };
  });

  const customWrap = bodyEl.querySelector('#bqCustomFnWrap');
  bodyEl.querySelector('#bqBtnCustomFn').onclick = () => {
    customWrap.hidden = false;
    customWrap.style.display = 'flex';
    bodyEl.querySelector('#bqCfName').focus();
  };
  bodyEl.querySelector('#bqCfAddBtn').onclick = () => {
    const name = bodyEl.querySelector('#bqCfName').value.trim();
    const emo = bodyEl.querySelector('#bqCfEmo').value.trim() || '🎉';
    if (!name) return;
    bq.functions.push({ id: `custom-${Date.now()}`, emo, name, date: '', time: '', venue: '', dressCode: null });
    closeModal();
    onApply();
  };
  document.getElementById('bqFnClose').onclick = closeModal;
}

/* 4. BAROQUE 3:4 GALLERY PHOTO CROPPER MODAL */
export async function openBaroquePhotoCropModal(bq, photoIdx, onApply) {
  const photo = bq.photos[photoIdx];
  if (!photo) return;
  const imgUrl = photo.blob ? await getBlobObjectUrl(photo.blob) : photo.src;
  const draft = { x: photo.x || 0, y: photo.y || 0, scale: photo.scale || 1, adjusting: true };
  const bodyEl = document.getElementById('modalBody');
  const footEl = document.getElementById('modalFoot');

  openModal({
    title: 'Adjust photo (3:4)',
    sub: 'Drag to reposition, scroll to zoom inside the 3:4 portrait frame.',
    bodyHtml: `
      <div class="crop-stage adjusting" id="bqGalCropStage">
        <img src="${escHtml(imgUrl)}" alt="Crop preview" style="transform:translate(${draft.x}px, ${draft.y}px) scale(${draft.scale});object-fit:cover;width:100%;height:100%;" />
        <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
      </div>
      <div style="display:flex;justify-content:center;gap:10px;margin-top:8px;">
        <button type="button" id="bqGcAdjBtn" class="btn-soft btn-sm btn-adjust-done">Done adjusting</button>
        <button type="button" id="bqGcResetBtn" class="btn-outline btn-sm">Reset</button>
      </div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="bqGcCancel">Cancel</button>
      <button type="button" class="btn-primary" id="bqGcSave">Save</button>
    `,
  });

  const stage = bodyEl.querySelector('#bqGalCropStage');
  const img = stage.querySelector('img');
  const adjBtn = bodyEl.querySelector('#bqGcAdjBtn');
  const syncImg = () => {
    img.style.transform = `translate(${draft.x}px, ${draft.y}px) scale(${draft.scale})`;
  };

  adjBtn.onclick = () => {
    draft.adjusting = !draft.adjusting;
    stage.classList.toggle('adjusting', draft.adjusting);
    adjBtn.classList.toggle('btn-adjust-done', draft.adjusting);
    adjBtn.textContent = draft.adjusting ? 'Done adjusting' : '✋ Adjust photo';
  };

  let dragging = false;
  let sx = 0;
  let sy = 0;
  let ox = 0;
  let oy = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (!draft.adjusting) return;
    dragging = true;
    sx = e.clientX;
    sy = e.clientY;
    ox = draft.x;
    oy = draft.y;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    draft.x = Math.max(-120, Math.min(120, ox + (e.clientX - sx)));
    draft.y = Math.max(-150, Math.min(150, oy + (e.clientY - sy)));
    syncImg();
  });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('wheel', (e) => {
    if (!draft.adjusting) return;
    e.preventDefault();
    const d = e.deltaY < 0 ? 0.08 : -0.08;
    draft.scale = Math.max(1, Math.min(2.6, +(draft.scale + d).toFixed(2)));
    syncImg();
  }, { passive: false });

  bodyEl.querySelector('#bqGcResetBtn').onclick = () => {
    draft.x = 0;
    draft.y = 0;
    draft.scale = 1;
    syncImg();
  };
  footEl.querySelector('#bqGcCancel').onclick = closeModal;
  footEl.querySelector('#bqGcSave').onclick = () => {
    photo.x = draft.x;
    photo.y = draft.y;
    photo.scale = draft.scale;
    closeModal();
    onApply();
  };
}

/* 5. BAROQUE MUSIC PICKER & WAVEFORM TRIM MODALS */
export function openBaroqueMusicModal(bq, onApply) {
  const draft = { ...bq.music };
  // Order invite-maker 25 tracks first (id === 'design' + mp3s), followed by studio extras
  const sortedTracks = [
    ...MUSIC_TRACKS.filter((t) => t.id === 'design' || t.file.endsWith('.mp3')),
    ...MUSIC_TRACKS.filter((t) => t.id !== 'design' && !t.file.endsWith('.mp3')),
  ];

  const renderBody = () => {
    const bodyEl = document.getElementById('modalBody');
    const footEl = document.getElementById('modalFoot');

    openModal({
      title: 'Music',
      bodyHtml: `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);">SELECT SONG</span>
          <label class="btn-soft btn-sm" style="cursor:pointer;">
            <span>⬆ Upload MP3</span>
            <input type="file" accept="audio/*" id="bqMmUpload" hidden />
          </label>
        </div>
        <div class="track-list" style="max-height:310px;overflow-y:auto;">
          ${draft.songBlob || draft.customSrc ? `
            <div class="track-row ${draft.trackId === 'custom' ? 'active' : ''}" data-bq-tr="custom">
              <button type="button" class="track-play" data-bq-play="custom">▶</button>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:700;">${escHtml(draft.title)}</div>
                <div style="font-size:11.5px;color:var(--muted);">Uploaded MP3 · ${formatBaroqueTime(draft.duration)}</div>
              </div>
              ${draft.trackId === 'custom' ? '<span class="track-check">✓</span>' : ''}
            </div>
          ` : ''}
          ${sortedTracks.map((t) => {
            const active = draft.trackId === t.id;
            return `
              <div class="track-row ${active ? 'active' : ''}" data-bq-tr="${escHtml(t.id)}">
                <button type="button" class="track-play" data-bq-play="${escHtml(t.id)}" aria-label="Preview ${escHtml(t.title)}">▶</button>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(t.title)}</div>
                  <div style="font-size:11.5px;color:var(--muted);">${escHtml(t.artist)} · ${formatBaroqueTime(t.dur || t.duration)}</div>
                </div>
                ${active ? '<span class="track-check">✓</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
        <p style="margin:8px 0 0;font-size:11px;color:var(--muted);text-align:center;">
          Songs belong to their artists and labels. For personal, non-commercial invitations only.
          <button type="button" id="bqMmTermsLink" class="btn-link" style="font-size:11px;text-decoration:underline;">Terms</button>
        </p>
      `,
      footHtml: `
        <button type="button" class="btn-outline" id="bqMmTrim" style="flex:1;">✂ Trim</button>
        <button type="button" class="btn-primary" id="bqMmSubmit" style="flex:2;">Submit</button>
      `,
      onClose: () => stopBaroqueAudio(),
    });

    bodyEl.querySelectorAll('[data-bq-tr]').forEach((row) => {
      row.onclick = (e) => {
        if (e.target.closest('[data-bq-play]')) return;
        const id = row.dataset.bqTr;
        if (id !== 'custom') {
          const t = MUSIC_TRACKS.find((x) => x.id === id);
          if (t) {
            draft.trackId = t.id;
            draft.title = t.title;
            draft.artist = t.artist;
            draft.duration = t.dur || t.duration || 180;
            draft.customSrc = '';
            draft.songBlob = null;
            draft.startSec = Math.min(draft.startSec || 0, Math.max(0, draft.duration - 15));
          }
        }
        renderBody();
      };
    });

    bodyEl.querySelectorAll('[data-bq-play]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.bqPlay;
        if (previewPlayingId === id) {
          stopBaroqueAudio();
          btn.textContent = '▶';
          return;
        }
        bodyEl.querySelectorAll('[data-bq-play]').forEach((b) => { b.textContent = '▶'; });
        btn.textContent = '⏸';
        const t = MUSIC_TRACKS.find((x) => x.id === id);
        playBaroqueAudioTrack({
          ...draft,
          trackId: id,
          duration: t ? (t.dur || t.duration) : draft.duration,
          customSrc: id === 'custom' ? draft.customSrc : '',
          songBlob: id === 'custom' ? draft.songBlob : null,
          startSec: t ? (t.hook || 0) : 0,
        });
      };
    });

    bodyEl.querySelector('#bqMmUpload').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const key = `bq-song-${Date.now()}`;
      await putBlob(key, file);
      const url = await getBlobObjectUrl(key);
      const a = new Audio(url);
      a.addEventListener('loadedmetadata', () => {
        draft.trackId = 'custom';
        draft.title = file.name.replace(/\.[^.]+$/, '');
        draft.artist = 'Custom upload';
        draft.duration = Math.max(15, Math.round(a.duration || 60));
        draft.songBlob = key;
        draft.customSrc = '';
        draft.startSec = 0;
        renderBody();
      });
      a.addEventListener('error', () => {
        draft.trackId = 'custom';
        draft.title = file.name;
        draft.artist = 'Custom upload';
        draft.duration = 90;
        draft.songBlob = key;
        draft.startSec = 0;
        renderBody();
      });
    };

    bodyEl.querySelector('#bqMmTermsLink').onclick = () => openTermsModal(() => renderBody());
    footEl.querySelector('#bqMmTrim').onclick = () => openBaroqueTrimModal(bq, draft, onApply);
    footEl.querySelector('#bqMmSubmit').onclick = () => {
      stopBaroqueAudio();
      bq.music = { ...draft };
      closeModal();
      onApply();
    };
  };

  renderBody();
}

export function openBaroqueTrimModal(bq, draft, onApply) {
  const dur = Math.max(15, draft.duration || 180);
  const lengths = [15, 30, 45, 60, 0];
  const bodyEl = document.getElementById('modalBody');
  const footEl = document.getElementById('modalFoot');

  openModal({
    title: 'Trim song',
    bodyHtml: `
      <div class="bq-trim-head">
        <div class="bq-disc" id="bqTrimDisc">♪</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:14px;font-weight:700;">${escHtml(draft.title)}</div>
          <div style="font-size:12px;color:var(--muted);">${escHtml(draft.artist)} · <button type="button" id="bqTrimChange" class="btn-link" style="font-size:12px;">Change</button></div>
        </div>
        <button type="button" id="bqTrimPlay" class="btn-soft btn-sm">▶ Play</button>
      </div>
      <div class="wv2" id="bqTrimWaveBox">
        <canvas id="bqTrimCanvas" width="460" height="82"></canvas>
        <div class="win" id="bqTrimWin"></div>
        <div class="wph" id="bqTrimPh" style="left:0;"></div>
      </div>
      <div id="bqTrimReadout" style="font-size:12.5px;font-weight:700;color:var(--ink);text-align:center;margin:8px 0;"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span class="lbl">Loop length</span>
        <div class="dur-pills">
          ${lengths.map((len) => `
            <button type="button" class="dur-pill ${draft.loopLen === len ? 'active' : ''}" data-bq-llen="${len}">
              ${len === 0 ? 'Full' : `${len}s`}
            </button>
          `).join('')}
        </div>
      </div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="bqTrBack">Back</button>
      <button type="button" class="btn-primary" id="bqTrDone">Save trim</button>
    `,
    onClose: () => stopBaroqueAudio(),
  });

  const canvas = bodyEl.querySelector('#bqTrimCanvas');
  const ctx = canvas.getContext('2d');
  const bars = 68;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const seed = (draft.title || 'S').split('').reduce((acc, c) => acc + c.charCodeAt(0), 7);
  for (let i = 0; i < bars; i += 1) {
    const h = 14 + Math.abs(Math.sin(i * 0.42 + seed) * Math.cos(i * 0.19)) * 52;
    const x = i * (canvas.width / bars) + 2;
    const y = (canvas.height - h) / 2;
    ctx.fillStyle = '#c5a4b0';
    ctx.fillRect(x, y, 4, h);
  }

  const winEl = bodyEl.querySelector('#bqTrimWin');
  const phEl = bodyEl.querySelector('#bqTrimPh');
  const readoutEl = bodyEl.querySelector('#bqTrimReadout');
  const waveBox = bodyEl.querySelector('#bqTrimWaveBox');
  const discEl = bodyEl.querySelector('#bqTrimDisc');
  const playBtn = bodyEl.querySelector('#bqTrimPlay');

  const syncWindow = (playPos = null) => {
    const maxStart = Math.max(0, dur - (draft.loopLen > 0 ? draft.loopLen : 10));
    draft.startSec = Math.max(0, Math.min(maxStart, Math.round(draft.startSec || 0)));
    const endSec = draft.loopLen > 0 ? Math.min(dur, draft.startSec + draft.loopLen) : dur;
    winEl.style.left = `${(draft.startSec / dur) * 100}%`;
    winEl.style.width = `${Math.max(4, ((endSec - draft.startSec) / dur) * 100)}%`;
    phEl.style.left = `${((playPos ?? draft.startSec) / dur) * 100}%`;
    const rangeTxt = draft.loopLen > 0
      ? `${formatBaroqueTime(draft.startSec)} to ${formatBaroqueTime(endSec)}, repeats`
      : `${formatBaroqueTime(draft.startSec)} to the end, repeats`;
    readoutEl.textContent = `${rangeTxt} · ${formatBaroqueTime(dur)}`;
  };
  syncWindow();

  let dragging = false;
  const scrub = (cx) => {
    const r = waveBox.getBoundingClientRect();
    draft.startSec = Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * dur);
    syncWindow();
  };
  waveBox.addEventListener('pointerdown', (e) => { dragging = true; scrub(e.clientX); waveBox.setPointerCapture(e.pointerId); });
  waveBox.addEventListener('pointermove', (e) => { if (dragging) scrub(e.clientX); });
  waveBox.addEventListener('pointerup', () => { dragging = false; });

  bodyEl.querySelectorAll('[data-bq-llen]').forEach((btn) => {
    btn.onclick = () => {
      draft.loopLen = Number(btn.dataset.bqLlen);
      bodyEl.querySelectorAll('[data-bq-llen]').forEach((b) => b.classList.toggle('active', b === btn));
      syncWindow();
    };
  });

  playBtn.onclick = () => {
    if (previewPlayingId) {
      stopBaroqueAudio();
      discEl.classList.remove('spin');
      playBtn.textContent = '▶ Play';
      return;
    }
    discEl.classList.add('spin');
    playBtn.textContent = '■ Stop';
    playBaroqueAudioTrack(draft, (pos) => {
      if (pos === null) {
        discEl.classList.remove('spin');
        playBtn.textContent = '▶ Play';
        return;
      }
      syncWindow(pos);
    });
  };

  bodyEl.querySelector('#bqTrimChange').onclick = () => { bq.music = { ...draft }; openBaroqueMusicModal(bq, onApply); };
  footEl.querySelector('#bqTrBack').onclick = () => { bq.music = { ...draft }; openBaroqueMusicModal(bq, onApply); };
  footEl.querySelector('#bqTrDone').onclick = () => { stopBaroqueAudio(); bq.music = { ...draft }; closeModal(); onApply(); };
}

/* 6. BAROQUE WHATSAPP OG LINK PREVIEW MODAL */
export async function openBaroqueOgModal(bq, onApply) {
  const draft = { ...bq.og, adjusting: false };
  const sources = [];
  if (bq.og?.defaultSrc) sources.push({ id: 'p6', label: 'Default card', src: bq.og.defaultSrc });
  if (bq.cover?.src || bq.cover?.blob) {
    sources.push({ id: 'cover', label: 'Cover', src: bq.cover.blob ? await getBlobObjectUrl(bq.cover.blob) : bq.cover.src });
  }
  for (let i = 0; i < (bq.photos || []).length; i += 1) {
    const p = bq.photos[i];
    sources.push({ id: p.id, label: `Photo ${i + 1}`, src: p.blob ? await getBlobObjectUrl(p.blob) : p.src });
  }

  const id = computeBaroqueIdentity(bq, true);
  const bodyEl = document.getElementById('modalBody');
  const footEl = document.getElementById('modalFoot');

  openModal({
    title: 'WhatsApp link preview',
    sub: 'This 1200×630 card appears when you share your link on WhatsApp.',
    bodyHtml: `
      <div class="wa-bubble">
        <div class="wa-og-wrap" id="bqOgStage">
          <canvas id="bqOgCanvas" width="600" height="315"></canvas>
          <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="wa-og-meta">
          <div class="wa-og-title">${escHtml(id.headline)} · ${escHtml(bq.openingTitle || 'You are invited')}</div>
          <div class="wa-og-desc">${escHtml(bq.invitationLine || 'Tap to open your digital invitation')}</div>
        </div>
      </div>
      <div class="field" style="margin-top:10px;">
        <span class="lbl">Photo source</span>
        <div class="seg" style="flex-wrap:wrap;">
          ${sources.map((s) => `
            <button type="button" class="seg-btn ${draft.source === s.id ? 'active' : ''}" data-bq-ogsrc="${escHtml(s.id)}">${escHtml(s.label)}</button>
          `).join('')}
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <button type="button" id="bqOgAdjBtn" class="btn-soft btn-sm">✋ Adjust photo</button>
        <label class="chk-row" style="margin-top:0;">
          <input type="checkbox" id="bqOgShowNames" ${draft.showNames !== false ? 'checked' : ''} />
          <span>Show the names on the photo</span>
        </label>
      </div>
    `,
    footHtml: `
      <button type="button" class="btn-outline" id="bqOgCancel">Cancel</button>
      <button type="button" class="btn-primary" id="bqOgSave">Save link photo</button>
    `,
  });

  const canvas = bodyEl.querySelector('#bqOgCanvas');
  const ctx = canvas.getContext('2d');
  const stage = bodyEl.querySelector('#bqOgStage');
  const adjBtn = bodyEl.querySelector('#bqOgAdjBtn');
  const theme = getTheme(bq.themeSlug);

  const drawOg = () => {
    const chosen = sources.find((s) => s.id === draft.source) || sources[0];
    ctx.fillStyle = theme.accent2 || '#6e162f';
    ctx.fillRect(0, 0, 600, 315);
    const finishOverlay = () => {
      const grad = ctx.createLinearGradient(0, 120, 0, 315);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(18,8,12,0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 315);
      if (draft.showNames !== false) {
        ctx.fillStyle = '#f5deb3';
        ctx.font = '600 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((bq.openingTitle || 'YOU ARE INVITED').toUpperCase(), 300, 232);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 34px "Playfair Display", Georgia, serif';
        ctx.fillText(id.headline, 300, 274);
      }
    };
    if (!chosen) { finishOverlay(); return; }
    const img = new Image();
    img.onload = () => {
      ctx.save();
      const baseScale = Math.max(600 / img.width, 315 / img.height) * (draft.scale || 1);
      const w = img.width * baseScale;
      const h = img.height * baseScale;
      ctx.drawImage(img, (600 - w) / 2 + (draft.x || 0), (315 - h) / 2 + (draft.y || 0), w, h);
      ctx.restore();
      finishOverlay();
    };
    img.src = chosen.src;
  };
  drawOg();

  bodyEl.querySelectorAll('[data-bq-ogsrc]').forEach((btn) => {
    btn.onclick = () => {
      draft.source = btn.dataset.bqOgsrc;
      draft.x = 0;
      draft.y = 0;
      draft.scale = 1;
      bodyEl.querySelectorAll('[data-bq-ogsrc]').forEach((b) => b.classList.toggle('active', b === btn));
      drawOg();
    };
  });
  bodyEl.querySelector('#bqOgShowNames').onchange = (e) => { draft.showNames = e.target.checked; drawOg(); };
  adjBtn.onclick = () => {
    draft.adjusting = !draft.adjusting;
    stage.classList.toggle('adjusting', draft.adjusting);
    adjBtn.classList.toggle('btn-adjust-done', draft.adjusting);
    adjBtn.textContent = draft.adjusting ? 'Done adjusting' : '✋ Adjust photo';
  };

  let drag = false;
  let sx = 0;
  let sy = 0;
  let ox = 0;
  let oy = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (!draft.adjusting) return;
    drag = true; sx = e.clientX; sy = e.clientY; ox = draft.x || 0; oy = draft.y || 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    draft.x = Math.max(-200, Math.min(200, ox + (e.clientX - sx) * 1.6));
    draft.y = Math.max(-160, Math.min(160, oy + (e.clientY - sy) * 1.6));
    drawOg();
  });
  stage.addEventListener('pointerup', () => { drag = false; });
  stage.addEventListener('wheel', (e) => {
    if (!draft.adjusting) return;
    e.preventDefault();
    const d = e.deltaY < 0 ? 0.08 : -0.08;
    draft.scale = Math.max(1, Math.min(2.6, +((draft.scale || 1) + d).toFixed(2)));
    drawOg();
  }, { passive: false });

  footEl.querySelector('#bqOgCancel').onclick = closeModal;
  footEl.querySelector('#bqOgSave').onclick = () => {
    try { draft.dataUrl = canvas.toDataURL('image/jpeg', 0.88); } catch { draft.dataUrl = ''; }
    bq.og = { ...draft, adjusting: false };
    closeModal();
    onApply();
  };
}

async function collectBaroqueFontSubset(bq, pushEntry) {
  const theme = getTheme(bq.themeSlug);
  const extractFam = (s) => {
    const m = String(s || '').match(/["']([^"']+)["']/) || String(s || '').split(',')[0];
    return Array.isArray(m) ? m[1] : String(m || '').trim();
  };
  const wanted = new Set(
    [
      extractFam(theme.fontDisplay),
      extractFam(theme.fontScript),
      extractFam(theme.fontBody),
      extractFam(bq.namesStyle?.font),
      extractFam(bq.parentsStyle?.font),
    ].filter(Boolean)
  );
  if (!wanted.size) return '';

  const sheets = await Promise.all(
    ['/assets/fonts/studio-fonts.css', '/assets/fonts/ui-fonts.css', '/assets/fonts/baroque-fonts.css'].map(async (u) => {
      try {
        const res = await fetch(u);
        return res.ok ? await res.text() : '';
      } catch {
        return '';
      }
    })
  );

  const selectedBlocks = [];
  const neededWoffs = new Set();
  for (const cssText of sheets) {
    for (const block of cssText.matchAll(/@font-face\s*\{[^}]+\}/g)) {
      const rule = block[0];
      const fm = rule.match(/font-family:\s*['"]([^'"]+)['"]/i);
      if (fm && wanted.has(fm[1])) {
        selectedBlocks.push(rule);
        for (const wm of rule.matchAll(/url\(([^)]+\.woff2)\)/g)) {
          neededWoffs.add(wm[1].replace(/['"]/g, '').trim());
        }
      }
    }
  }
  if (!selectedBlocks.length) return '';

  await Promise.all(
    [...neededWoffs].map(async (wf) => {
      const cleanName = wf.split('/').pop();
      const bytes = await fetchUrlBytes(`/assets/fonts/${cleanName}`);
      if (bytes) pushEntry(`fonts/${cleanName}`, bytes);
    })
  );
  pushEntry('fonts/baroque-bundle.css', new TextEncoder().encode(selectedBlocks.join('\n')));
  return './fonts/baroque-bundle.css';
}

/* 7. BAROQUE VALIDATION, CHECKOUT, LIVE PUBLISH & ZIP EXPORT */
async function collectBaroqueZipAssets(bq) {
  const entries = [];
  const assetMap = {};
  const addedPaths = new Set();

  const pushEntry = (name, data) => {
    if (!name || !data || addedPaths.has(name)) return;
    addedPaths.add(name);
    entries.push({ name, data });
  };

  const fontCss = await collectBaroqueFontSubset(bq, pushEntry);
  if (fontCss) assetMap.fontCss = fontCss;

  // Bundle default p1..p6 samples so template fallbacks never 404 offline
  for (let n = 1; n <= 6; n += 1) {
    const bytes = await fetchUrlBytes(`/assets/images/photos/p${n}.jpg`);
    if (bytes) pushEntry(`photos/p${n}.jpg`, bytes);
  }

  if (bq.cover?.blob) {
    const b = await getBlob(bq.cover.blob);
    if (b) { pushEntry('assets/cover.jpg', await blobToUint8Array(b)); assetMap.cover = './assets/cover.jpg'; }
  } else if (bq.cover?.src?.startsWith('data:')) {
    const d = dataUrlToBytes(bq.cover.src);
    if (d) { pushEntry(`assets/cover.${d.ext}`, d.bytes); assetMap.cover = `./assets/cover.${d.ext}`; }
  }

  if (bq.logoMode === 'custom' && bq.customLogoBlob) {
    const b = await getBlob(bq.customLogoBlob);
    if (b) { pushEntry('assets/logo.png', await blobToUint8Array(b)); assetMap.logo = './assets/logo.png'; }
  }

  for (let i = 0; i < (bq.photos || []).length; i += 1) {
    const p = bq.photos[i];
    if (p.blob) {
      const b = await getBlob(p.blob);
      if (b) { pushEntry(`assets/photo-${i + 1}.jpg`, await blobToUint8Array(b)); assetMap[`photo_${i}`] = `./assets/photo-${i + 1}.jpg`; }
    } else if (p.src?.startsWith('data:')) {
      const d = dataUrlToBytes(p.src);
      if (d) { pushEntry(`assets/photo-${i + 1}.${d.ext}`, d.bytes); assetMap[`photo_${i}`] = `./assets/photo-${i + 1}.${d.ext}`; }
    }
  }

  if (bq.og?.dataUrl?.startsWith('data:')) {
    const d = dataUrlToBytes(bq.og.dataUrl);
    if (d) { pushEntry(`assets/og-image.${d.ext}`, d.bytes); assetMap.og = `./assets/og-image.${d.ext}`; }
  }

  if (bq.music?.trackId === 'custom' && bq.music?.songBlob) {
    const b = await getBlob(bq.music.songBlob);
    if (b) { pushEntry('assets/music.mp3', await blobToUint8Array(b)); assetMap.audio = './assets/music.mp3'; }
  } else {
    const tr = MUSIC_TRACKS.find((t) => t.id === bq.music?.trackId) || MUSIC_TRACKS.find((t) => t.id === 'a-thousand-years') || MUSIC_TRACKS[0];
    const ext = tr.file.endsWith('.m4a') ? 'm4a' : 'mp3';
    const bytes = await fetchUrlBytes(`/${tr.file.replace(/^\.\//, '')}`);
    if (bytes) { pushEntry(`assets/music.${ext}`, bytes); assetMap.audio = `./assets/music.${ext}`; }
  }

  return { entries, assetMap, trackFile: (MUSIC_TRACKS.find((t) => t.id === bq.music?.trackId)?.file || '') };
}

export async function openBaroqueDownloadFlow(bq, compileBaroqueExportHtml, onJumpToSection) {
  const missing = validateBaroqueState(bq);
  if (missing.length) {
    openModal({
      title: 'A few things are missing',
      sub: 'Fill these in so your invitation looks complete.',
      bodyHtml: `
        <div class="miss-list">
          ${missing.map((m, i) => `
            <button type="button" class="miss-item" data-bq-miss="${i}">
              <span>${escHtml(m.label)}</span>
              <span>Go to field →</span>
            </button>
          `).join('')}
        </div>
      `,
      footHtml: '<button type="button" class="btn-outline" id="bqMissOk">Got it</button>',
    });
    document.getElementById('modalBody').querySelectorAll('[data-bq-miss]').forEach((btn) => {
      btn.onclick = () => {
        const item = missing[Number(btn.dataset.bqMiss)];
        closeModal();
        onJumpToSection(item.sec, item.selector);
      };
    });
    document.getElementById('bqMissOk').onclick = closeModal;
    return;
  }

  const theme = getTheme(bq.themeSlug);
  const typeMeta = BAROQUE_EVENT_TYPES[bq.eventType] || BAROQUE_EVENT_TYPES.wedding;
  const id = computeBaroqueIdentity(bq, false);
  const dateText = new Date(`${bq.mainDate}T12:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const rows = [
    ['Baroque Design', theme.name],
    ['Type', typeMeta.label],
  ];
  if (bq.eventType === 'wedding' || bq.eventType === 'engagement') {
    rows.push(['Names', id.headline]);
    rows.push(['Son of', bq.groomParents]);
    rows.push(['Daughter of', bq.brideParents]);
  } else if (bq.eventType === 'birthday') {
    rows.push(['Name', bq.childName]);
    rows.push([bq.childRelation, bq.childParents]);
  } else {
    rows.push(['Family', bq.familyName]);
    rows.push(['Hosts', bq.familyHosts]);
  }
  rows.push(['Main date', dateText]);
  if (bq.venueName || bq.venueAddress) {
    rows.push(['Venue', [bq.venueName, bq.venueAddress].filter(Boolean).join(', ')]);
  }
  rows.push(['Photos', `${(bq.photos || []).length} photo${(bq.photos || []).length === 1 ? '' : 's'}`]);
  rows.push(['Music', `${bq.music?.title || 'Default'} · ${bq.music?.artist || ''}`]);

  const warnings = [];
  if (bq.eventType === 'wedding') {
    (bq.functions || []).filter((f) => !f.date).forEach((f) => {
      warnings.push(`“${f.name}” has no date and will be skipped.`);
    });
  }
  if (!String(bq.venueName || '').trim() && !String(bq.venueAddress || '').trim()) {
    warnings.push('No venue added, so the location section is hidden.');
  }

  const renderSummary = () => {
    openModal({
      title: 'Check your details',
      sub: 'Check spellings, dates, times and venue.',
      bodyHtml: `
        <table class="sum-table">
          ${rows.map(([k, v]) => `<tr><td>${escHtml(k)}</td><td>${escHtml(v)}</td></tr>`).join('')}
        </table>
        ${warnings.length ? `<div class="warn-callout" style="margin-top:10px;">${warnings.map((w) => `<div>• ${escHtml(w)}</div>`).join('')}</div>` : ''}
      `,
      footHtml: `
        <button type="button" class="btn-outline" id="bqSumClose">Edit Details</button>
        <button type="button" class="btn-primary" id="bqSumCont">Continue · ₹299 (launch price)</button>
      `,
    });
    document.getElementById('bqSumClose').onclick = closeModal;
    document.getElementById('bqSumCont').onclick = renderCheckout;
  };

  let selectedCountry = COUNTRIES[0];
  let curPrice = 299;

  const renderCheckout = () => {
    const paid = loadPaidReceipt();
    const curIdent = normalizeIdentityKey(id.name1, id.name2, bq.mainDate);
    const isPaidForThis = paid && paid.paid && paid.identKey === curIdent;

    openModal({
      title: isPaidForThis ? 'Unlocked Baroque Package' : 'Your contact details',
      sub: 'We send your invite & receipt here, and unlock your live share URL + offline ZIP.',
      bodyHtml: isPaidForThis
        ? '<div class="status-banner ok" style="margin-top:0;">This Baroque invitation is already unlocked.</div>'
        : `
          <div class="field">
            <label class="lbl" for="bqEmail">Email</label>
            <input id="bqEmail" type="email" class="inp" placeholder="you@example.com" />
          </div>
          <div class="field" style="position:relative;">
            <label class="lbl" for="bqPhone">WhatsApp number</label>
            <div style="display:flex;gap:8px;">
              <button type="button" id="bqCcBtn" class="btn-outline btn-sm" style="min-width:96px;justify-content:center;">${selectedCountry.flag} ${selectedCountry.code} ▾</button>
              <input id="bqPhone" type="tel" maxlength="16" class="inp" placeholder="${selectedCountry.code === '+91' ? '10-digit mobile number' : 'Mobile number'}" />
            </div>
            <div id="bqCcDrop" class="cc-dropdown" hidden>
              <input id="bqCcQ" class="inp" placeholder="Search country or code..." style="min-height:34px;font-size:12.5px;margin-bottom:6px;" />
              <div id="bqCcList" class="cc-list"></div>
            </div>
            <div id="bqFxNote" style="font-size:11.5px;color:var(--acc);font-weight:600;margin-top:4px;${selectedCountry.fx ? '' : 'display:none;'}">${selectedCountry.fx ? `Approx. ${selectedCountry.fx}` : ''}</div>
          </div>
          <div class="field">
            <label class="lbl" for="bqPromo">Promo code <span class="opt">FREE / TEST / FREE100 / LAUNCH50</span></label>
            <div style="display:flex;gap:6px;">
              <input id="bqPromo" maxlength="20" class="inp" placeholder="FREE" />
              <button type="button" id="bqApplyPromo" class="btn-outline btn-sm">Apply</button>
            </div>
            <div id="bqPromoMsg"></div>
          </div>
          <div class="price-box" style="margin-top:8px;">
            <span style="text-decoration:line-through;color:var(--muted);font-size:13px;">₹499</span>
            <strong id="bqPriceNow" style="font-size:20px;color:var(--acc);">₹${curPrice}</strong>
            <span class="badge-new" id="bqPriceTag">Launch price</span>
          </div>
          <div id="bqChkErr" class="status-banner err" style="display:none;margin-top:8px;"></div>
          <div style="text-align:center;font-size:11px;color:var(--muted);margin-top:8px;">
            <button type="button" class="btn-link" id="bqChkTerms" style="font-size:11px;text-decoration:underline;">Terms</button> ·
            <button type="button" class="btn-link" id="bqChkRefund" style="font-size:11px;text-decoration:underline;">Refund Policy</button>
          </div>
        `,
      footHtml: isPaidForThis
        ? '<button type="button" class="btn-outline" id="bqNewOrd">New order</button><button type="button" class="btn-primary" id="bqReDl">Re-download ZIP &amp; URL</button>'
        : `<button type="button" class="btn-outline" id="bqChkBack">Back</button><button type="button" class="btn-primary" id="bqPayBtn">Pay ₹${curPrice} &amp; Download</button>`,
    });

    const executeUnlockAndZip = async (receipt) => {
      const modalBody = document.getElementById('modalBody');
      const modalFoot = document.getElementById('modalFoot');
      modalBody.innerHTML = '<p style="text-align:center;padding:24px 0;">Packaging 50-Template Baroque assets &amp; publishing live link…</p>';
      modalFoot.innerHTML = '';

      try {
        const { entries, assetMap } = await collectBaroqueZipAssets(bq);
        const rawHtml = await compileBaroqueExportHtml(assetMap);

        const serialized = entries.map((e) => ({ name: e.name, base64: uint8ToBase64(e.data) }));
        const unlockRes = await fetch('/api/invite/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: receipt.order_id,
            payment_id: receipt.payment_id,
            signature: receipt.signature,
            theme: bq.themeSlug,
            html: rawHtml,
            assets: serialized,
            config: {
              name1: id.name1,
              name2: id.name2,
              date: bq.mainDate,
              title: id.title,
              invite: bq.invitationLine || 'You are warmly invited. Tap to open.',
            },
          }),
        });
        const unlockData = await unlockRes.json();
        if (!unlockRes.ok) throw new Error(unlockData.error || 'Unlock failed');

        const icsStr = bq.showAddToCalendar ? buildIcsContent({
          inviteId: bq.inviteId,
          date: bq.mainDate,
          time: bq.mainTime || '19:00',
          timezone: 'Asia/Kolkata',
          title: id.title,
          venue: bq.venueName || '',
          addr: bq.venueAddress || '',
          description: bq.invitationLine || '',
        }) : '';

        const zipEntries = [
          { name: 'index.html', data: unlockData.html },
          ...entries,
          ...(icsStr ? [{ name: 'invite.ics', data: icsStr }] : []),
          { name: 'vercel.json', data: JSON.stringify({ cleanUrls: true, trailingSlash: false }, null, 2) },
          { name: 'HOW-TO-PUBLISH.txt', data: `Live hosted link: ${unlockData.shareUrl || '(host locally)'}\n1. Unzip this folder.\n2. Drop onto Netlify Drop or Vercel.\n3. Share on WhatsApp!\n` },
        ];
        const blob = buildZipBlob(zipEntries);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${bq.themeSlug}-baroque-invite.zip`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);

        modalBody.innerHTML = `
          <div class="status-banner ok" style="margin-top:0;">${icon('check', 13)} <strong>Baroque ZIP Downloaded &amp; Published Live!</strong></div>
          <div class="field" style="margin-top:12px;">
            <label>Live Share URL</label>
            <div style="display:flex;gap:8px;"><input class="inp" readonly value="${escHtml(unlockData.shareUrl)}" /><a class="btn-soft btn-sm" href="${escHtml(unlockData.shareUrl)}" target="_blank" rel="noopener">Open ↗</a></div>
          </div>
          <div class="insp-card" style="padding:10px;margin-top:10px;">
            <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">Host Your ZIP on Vercel / Netlify Drop</div>
            <img src="/assets/images/vercel-guide.jpg" alt="Guide to publish invitation ZIP" style="width:100%;border-radius:10px;border:1px solid var(--line);" />
          </div>
        `;
        modalFoot.innerHTML = '<button type="button" class="btn-primary" id="bqDoneModal">Done</button>';
        document.getElementById('bqDoneModal').onclick = closeModal;
      } catch (err) {
        modalBody.innerHTML = `<div class="status-banner err">${escHtml(err.message || 'Export error')}</div>`;
        modalFoot.innerHTML = '<button type="button" class="btn-outline" id="bqErrClose">Close</button>';
        document.getElementById('bqErrClose').onclick = closeModal;
      }
    };

    if (isPaidForThis) {
      document.getElementById('bqNewOrd').onclick = () => { savePaidReceipt(null); renderCheckout(); };
      document.getElementById('bqReDl').onclick = () => executeUnlockAndZip(paid);
      return;
    }

    const ccBtn = document.getElementById('bqCcBtn');
    const ccDrop = document.getElementById('bqCcDrop');
    const ccQ = document.getElementById('bqCcQ');
    const ccList = document.getElementById('bqCcList');
    const pPhone = document.getElementById('bqPhone');
    const pEmail = document.getElementById('bqEmail');
    const fxNote = document.getElementById('bqFxNote');
    const chkErr = document.getElementById('bqChkErr');
    const payBtn = document.getElementById('bqPayBtn');

    const renderCc = (q = '') => {
      const term = q.trim().toLowerCase();
      const items = COUNTRIES.filter((c) => !term || c.name.toLowerCase().includes(term) || c.code.includes(term));
      ccList.innerHTML = items.map((c) => `
        <button type="button" class="cc-item" data-bq-cc="${escHtml(c.name)}">
          <span>${c.flag} ${escHtml(c.name)}</span>
          <span style="color:var(--muted);">${escHtml(c.code)}</span>
        </button>
      `).join('');
      ccList.querySelectorAll('[data-bq-cc]').forEach((b) => {
        b.onclick = () => {
          const f = COUNTRIES.find((x) => x.name === b.dataset.bqCc);
          if (f) {
            selectedCountry = f;
            ccBtn.textContent = `${f.flag} ${f.code} ▾`;
            pPhone.placeholder = f.code === '+91' ? '10-digit mobile number' : 'Mobile number';
            fxNote.style.display = f.fx ? 'block' : 'none';
            if (f.fx) fxNote.textContent = `Approx. ${f.fx}`;
          }
          ccDrop.hidden = true;
        };
      });
    };
    renderCc();
    ccBtn.onclick = () => { ccDrop.hidden = !ccDrop.hidden; if (!ccDrop.hidden) ccQ.focus(); };
    ccQ.oninput = () => renderCc(ccQ.value);

    document.getElementById('bqApplyPromo').onclick = async () => {
      const code = document.getElementById('bqPromo').value.trim();
      const res = await fetch('/api/invite/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, name1: id.name1, name2: id.name2, date: bq.mainDate }),
      });
      const data = await res.json();
      const msgEl = document.getElementById('bqPromoMsg');
      if (!res.ok) { msgEl.innerHTML = `<div class="status-banner err">${escHtml(data.error)}</div>`; return; }
      curPrice = data.price;
      document.getElementById('bqPriceNow').textContent = curPrice === 0 ? 'FREE' : `₹${curPrice}`;
      document.getElementById('bqPriceTag').textContent = data.label || 'Promo applied';
      msgEl.innerHTML = `<div class="status-banner ok">${icon('check', 13)} <span>${escHtml(data.label)} — ₹${curPrice}</span></div>`;
      payBtn.textContent = curPrice === 0 ? 'Unlock Free & Download' : `Pay ₹${curPrice} & Download`;
    };

    document.getElementById('bqChkTerms').onclick = () => openTermsModal(renderCheckout);
    document.getElementById('bqChkRefund').onclick = () => openRefundModal(renderCheckout);
    document.getElementById('bqChkBack').onclick = renderSummary;

    payBtn.onclick = async () => {
      const email = pEmail.value.trim();
      const digits = pPhone.value.replace(/\D/g, '');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        chkErr.style.display = 'flex';
        chkErr.textContent = 'Please enter a valid email address.';
        pEmail.focus();
        return;
      }
      if (digits.length > 0 && (digits.length < selectedCountry.min || digits.length > selectedCountry.max)) {
        chkErr.style.display = 'flex';
        chkErr.textContent = `Please enter a valid ${selectedCountry.name} mobile number (${selectedCountry.min} digits).`;
        pPhone.focus();
        return;
      }
      chkErr.style.display = 'none';
      payBtn.disabled = true;
      payBtn.textContent = 'Processing…';

      const code = document.getElementById('bqPromo').value.trim();
      const orderRes = await fetch('/api/invite/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          phone: pPhone.value.trim(),
          cc: selectedCountry.code,
          code,
          theme: bq.themeSlug,
          type: bq.eventType,
          name1: id.name1,
          name2: id.name2,
          date: bq.mainDate,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        chkErr.style.display = 'flex';
        chkErr.textContent = orderData.error || 'Could not create order.';
        payBtn.disabled = false;
        payBtn.textContent = `Pay ₹${curPrice} & Download`;
        return;
      }

      let receipt = orderData;
      if (!orderData.free) {
        const confirmRes = await fetch('/api/invite/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_id: orderData.order_id, confirm: true }),
        });
        receipt = await confirmRes.json();
      }
      savePaidReceipt({ ...receipt, paid: true, identKey: curIdent });
      await executeUnlockAndZip(receipt);
    };
  };

  renderSummary();
}
