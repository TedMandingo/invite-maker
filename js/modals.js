import {
  FONT_OPTIONS,
  COLOR_SWATCHES,
  DRESS_SWATCHES,
  PRESET_FUNCTIONS,
  MUSIC_TRACKS,
  getTheme,
} from './themes.js';
import { audioEngine, formatTime } from './audioEngine.js';

const backdrop = document.getElementById('modalBackdrop');
const titleEl = document.getElementById('modalTitle');
const subEl = document.getElementById('modalSub');
const bodyEl = document.getElementById('modalBody');
const footEl = document.getElementById('modalFoot');
const closeBtn = document.getElementById('modalClose');

let onCloseHook = null;

export function closeModal() {
  audioEngine.stop();
  backdrop.hidden = true;
  bodyEl.innerHTML = '';
  footEl.innerHTML = '';
  footEl.hidden = true;
  subEl.hidden = true;
  if (onCloseHook) {
    const fn = onCloseHook;
    onCloseHook = null;
    fn();
  }
}

closeBtn.addEventListener('click', closeModal);
backdrop.addEventListener('click', (e) => {
  if (e.target === backdrop) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !backdrop.hidden) closeModal();
});

export function openModal({ title, sub = '', bodyHtml = '', footHtml = '', onClose = null }) {
  titleEl.textContent = title;
  if (sub) {
    subEl.textContent = sub;
    subEl.hidden = false;
  } else {
    subEl.hidden = true;
  }
  bodyEl.innerHTML = bodyHtml;
  if (footHtml) {
    footEl.innerHTML = footHtml;
    footEl.hidden = false;
  } else {
    footEl.innerHTML = '';
    footEl.hidden = true;
  }
  onCloseHook = onClose;
  backdrop.hidden = false;
}

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getDisplayNamesSample(state, targetKey) {
  if (targetKey === 'parentsStyle') {
    if (state.eventType === 'birthday') return state.childParents || 'Mr. Rohit & Mrs. Neha Verma';
    if (state.eventType === 'griha') return state.familyHosts || 'Mr. Rajesh & Mrs. Sunita Sharma';
    return state.groomParents || state.brideParents || 'Mr. & Mrs. Sharma';
  }
  if (state.eventType === 'birthday') return state.childName || 'Kiaan';
  if (state.eventType === 'griha') return state.familyName || 'The Sharma Family';
  const a = state.groomName || 'Aarav';
  const b = state.brideName || 'Ananya';
  return state.displayOrder === 'bride' ? `${b} & ${a}` : `${a} & ${b}`;
}

