'use strict';

const card = document.querySelector('.card');
const glass = document.querySelector('#glass');
const film = document.querySelector('#film');
const trace = document.querySelector('#fingertip');
const letter = document.querySelector('.letter');
const sound = document.querySelector('.sound');
const replay = document.querySelector('.replay');
const statusText = document.querySelector('.status');
const instruction = document.querySelector('.instruction');
const ink = [...document.querySelectorAll('.ink')];
const fps = 24;
const firstInk = 315 / fps;
const filmEnd = 361 / fps;
const handoff = 5.208;
const words = [[0,1.16],[.97,.87],[1.50,.79],[2.03,.86],[2.89,1.15],[3.84,.72],[4.66,.74]];
const [nameStart, nameDuration] = words[words.length - 1];
const written = words.map(()=>0);
let started = false, finished = false, released = false, pending = false;
let watchdog = 0;
let blocked = false, showLoading = false, waitTimer = 0, afterEnd = 0, lastShown = 0;
const player = prepareOriginalMovie(film, tryPlaying, reconnect);
function paintInk(time) {
  if (time < firstInk) return;
  letter.hidden = false;
  words.forEach(([start,duration],i) => {
    const progress = Math.min(1, Math.max(0,(time-firstInk-start)/duration));
    if (progress === written[i]) return;
    written[i] = progress;
    ink[i].style.setProperty('--ink', progress*105+'%');
    ink[i].style.setProperty('--density', Math.min(1,progress*7));
  });
}
function frame(time) {
  if (!started || finished || !released || film.seeking || film.paused) return;
  lastShown = time;
  if (!card.classList.contains('live')) card.classList.add('live');
  const proportion = Math.max(0, Math.min(1,(time-handoff+.46)/.92));
  if (proportion > 0 && !glass.hidden) trace.style.opacity = String(1-proportion*proportion*(3-2*proportion));
  if (proportion === 1 && !glass.hidden) glass.hidden = true;
  if (sound.hidden !== (time >= firstInk-.32)) sound.hidden = time >= firstInk-.32;
  paintInk(time);
}
if ('requestVideoFrameCallback' in film) {
  function presented(now, meta) { frame(meta.mediaTime); film.requestVideoFrameCallback(presented); }
  film.requestVideoFrameCallback(presented);
} else {
  let raf = 0;
  function tick() {
    if (film.paused || film.ended) {raf=0;return;}
    frame(film.currentTime);
    raf=requestAnimationFrame(tick);
  }
  film.addEventListener('playing',()=>{if (!raf) tick();});
}
function showControl(label) {
  glass.hidden = false;
  card.classList.add('needs-touch');
  instruction.textContent = label;
  statusText.textContent = '';
}
function reconnect() {
  pending=false;
  if (started && !finished) showControl('Touch to reconnect');
}
function updateWait() {
  if (!showLoading || blocked || player.failed || !started || finished || released) return;
  const next = player.percent < 100 ? 'Opening your letter · '+player.percent+'%' : 'Opening your letter…';
  if (statusText.textContent !== next) statusText.textContent = next;
}
function tryPlaying() {
  if (!started || finished || blocked || document.hidden) return;
  if (!player.canRoll()) {updateWait();return;}
  released=true;
  if (pending || !film.paused) return;
  play();
}
function play() {
  pending=true;
  film.play().then(()=>{pending=false;}).catch(err=>{
    pending=false;
    if (err.name==='AbortError') return;
    if (err.name==='NotAllowedError') {
      blocked=true;
      showControl('Touch to continue');
    } else if (player.failed) reconnect();
  });
}
film.addEventListener('playing', () => {
  if (!started || finished) return;
  if (!released && !player.canRoll()) { film.pause(); updateWait(); return; }
  released=true; blocked=false;
  card.classList.remove('needs-touch');
  statusText.textContent='';
});
for (const name of ['loadeddata','canplay','seeked','progress']) film.addEventListener(name, tryPlaying);
film.addEventListener('waiting', () => {
  if (started && !finished && released && !film.seeking && !player.canRoll()) {
    released = false;
    film.pause(); updateWait();
  }
});
function start() {
  if (finished) return;
  const needsUnlock = !started || blocked;
  started=true; blocked=false;
  card.classList.add('touched');
  card.classList.remove('needs-touch');
  player.retry();
  if (!watchdog) {
    let previousFrame = -1;
    watchdog = setInterval(()=>{
      if (!document.hidden && !blocked && !finished && player.percent === 100 && !player.failed && lastShown === previousFrame) {
        player.rescue(); tryPlaying();
      }
      previousFrame = lastShown;
    },2600);
  }
  if (!waitTimer) waitTimer=setTimeout(()=>{showLoading=true;updateWait();},1000);
  // A real gesture unlocks inline playback on phones. While it buffers the
  // locally painted wipe stays responsive and the first movie frame stays put.
  if (needsUnlock && film.currentSrc && film.paused && !pending && !player.canRoll()) play();
  else tryPlaying();
}
card.addEventListener('wipeopen', start);
film.addEventListener('ended', () => {
  if (!started || finished || film.currentTime < filmEnd-.25) return;
  clearInterval(watchdog); watchdog=0;
  finished=true; glass.hidden=true; sound.hidden=true; statusText.textContent='';
  const t=performance.now(), endTime=Math.max(lastShown,film.currentTime);
  function finish(now) {
    const time=endTime+(now-t)/1000;
    paintInk(time);
    if (time < firstInk + nameStart + nameDuration) afterEnd=requestAnimationFrame(finish);
    else replay.hidden=false;
  }
  afterEnd=requestAnimationFrame(finish);
});
sound.addEventListener('click', () => {
  film.muted=!film.muted;
  sound.setAttribute('aria-pressed',String(!film.muted));
  sound.setAttribute('aria-label',film.muted?'Turn sound on':'Mute sound');
});
replay.addEventListener('click', () => {
  cancelAnimationFrame(afterEnd); clearTimeout(waitTimer);
  started=false; finished=false; released=false; pending=false; blocked=false;
  lastShown=0; waitTimer=0; showLoading=false; written.fill(0);
  window.frost.reset();
  for (const word of ink) {word.style.removeProperty('--ink');word.style.removeProperty('--density');}
  replay.hidden=true; letter.hidden=true; glass.hidden=false;
  instruction.textContent='Wipe the glass';
  statusText.textContent='';card.classList.remove('live','touched','needs-touch');
  film.currentTime=0;
  glass.focus({preventScroll:true}); start();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden) tryPlaying();});
window.addEventListener('online',()=>{player.retry();tryPlaying();});
player.warm();
if (window.frost.armed) start();
