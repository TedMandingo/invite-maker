const canvas = document.querySelector('#snow');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const context = canvas.getContext('2d');
const flakes = [];
let width, height, ratio;
let frame = 0;
let previousTime = 0;

function resizeSnow() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  flakes.length = 0;
  const count = Math.min(180, Math.max(55, Math.round(width * height / 9300)));
  for (let index = 0; index < count; index++) {
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: .45 + Math.random() ** 2 * 2,
      speed: 9 + Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      sparkle: index % 5 === 0,
    });
  }
}

function drawSnow(time) {
  const elapsed = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
  previousTime = time;
  context.clearRect(0, 0, width, height);
  for (const flake of flakes) {
    flake.y = (flake.y + flake.speed * elapsed + 12) % (height + 12) - 12;
    const x = flake.x + Math.sin(time / 1900 + flake.phase) * 16;
    const glint = Math.max(0, Math.sin(time / 380 + flake.phase)) ** 6;
    context.globalAlpha = flake.sparkle ? .38 + glint * .62 : .55;
    context.fillStyle = '#fffdf4';
    context.shadowColor = '#fff4cb';
    context.shadowBlur = flake.sparkle ? glint * 10 * ratio : 0;
    context.beginPath();
    if (flake.sparkle && glint > .45) {
      const size = (flake.radius + 2.4) * glint;
      context.moveTo(x, flake.y - size);
      context.quadraticCurveTo(x + .55, flake.y - .6, x + size, flake.y);
      context.quadraticCurveTo(x + .55, flake.y + .6, x, flake.y + size);
      context.quadraticCurveTo(x - .55, flake.y + .6, x - size, flake.y);
      context.quadraticCurveTo(x - .55, flake.y - .6, x, flake.y - size);
    } else {
      context.arc(x, flake.y, flake.radius, 0, Math.PI * 2);
    }
    context.fill();
  }
  if (!motion.matches) frame = requestAnimationFrame(drawSnow);
}

function startSnow() {
  cancelAnimationFrame(frame);
  previousTime = 0;
  resizeSnow();
  drawSnow(0);
}

if (context) {
  window.addEventListener('resize', startSnow);
  motion.addEventListener('change', startSnow);
  startSnow();
}

const locket = document.querySelector('#snow-photo');
const frost = locket.querySelector('.frost');
const wind = locket.querySelector('.locket-wind');
const windContext = wind.getContext('2d');
let windFrame = 0;

function makeIceCrystal() {
  // Scatter starts on the heart's glass rather than in the surrounding paper.
  let x, y;
  do {
    x = Math.random() * 2.3 - 1.15;
    y = Math.random() * 2.25 - 1.06;
  } while ((x*x + y*y - 1) ** 3 - x*x*y*y*y > 0);
  return {
    x: .496 + x * .245, y: .595 - y * .197,
    depth: Math.random(), drift: Math.random(), phase: Math.random() * Math.PI * 2
  };
}

function drawGlint(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + radius*.13, y - radius*.1, x + radius*.8, y);
  ctx.quadraticCurveTo(x + radius*.13, y + radius*.1, x, y + radius);
  ctx.quadraticCurveTo(x - radius*.13, y + radius*.1, x - radius*.8, y);
  ctx.quadraticCurveTo(x - radius*.13, y - radius*.1, x, y - radius);
  ctx.fill();
}

locket.addEventListener('click', event => {
  cancelAnimationFrame(windFrame);
  const first = !locket.classList.contains('cleared');
  const bounds = locket.getBoundingClientRect();
  const size = bounds.width;
  const startX = event.detail ? (event.clientX - bounds.left) / size : .5;
  const startY = event.detail ? (event.clientY - bounds.top) / size : .59;
  const clear = () => {
    locket.classList.add('cleared');
    locket.setAttribute('aria-label', 'Send another swirl of snow from the heart locket');
  };
  if (motion.matches || !windContext || !size) {
    clear();
    return;
  }
  const viewport = wind.getBoundingClientRect();
  const density = Math.min(devicePixelRatio || 1, 2);
  wind.width = Math.round(viewport.width * density);
  wind.height = Math.round(viewport.height * density);
  windContext.setTransform(density, 0, 0, density,
    (bounds.left - viewport.left) * density, (bounds.top - viewport.top) * density);
  const crystals = Array.from({ length: 240 }, makeIceCrystal);
  const began = performance.now();
  const dir = startX > .63 ? -1 : 1;
  const frostRect = frost.getBoundingClientRect();
  const cx = startX * size + bounds.left - frostRect.left;
  const cy = startY * size + bounds.top - frostRect.top;

  function blow(now) {
    const t = (now - began) / 1000;
    const ctx = windContext;
    ctx.clearRect(-size, -size, size*3, size*3);
    if (motion.matches || t > 1.8) {
      clear();
      return;
    }
    if (first && !locket.classList.contains('cleared')) {
      const radius = t * size * 1.4;
      frost.style.maskImage = 'radial-gradient(circle at '+cx+'px '+cy+'px, transparent '+Math.max(0,radius-size*.11)+'px, black '+radius+'px)';
      if (t >= .92) clear();
    }
    for (const ice of crystals) {
      const delay = Math.hypot(ice.x - startX, ice.y - startY) * .56;
      const progress = (t - delay) / (.76 + ice.depth * .55);
      if (progress <= 0 || progress >= 1) continue;
      const push = 1 - (1 - progress) ** 1.8;
      const sweep = dir * (.17 + ice.depth*.5) + (ice.x - startX)*.32;
      const x = (ice.x + push*sweep + .034*Math.sin(ice.phase + progress*8)*push)*size;
      const y = (ice.y - push*(.12+.38*ice.drift) + .12*progress**2 + .035*Math.sin(push*7+ice.phase)*push)*size;
      const flash = Math.max(0,Math.sin(ice.phase + 11*progress))**3;
      ctx.globalAlpha = Math.min(1,progress*10,(1-progress)*3);
      ctx.fillStyle = ice.depth > .65 ? '#fff8d9' : '#f7fcff';
      if (ice.depth > .77) {
        const radius = (.006 + flash*.014)*size;
        ctx.shadowColor = '#e7c57c';
        ctx.shadowBlur = 4*density*flash;
        drawGlint(ctx,x,y,radius);
        ctx.shadowBlur = 0;
      } else {
        ctx.beginPath();
        ctx.ellipse(x,y,(.002+ice.depth*.006)*size,(.002+ice.depth*.003)*size,-.4,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    windFrame = requestAnimationFrame(blow);
  }
  windFrame = requestAnimationFrame(blow);
});