/* 1. FONT & COLOR PICKER MODAL */
export function openFontModal(state, targetKey, onApply) {
  const theme = getTheme(state.themeSlug);
  const style = state[targetKey];
  const draft = { ...style };
  const sampleText = getDisplayNamesSample(state, targetKey);

  const bodyHtml = `
    <div id="fontLiveBox" class="font-preview-box">${esc(sampleText)}</div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" id="mfBold" class="btn-fmt bold ${draft.bold ? 'active' : ''}">B</button>
        <button type="button" id="mfItalic" class="btn-fmt italic ${draft.italic ? 'active' : ''}">I</button>
      </div>
      <div class="swatch-row">
        ${COLOR_SWATCHES.map((sw) => `
          <button type="button" class="swatch ${sw.reset ? 'reset-swatch' : ''} ${draft.color === sw.value ? 'active' : ''}"
            data-sw="${esc(sw.value)}"
            title="${esc(sw.label)}"
            style="${sw.value ? `background:${sw.value};` : ''}">
          </button>
        `).join('')}
        <label class="swatch conic" title="Custom colour" style="overflow:hidden;">
          <input type="color" id="mfCustomColor" value="${draft.color || theme.text}" style="opacity:0;width:100%;height:100%;cursor:pointer;" />
        </label>
      </div>
    </div>
    <div class="font-list" id="mfList">
      ${FONT_OPTIONS.map((f) => `
        <button type="button" class="font-opt ${draft.font === f.value ? 'active' : ''}" data-font="${esc(f.value)}" style="font-family:${f.value || theme.displayFont};">
          <span>${esc(f.label)}</span>
          ${draft.font === f.value ? '<span>✓</span>' : ''}
        </button>
      `).join('')}
    </div>
  `;

  openModal({
    title: targetKey === 'parentsStyle' ? 'Parents text style' : 'Names font & colour',
    bodyHtml,
    footHtml: `
      <button type="button" class="btn-outline" id="mfCancel">Cancel</button>
      <button type="button" class="btn-primary" id="mfSave">Apply</button>
    `,
  });

  const liveBox = bodyEl.querySelector('#fontLiveBox');
  const syncPreview = () => {
    liveBox.style.fontFamily = draft.font || theme.displayFont;
    liveBox.style.fontWeight = draft.bold ? '700' : '500';
    liveBox.style.fontStyle = draft.italic ? 'italic' : 'normal';
    liveBox.style.color = draft.color || theme.text;
    liveBox.style.background = (draft.color === '#ffffff') ? '#261820' : '#f7f4f6';
  };
  syncPreview();

  bodyEl.querySelector('#mfBold').addEventListener('click', (e) => {
    draft.bold = !draft.bold;
    e.currentTarget.classList.toggle('active', draft.bold);
    syncPreview();
  });
  bodyEl.querySelector('#mfItalic').addEventListener('click', (e) => {
    draft.italic = !draft.italic;
    e.currentTarget.classList.toggle('active', draft.italic);
    syncPreview();
  });
  bodyEl.querySelectorAll('[data-sw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draft.color = btn.getAttribute('data-sw');
      bodyEl.querySelectorAll('[data-sw]').forEach((b) => b.classList.toggle('active', b === btn));
      syncPreview();
    });
  });
  bodyEl.querySelector('#mfCustomColor').addEventListener('input', (e) => {
    draft.color = e.target.value;
    bodyEl.querySelectorAll('[data-sw]').forEach((b) => b.classList.remove('active'));
    syncPreview();
  });
  bodyEl.querySelectorAll('[data-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draft.font = btn.getAttribute('data-font');
      bodyEl.querySelectorAll('[data-font]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        const check = b.querySelector('span:last-child');
        if (b.children.length > 1) check.textContent = active ? '✓' : '';
      });
      syncPreview();
    });
  });

  footEl.querySelector('#mfCancel').addEventListener('click', closeModal);
  footEl.querySelector('#mfSave').addEventListener('click', () => {
    state[targetKey] = { ...draft };
    closeModal();
    onApply();
  });
}

/* 2. DRESS CODE MODAL */
export function openDressModal(state, fnIdx, onApply) {
  const fn = state.functions[fnIdx];
  const draft = fn.dressCode ? { ...fn.dressCode } : { label: '', color: '#f2c230' };

  const bodyHtml = `
    <div class="field">
      <label class="lbl" for="mdLabel">Dress code theme</label>
      <input id="mdLabel" class="inp" value="${esc(draft.label)}" placeholder="e.g. Shades of Yellow, Pastel Ethnic" />
    </div>
    <div class="field">
      <span class="lbl">Colour swatch</span>
      <div class="swatch-row">
        ${DRESS_SWATCHES.map((s) => `
          <button type="button" class="swatch ${draft.color.toLowerCase() === s.hex ? 'active' : ''}" data-dc="${s.hex}" data-dc-name="${esc(s.name)}" title="${esc(s.name)}" style="background:${s.hex};"></button>
        `).join('')}
        <label class="swatch conic" title="Custom colour" style="overflow:hidden;">
          <input type="color" id="mdCustomColor" value="${esc(draft.color)}" style="opacity:0;width:100%;height:100%;cursor:pointer;" />
        </label>
      </div>
    </div>
  `;

  openModal({
    title: `${fn.emo} ${fn.name} · Dress code`,
    bodyHtml,
    footHtml: `
      ${fn.dressCode ? `<button type="button" class="btn-link danger" id="mdRemove" style="margin-right:auto;">Remove dress code</button>` : ''}
      <button type="button" class="btn-outline" id="mdCancel">Cancel</button>
      <button type="button" class="btn-primary" id="mdSave">Save</button>
    `,
  });

  const inpLabel = bodyEl.querySelector('#mdLabel');
  bodyEl.querySelectorAll('[data-dc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draft.color = btn.getAttribute('data-dc');
      if (!inpLabel.value.trim()) {
        inpLabel.value = btn.getAttribute('data-dc-name');
      }
      bodyEl.querySelectorAll('[data-dc]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  bodyEl.querySelector('#mdCustomColor').addEventListener('input', (e) => {
    draft.color = e.target.value;
    bodyEl.querySelectorAll('[data-dc]').forEach((b) => b.classList.remove('active'));
  });

  const rmBtn = footEl.querySelector('#mdRemove');
  if (rmBtn) {
    rmBtn.addEventListener('click', () => {
      fn.dressCode = null;
      closeModal();
      onApply();
    });
  }
  footEl.querySelector('#mdCancel').addEventListener('click', closeModal);
  footEl.querySelector('#mdSave').addEventListener('click', () => {
    fn.dressCode = {
      label: inpLabel.value.trim() || 'Festive Attire',
      color: draft.color,
    };
    closeModal();
    onApply();
  });
}

