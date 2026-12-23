import { OCCASION_META, computeIdentityParts } from './state.js';

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateOgPreview({ state, theme, photoUrl, identity = null }) {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Backdrop gradient with Luxury Collection safe fallbacks
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme?.bg || '#1e1015');
  grad.addColorStop(1, theme?.accent2 || theme?.accent || '#4a1224');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Focal-cropped photo if available
  const img = await loadImage(photoUrl);
  if (img && img.naturalWidth > 0) {
    const og = state.og || { x: 50, y: 50, z: 1 };
    const zoom = Math.max(1, Number(og.z || 1));
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const fx = Math.max(0, Math.min(100, Number(og.x ?? 50))) / 100;
    const fy = Math.max(0, Math.min(100, Number(og.y ?? 50))) / 100;
    const dx = (W - drawW) * fx;
    const dy = (H - drawH) * fy;
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Subtle readability overlay
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(10, 6, 8, 0.25)');
    scrim.addColorStop(0.55, 'rgba(10, 6, 8, 0.45)');
    scrim.addColorStop(1, 'rgba(10, 6, 8, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  // 22px inset gold hairline frame
  ctx.strokeStyle = theme.gold || '#d9b47c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  const ogCfg = state.og || { names: true };
  if (ogCfg.names !== false) {
    const meta = OCCASION_META[state.type] || OCCASION_META.wedding;
    const id = identity || computeIdentityParts(state, true);
    const headline = identity?.headline || (id.name2 ? `${id.name1} & ${id.name2}` : id.name1);
    const eyebrow = identity?.eyebrow || meta.eyebrow;

    ctx.textAlign = 'center';
    ctx.fillStyle = theme?.gold || '#d9b47c';
    ctx.font = `600 22px ${theme?.fontBody || 'sans-serif'}`;
    ctx.fillText(eyebrow, W / 2, H - 178);

    // Auto-fit headline size down from 106px to 44px
    let fontSize = 106;
    while (fontSize > 44) {
      ctx.font = `600 ${fontSize}px ${theme?.fontDisplay || 'Georgia, serif'}`;
      if (ctx.measureText(headline).width <= W - 140) break;
      fontSize -= 4;
    }
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.fillText(headline, W / 2, H - 102);
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `500 20px ${theme?.fontBody || 'sans-serif'}`;
    ctx.fillText('TAP TO OPEN THE INVITATION', W / 2, H - 56);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.74));
  const dataUrl = canvas.toDataURL('image/jpeg', 0.74);
  return { blob, dataUrl };
}