/* 3. ADD FUNCTION MODAL */
export function openAddFunctionModal(state, onApply) {
  const existingIds = new Set(state.functions.map((f) => f.id));

  const bodyHtml = `
    <div class="fn-grid">
      ${PRESET_FUNCTIONS.map((p) => {
        const added = existingIds.has(p.id);
        return `
          <button type="button" class="fn-opt" data-preset-fn="${p.id}" ${added ? 'disabled' : ''}>
            <span>${p.emo} ${esc(p.name)}</span>
            ${added ? `<span class="fn-added-tag">Added</span>` : ''}
          </button>
        `;
      }).join('')}
      <button type="button" class="fn-opt" id="btnCustomFn" style="grid-column: 1 / -1; justify-content:center; border-style:dashed; color:var(--acc);">
        ✚ Custom function
      </button>
    </div>
    <div id="customFnWrap" hidden style="display:none;gap:8px;flex-direction:column;padding-top:6px;">
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="cfEmo">Emoji</label>
          <input id="cfEmo" class="inp" value="🎉" maxlength="4" />
        </div>
        <div class="field">
          <label class="lbl" for="cfName">Function name</label>
          <input id="cfName" class="inp" placeholder="e.g. Sufi Night" />
        </div>
      </div>
      <button type="button" id="cfAddBtn" class="btn-primary">Add custom function</button>
    </div>
  `;

  openModal({
    title: 'Add function',
    sub: 'Pick a ceremony or create your own.',
    bodyHtml,
  });

  bodyEl.querySelectorAll('[data-preset-fn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preset-fn');
      const p = PRESET_FUNCTIONS.find((x) => x.id === id);
      if (!p) return;
      state.functions.push({ id: p.id, emo: p.emo, name: p.name, date: '', time: '', venue: '', dressCode: null });
      closeModal();
      onApply();
    });
  });

  const customWrap = bodyEl.querySelector('#customFnWrap');
  bodyEl.querySelector('#btnCustomFn').addEventListener('click', () => {
    customWrap.hidden = false;
    customWrap.style.display = 'flex';
    bodyEl.querySelector('#cfName').focus();
  });

  bodyEl.querySelector('#cfAddBtn').addEventListener('click', () => {
    const name = bodyEl.querySelector('#cfName').value.trim();
    const emo = bodyEl.querySelector('#cfEmo').value.trim() || '🎉';
    if (!name) return;
    state.functions.push({
      id: 'custom-' + Date.now(),
      emo,
      name,
      date: '',
      time: '',
      venue: '',
      dressCode: null,
    });
    closeModal();
    onApply();
  });
}

/* 4. GALLERY PHOTO CROPPER MODAL */
export function openPhotoCropModal(state, photoIdx, onApply) {
  const photo = state.photos[photoIdx];
  if (!photo) return;
  const draft = { x: photo.x || 0, y: photo.y || 0, scale: photo.scale || 1, adjusting: true };

  const bodyHtml = `
    <div class="crop-stage adjusting" id="galCropStage">
      <img src="${photo.src}" alt="Crop preview" style="transform:translate(${draft.x}px, ${draft.y}px) scale(${draft.scale});" />
      <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
    </div>
    <div style="display:flex;justify-content:center;gap:10px;">
      <button type="button" id="gcAdjustBtn" class="btn-soft btn-adjust-done">Done adjusting</button>
      <button type="button" id="gcResetBtn" class="btn-outline">Reset</button>
    </div>
    <p class="cover-hint" style="text-align:center;margin:0 auto;">Drag to reposition, scroll to zoom inside the 3:4 portrait frame.</p>
  `;

  openModal({
    title: 'Adjust photo (3:4)',
    bodyHtml,
    footHtml: `
      <button type="button" class="btn-outline" id="gcCancel">Cancel</button>
      <button type="button" class="btn-primary" id="gcSave">Save</button>
    `,
  });

  const stage = bodyEl.querySelector('#galCropStage');
  const img = stage.querySelector('img');
  const adjBtn = bodyEl.querySelector('#gcAdjustBtn');
  const syncImg = () => {
    img.style.transform = `translate(${draft.x}px, ${draft.y}px) scale(${draft.scale})`;
  };

  adjBtn.addEventListener('click', () => {
    draft.adjusting = !draft.adjusting;
    stage.classList.toggle('adjusting', draft.adjusting);
    adjBtn.classList.toggle('btn-adjust-done', draft.adjusting);
    adjBtn.textContent = draft.adjusting ? 'Done adjusting' : '✋ Adjust photo';
  });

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

  bodyEl.querySelector('#gcResetBtn').addEventListener('click', () => {
    draft.x = 0;
    draft.y = 0;
    draft.scale = 1;
    syncImg();
  });
  footEl.querySelector('#gcCancel').addEventListener('click', closeModal);
  footEl.querySelector('#gcSave').addEventListener('click', () => {
    photo.x = draft.x;
    photo.y = draft.y;
    photo.scale = draft.scale;
    closeModal();
    onApply();
  });
}

/* 5. MUSIC PICKER & TRIMMER MODALS */
export function openMusicModal(state, onApply) {
  const draft = { ...state.music };

  const renderBody = () => {
    const bodyHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <span style="font-size:11.5px;font-weight:700;letter-spacing:.08em;color:var(--muted);">SELECT SONG</span>
        <label class="btn-soft" style="cursor:pointer;">
          <span>⬆ Upload MP3</span>
          <input type="file" accept="audio/*" id="mmUploadMp3" hidden />
        </label>
      </div>
      <div class="track-list">
        ${draft.customSrc ? `
          <div class="track-row ${draft.trackId === 'custom' ? 'active' : ''}" data-track-id="custom">
            <button type="button" class="track-play" data-play-id="custom">▶</button>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13.5px;font-weight:650;">${esc(draft.title)}</div>
              <div style="font-size:12px;color:var(--muted);">Uploaded MP3 · ${formatTime(draft.duration)}</div>
            </div>
            ${draft.trackId === 'custom' ? `<span class="track-check">✓</span>` : ''}
          </div>
        ` : ''}
        ${MUSIC_TRACKS.map((t) => {
          const active = draft.trackId === t.id;
          return `
            <div class="track-row ${active ? 'active' : ''}" data-track-id="${t.id}">
              <button type="button" class="track-play" data-play-id="${t.id}" aria-label="Preview ${esc(t.title)}">▶</button>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.title)}</div>
                <div style="font-size:12px;color:var(--muted);">${esc(t.artist)} · ${formatTime(t.duration)}</div>
              </div>
              ${active ? `<span class="track-check">✓</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      <p style="margin:0;font-size:11px;color:var(--muted);text-align:center;">
        Songs belong to their artists and labels. For personal, non-commercial invitations only.
        <button type="button" id="mmTermsLink" class="btn-link" style="font-size:11px;text-decoration:underline;">Terms</button>
      </p>
    `;

    openModal({
      title: 'Music',
      bodyHtml,
      footHtml: `
        <button type="button" class="btn-outline" id="mmTrim" style="flex:1;">✂ Trim</button>
        <button type="button" class="btn-primary" id="mmSubmit" style="flex:2;">Submit</button>
      `,
    });

    bodyEl.querySelectorAll('[data-track-id]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-play-id]')) return;
        const id = row.getAttribute('data-track-id');
        if (id !== 'custom') {
          const t = MUSIC_TRACKS.find((x) => x.id === id);
          if (t) {
            draft.trackId = t.id;
            draft.title = t.title;
            draft.artist = t.artist;
            draft.duration = t.duration;
            draft.customSrc = '';
            draft.startSec = Math.min(draft.startSec, Math.max(0, t.duration - 15));
          }
        }
        bodyEl.querySelectorAll('[data-track-id]').forEach((r) => {
          const isAct = r.getAttribute('data-track-id') === draft.trackId;
          r.classList.toggle('active', isAct);
          const chk = r.querySelector('.track-check');
          if (isAct && !chk) {
            const span = document.createElement('span');
            span.className = 'track-check';
            span.textContent = '✓';
            r.appendChild(span);
          } else if (!isAct && chk) {
            chk.remove();
          }
        });
      });
    });

    bodyEl.querySelectorAll('[data-play-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-play-id');
        if (audioEngine.playingId === id) {
          audioEngine.stop();
          btn.textContent = '▶';
          return;
        }
        bodyEl.querySelectorAll('[data-play-id]').forEach((b) => { b.textContent = '▶'; });
        btn.textContent = '⏸';
        const t = MUSIC_TRACKS.find((x) => x.id === id);
        audioEngine.playTrack({
          ...draft,
          trackId: id,
          duration: t ? t.duration : draft.duration,
          customSrc: id === 'custom' ? draft.customSrc : '',
          startSec: t ? (t.hook || 0) : 0,
        });
      });
    });

    bodyEl.querySelector('#mmUploadMp3').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const a = new Audio(url);
      a.addEventListener('loadedmetadata', () => {
        draft.trackId = 'custom';
        draft.title = file.name.replace(/\.[^.]+$/, '');
        draft.artist = 'Custom upload';
        draft.duration = Math.max(15, Math.round(a.duration || 60));
        draft.customSrc = url;
        draft.startSec = 0;
        renderBody();
      });
      a.addEventListener('error', () => {
        draft.trackId = 'custom';
        draft.title = file.name;
        draft.artist = 'Custom upload';
        draft.duration = 90;
        draft.customSrc = url;
        draft.startSec = 0;
        renderBody();
      });
    });

    const termsBtn = bodyEl.querySelector('#mmTermsLink');
    if (termsBtn) {
      termsBtn.addEventListener('click', () => openTermsModal(() => renderBody()));
    }

    footEl.querySelector('#mmTrim').addEventListener('click', () => {
      openTrimModal(state, draft, onApply);
    });

    footEl.querySelector('#mmSubmit').addEventListener('click', () => {
      state.music = { ...draft };
      closeModal();
      onApply();
    });
  };

  renderBody();
}

function openTrimModal(state, draft, onApply) {
  const dur = Math.max(15, draft.duration || 180);
  const lengths = [15, 30, 45, 60, 0];

  const bodyHtml = `
    <div class="trim-head">
      <div class="disc" id="trimDisc"></div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:14.5px;font-weight:700;">${esc(draft.title)}</div>
        <div style="font-size:12.5px;color:var(--muted);">${esc(draft.artist)} · <button type="button" id="trimChange" class="btn-link" style="font-size:12.5px;">Change</button></div>
      </div>
      <button type="button" id="trimPlayBtn" class="btn-soft">▶ Play</button>
    </div>

    <div class="wv2" id="trimWaveBox">
      <canvas id="trimWaveCanvas" width="460" height="82"></canvas>
      <div class="win" id="trimWin"></div>
      <div class="wph" id="trimPlayhead" style="left:0;"></div>
    </div>

    <div id="trimReadout" style="font-size:13px;font-weight:600;color:var(--ink);text-align:center;"></div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
      <span class="lbl">Loop length</span>
      <div class="dur-pills">
        ${lengths.map((len) => `
          <button type="button" class="dur-pill ${draft.loopLen === len ? 'active' : ''}" data-loop-len="${len}">
            ${len === 0 ? 'Full' : `${len}s`}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  openModal({
    title: 'Trim song',
    bodyHtml,
    footHtml: `
      <button type="button" class="btn-outline" id="trBack">Back</button>
      <button type="button" class="btn-primary" id="trDone">Save trim</button>
    `,
  });

  const canvas = bodyEl.querySelector('#trimWaveCanvas');
  const ctx = canvas.getContext('2d');
  const bars = 68;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const seed = draft.title.split('').reduce((acc, c) => acc + c.charCodeAt(0), 7);
  for (let i = 0; i < bars; i++) {
    const h = 14 + Math.abs(Math.sin(i * 0.42 + seed) * Math.cos(i * 0.19)) * 52;
    const x = i * (canvas.width / bars) + 2;
    const y = (canvas.height - h) / 2;
    ctx.fillStyle = '#c5a4b0';
    ctx.fillRect(x, y, 4, h);
  }

  const winEl = bodyEl.querySelector('#trimWin');
  const phEl = bodyEl.querySelector('#trimPlayhead');
  const readoutEl = bodyEl.querySelector('#trimReadout');
  const waveBox = bodyEl.querySelector('#trimWaveBox');
  const discEl = bodyEl.querySelector('#trimDisc');
  const playBtn = bodyEl.querySelector('#trimPlayBtn');

  const syncWindow = (playPosSec = null) => {
    const maxStart = Math.max(0, dur - (draft.loopLen > 0 ? draft.loopLen : 10));
    draft.startSec = Math.max(0, Math.min(maxStart, Math.round(draft.startSec)));
    const leftPct = (draft.startSec / dur) * 100;
    const endSec = draft.loopLen > 0 ? Math.min(dur, draft.startSec + draft.loopLen) : dur;
    const widthPct = Math.max(4, ((endSec - draft.startSec) / dur) * 100);
    winEl.style.left = `${leftPct}%`;
    winEl.style.width = `${widthPct}%`;
    phEl.style.left = `${((playPosSec ?? draft.startSec) / dur) * 100}%`;

    const rangeTxt = draft.loopLen > 0
      ? `${formatTime(draft.startSec)} to ${formatTime(endSec)}, repeats`
      : `${formatTime(draft.startSec)} to the end, repeats`;
    readoutEl.textContent = `${rangeTxt} · ${formatTime(dur)}`;
  };
  syncWindow();

  let dragging = false;
  const scrubFromClientX = (cx) => {
    const rect = waveBox.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
    draft.startSec = Math.round(ratio * dur);
    syncWindow();
  };
  waveBox.addEventListener('pointerdown', (e) => {
    dragging = true;
    scrubFromClientX(e.clientX);
    waveBox.setPointerCapture(e.pointerId);
  });
  waveBox.addEventListener('pointermove', (e) => {
    if (dragging) scrubFromClientX(e.clientX);
  });
  waveBox.addEventListener('pointerup', () => { dragging = false; });

  bodyEl.querySelectorAll('[data-loop-len]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draft.loopLen = Number(btn.getAttribute('data-loop-len'));
      bodyEl.querySelectorAll('[data-loop-len]').forEach((b) => b.classList.toggle('active', b === btn));
      syncWindow();
    });
  });

  playBtn.addEventListener('click', () => {
    if (audioEngine.playingId) {
      audioEngine.stop();
      discEl.classList.remove('spin');
      playBtn.textContent = '▶ Play';
      return;
    }
    discEl.classList.add('spin');
    playBtn.textContent = '■ Stop';
    audioEngine.playTrack(draft, (pos) => {
      if (pos === null) {
        discEl.classList.remove('spin');
        playBtn.textContent = '▶ Play';
        return;
      }
      syncWindow(pos);
    });
  });

  bodyEl.querySelector('#trimChange').addEventListener('click', () => {
    state.music = { ...draft };
    openMusicModal(state, onApply);
  });
  footEl.querySelector('#trBack').addEventListener('click', () => {
    state.music = { ...draft };
    openMusicModal(state, onApply);
  });
  footEl.querySelector('#trDone').addEventListener('click', () => {
    state.music = { ...draft };
    closeModal();
    onApply();
  });
}

export function openTermsModal(onBack = null) {
  openModal({
    title: 'Terms & Conditions',
    sub: 'aikathekedaar · Personal Digital Invitation License',
    bodyHtml: `
      <div style="font-size:13px;line-height:1.6;color:var(--ink2);display:flex;flex-direction:column;gap:10px;">
        <p style="margin:0;">Each downloaded invitation ZIP is licensed for personal, non-commercial event sharing (weddings, engagements, birthdays, and housewarmings).</p>
        <p style="margin:0;">Audio tracks included in the library belong to their respective artists and labels and are provided solely for personal digital invitation previews and celebration sharing.</p>
        <p style="margin:0;">Once your customized static ZIP archive is generated and downloaded, you may host it on any static host (Netlify Drop, Vercel, GitHub Pages, or custom domain) to share your live WhatsApp preview link.</p>
      </div>
    `,
    footHtml: `<button type="button" class="btn-primary" id="termsBackBtn">${onBack ? 'Back' : 'Close'}</button>`,
  });
  footEl.querySelector('#termsBackBtn').addEventListener('click', () => {
    if (onBack) onBack();
    else closeModal();
  });
}

export function openRefundModal(onBack = null) {
  openModal({
    title: 'Refund Policy',
    sub: 'aikathekedaar · Digital Download Policy',
    bodyHtml: `
      <div style="font-size:13px;line-height:1.6;color:var(--ink2);display:flex;flex-direction:column;gap:10px;">
        <p style="margin:0;">Because custom digital invitations are generated instantly as downloadable static ZIP packages, purchases are generally non-refundable once the ZIP is delivered.</p>
        <p style="margin:0;">If you experience a technical issue, missing asset, or payment deduction without download access, message Support on WhatsApp (+91 70007 55208) with your email and receipt for immediate assistance or a replacement ZIP.</p>
      </div>
    `,
    footHtml: `<button type="button" class="btn-primary" id="refBackBtn">${onBack ? 'Back' : 'Close'}</button>`,
  });
  footEl.querySelector('#refBackBtn').addEventListener('click', () => {
    if (onBack) onBack();
    else closeModal();
  });
}

/* 6. WHATSAPP OG LINK PREVIEW MODAL */
export function openOgModal(state, onApply) {
  const draft = { ...state.og, adjusting: false };
  const sources = [];
  if (state.og.defaultSrc) sources.push({ id: 'p6', label: 'Default card', src: state.og.defaultSrc });
  if (state.cover.src) sources.push({ id: 'cover', label: 'Cover', src: state.cover.src });
  state.photos.forEach((p, idx) => sources.push({ id: p.id, label: `Photo ${idx + 1}`, src: p.src }));

  const namesTitle = getDisplayNamesSample(state, 'namesStyle');
  const bodyHtml = `
    <div class="wa-bubble">
      <div class="wa-og-wrap" id="ogStage">
        <canvas id="ogc" width="600" height="315"></canvas>
        <div class="crop-brackets"><span></span><span></span><span></span><span></span></div>
      </div>
      <div class="wa-og-meta">
        <div class="wa-og-title">${esc(namesTitle)} · ${esc(state.openingTitle || 'You are invited')}</div>
        <div class="wa-og-desc">${esc(state.invitationLine || 'Tap to open your digital invitation')}</div>
      </div>
    </div>

    <div class="field">
      <span class="lbl">Photo source</span>
      <div class="seg" style="flex-wrap:wrap;">
        ${sources.map((s) => `
          <button type="button" class="seg-btn ${draft.source === s.id ? 'active' : ''}" data-og-src="${esc(s.id)}">${esc(s.label)}</button>
        `).join('')}
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <button type="button" id="ogAdjBtn" class="btn-soft">✋ Adjust photo</button>
      <label class="chk-row">
        <input type="checkbox" id="ogShowNames" ${draft.showNames ? 'checked' : ''} />
        <span>Show the names on the photo</span>
      </label>
    </div>
  `;

  openModal({
    title: 'WhatsApp link preview',
    sub: 'This 1200×630 card appears when you share your link on WhatsApp.',
    bodyHtml,
    footHtml: `
      <button type="button" class="btn-outline" id="ogCancel">Cancel</button>
      <button type="button" class="btn-primary" id="ogSave">Save link photo</button>
    `,
  });

  const canvas = bodyEl.querySelector('#ogc');
  const ctx = canvas.getContext('2d');
  const stage = bodyEl.querySelector('#ogStage');
  const adjBtn = bodyEl.querySelector('#ogAdjBtn');
  const theme = getTheme(state.themeSlug);

  const drawOg = () => {
    const chosen = sources.find((s) => s.id === draft.source) || sources[0];
    ctx.fillStyle = theme.doorBg || '#6e162f';
    ctx.fillRect(0, 0, 600, 315);

    const finishOverlay = () => {
      const grad = ctx.createLinearGradient(0, 120, 0, 315);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(18,8,12,0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 315);

      if (draft.showNames) {
        ctx.fillStyle = '#f5deb3';
        ctx.font = '600 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((state.openingTitle || 'YOU ARE INVITED').toUpperCase(), 300, 232);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 34px "Playfair Display", Georgia, serif';
        ctx.fillText(namesTitle, 300, 274);
      }
    };

    if (!chosen) {
      finishOverlay();
      return;
    }

    const img = new Image();
    img.onload = () => {
      ctx.save();
      const baseScale = Math.max(600 / img.width, 315 / img.height) * draft.scale;
      const w = img.width * baseScale;
      const h = img.height * baseScale;
      const x = (600 - w) / 2 + draft.x;
      const y = (315 - h) / 2 + draft.y;
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      finishOverlay();
    };
    img.src = chosen.src;
  };
  drawOg();

  bodyEl.querySelectorAll('[data-og-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draft.source = btn.getAttribute('data-og-src');
      draft.x = 0;
      draft.y = 0;
      draft.scale = 1;
      bodyEl.querySelectorAll('[data-og-src]').forEach((b) => b.classList.toggle('active', b === btn));
      drawOg();
    });
  });

  bodyEl.querySelector('#ogShowNames').addEventListener('change', (e) => {
    draft.showNames = e.target.checked;
    drawOg();
  });

  adjBtn.addEventListener('click', () => {
    draft.adjusting = !draft.adjusting;
    stage.classList.toggle('adjusting', draft.adjusting);
    adjBtn.classList.toggle('btn-adjust-done', draft.adjusting);
    adjBtn.textContent = draft.adjusting ? 'Done adjusting' : '✋ Adjust photo';
  });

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
    draft.x = Math.max(-200, Math.min(200, ox + (e.clientX - sx) * 1.6));
    draft.y = Math.max(-160, Math.min(160, oy + (e.clientY - sy) * 1.6));
    drawOg();
  });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('wheel', (e) => {
    if (!draft.adjusting) return;
    e.preventDefault();
    const d = e.deltaY < 0 ? 0.08 : -0.08;
    draft.scale = Math.max(1, Math.min(2.6, +(draft.scale + d).toFixed(2)));
    drawOg();
  }, { passive: false });

  footEl.querySelector('#ogCancel').addEventListener('click', closeModal);
  footEl.querySelector('#ogSave').addEventListener('click', () => {
    try {
      draft.dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    } catch {
      draft.dataUrl = '';
    }
    state.og = { ...draft, adjusting: false };
    closeModal();
    onApply();
  });
}
