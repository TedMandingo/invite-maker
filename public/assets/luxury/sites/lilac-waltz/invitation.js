const video = document.querySelector('#opening-video');
const watch = document.querySelector('#watch');
const opening = document.querySelector('.opening');
const cover = opening.querySelector('.envelope-cover');
const filmNext = opening.querySelector('a.film-next[hidden]');
const danceTitle = opening.querySelector('.dance-title');
const filmStatus = opening.querySelector('.film-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Consecutive pieces of one MP4, remuxed from the wedding film without re-encoding.
const partSizes = [592969, 1211335, 1545017, 1356270, 1450234, 1481564, 1508343, 1506938, 1631146, 1709534, 1747744, 1567650, 1242368, 809098, 46457];
const filmBytes = partSizes.reduce((sum, size) => sum + size, 0);
const duration = 361 / 24;
const codec = 'video/mp4; codecs="avc1.640029"';
const pieces = [];
let received = 0;
let bytesPerSecond = 0;
let loading = false;
let requestedPlayback = false;
let starting = false;
let mode = 'idle';
let reconnectTimer;
let retryDelay = 500;
let nativeWatchdog;
let bufferEnd = -1;
let lastAdvance = 0;
const nativeFilm = 'assets/waltz/original.mp4?v=source-361';
let lastPosition = 0;
let sourceStarted = false;
let mediaSource;
let sourceBuffer;
let nextAppend = 0;
let blobReady = false;
let objectUrl;
let heldFrame;

let decodeTimer;

function setFinale(visible) {
  opening.classList.toggle('is-finished', visible);
  danceTitle.classList.toggle('visible', visible);
  danceTitle.setAttribute('aria-hidden', String(!visible));
  filmNext.hidden = !visible;
}
function clearStatus() {
  filmStatus.hidden = true;
}
function waitForFilm() {
  if (!requestedPlayback || document.hidden) return;
  let message = 'Opening your invitation…';
  if (navigator.onLine === false) message = 'Waiting for connection…';
  else if (mode === 'pieces' && received) message = 'Opening… ' + Math.floor(100 * received / filmBytes) + '%';
  if (filmStatus.textContent !== message) filmStatus.textContent = message;
  filmStatus.hidden = false;
}
function revealFilmFrame() {
  if (!requestedPlayback || video.readyState < 2) return;
  opening.classList.add('frame-visible', 'is-playing');
  heldFrame?.remove();
  heldFrame = null;
  clearStatus();
}
function holdFrame() {
  if (heldFrame || !opening.classList.contains('frame-visible') || video.readyState < 2) return;
  const frame = document.createElement('canvas');
  frame.width = video.videoWidth;
  frame.height = video.videoHeight;
  const context = frame.getContext('2d');
  if (!context) return;
  try { context.drawImage(video, 0, 0); } catch { return; }
  frame.className = 'held-frame';
  frame.setAttribute('aria-hidden', 'true');
  cover.after(frame);
  heldFrame = frame;
}
function startNative() {
  mode = 'native';
  video.preload = 'auto';
  const worker = navigator.serviceWorker?.controller;
  video.src = worker?.scriptURL.endsWith('/film-cache-v19.js')
    ? 'assets/waltz/original.mp4?edition=master-v1' : nativeFilm;
}
function needsBuffer() {
  const net = navigator.connection;
  // A rounded downlink estimate is often low even on fast Wi-Fi. Trust an explicit constrained mode.
  return net && (net.saveData || ['slow-2g', '2g', '3g'].includes(net.effectiveType));
}
function prepareFilm() {
  if (mode === 'idle') {
    if (needsBuffer()) switchToPieces();
    else startNative();
  } else if (mode === 'pieces') loadFilm();
}
function switchToPieces() {
  if (mode === 'pieces') return;
  clearInterval(nativeWatchdog);
  holdFrame();
  mode = 'pieces';
  video.pause();
  video.removeAttribute('src');
  video.load();
  starting = false;
  loadFilm();
  waitForFilm();
}
function watchNativeProgress() {
  clearInterval(nativeWatchdog);
  lastAdvance = performance.now();
  bufferEnd = -1;
  nativeWatchdog = setInterval(() => {
    if (mode !== 'native' || !requestedPlayback || document.hidden) return;
    const buffered = video.buffered;
    const end = buffered.length ? buffered.end(buffered.length - 1) : 0;
    if (end > bufferEnd) {
      bufferEnd = end;
      lastAdvance = performance.now();
    }
    // A slowly growing native buffer is healthy. Recover only when both clocks stop.
    if (performance.now() - lastAdvance > 6000) switchToPieces();
  }, 750);
}
function nativeControls() {
  clearInterval(nativeWatchdog);
  clearStatus();
  video.controls = true;
  if (video.readyState >= 2) opening.classList.add('frame-visible');
}
function beginNativePlayback() {
  watchNativeProgress();
  // Call play directly in the tap handler, including when metadata is still loading.
  video.play().catch(error => {
    if (!requestedPlayback || mode !== 'native' || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') nativeControls();
    else switchToPieces();
  });
}

// Use the bytes already in memory if a browser needs a complete, seekable file.
function useCompleteFile() {
  if (blobReady) return;
  if (mediaSource) {
    holdFrame();
    mediaSource = null;
    sourceBuffer = null;
    starting = false;
    video.pause();
  }
  if (pieces.length < partSizes.length) return;
  clearTimeout(decodeTimer);
  blobReady = true;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(new Blob(pieces, {type:'video/mp4'}));
  video.src = objectUrl;
  video.load();
}
function tryPlay() {
  if (mode !== 'pieces') return;
  if (!requestedPlayback || starting || !video.paused || video.ended || document.hidden) return;
  if (video.readyState < 2 || (!blobReady && !sourceBuffer)) return;
  if (!blobReady && pieces.length < partSizes.length) {
    const buffered = video.buffered;
    const ahead = buffered.length ? buffered.end(buffered.length - 1) - video.currentTime : 0;
    const secondsLeft = Math.max(0, duration - video.currentTime);
    // Compare the remaining download with the remaining dance before lifting the cover.
    if (ahead < .32 || !bytesPerSecond || (filmBytes - received) / bytesPerSecond * 1.35 > secondsLeft) return;
  }
  if (lastPosition > video.currentTime + .3) {
    const buffered = video.buffered;
    if (!blobReady && (!buffered.length || buffered.end(buffered.length - 1) <= lastPosition)) return;
    video.currentTime = lastPosition;
  }
  starting = true;
  const activeUrl = video.src;
  video.play().catch(error => {
    if (!requestedPlayback || activeUrl !== video.src || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') nativeControls();
    else if (!blobReady) useCompleteFile();
    else nativeControls();
  }).finally(() => { starting = false; });
}
function appendAvailable() {
  if (!sourceBuffer || sourceBuffer.updating || mediaSource?.readyState !== 'open') return;
  try {
    if (nextAppend < pieces.length) {
      sourceBuffer.appendBuffer(pieces[nextAppend]);
      nextAppend++;
    } else if (pieces.length === partSizes.length) {
      mediaSource.endOfStream();
    }
  } catch { useCompleteFile(); }
}
function attachPlayer() {
  sourceStarted = true;
  video.preload = 'auto';
  const Source = window.MediaSource || window.ManagedMediaSource;
  if (!Source?.isTypeSupported(codec)) return;
  try {
    const media = new Source();
    mediaSource = media;
    media.addEventListener('sourceopen', () => {
      if (mediaSource !== media || sourceBuffer) return;
      try {
        sourceBuffer = media.addSourceBuffer(codec);
        sourceBuffer.addEventListener('error', useCompleteFile, {once:true});
        sourceBuffer.addEventListener('updateend', () => { appendAvailable(); tryPlay(); });
        appendAvailable();
      } catch { useCompleteFile(); }
    }, {once:true});
    objectUrl = URL.createObjectURL(media);
    video.src = objectUrl;
  } catch { useCompleteFile(); }
}
async function fetchPiece(index, retry) {
  const size = partSizes[index];
  const path = 'assets/waltz-master-v1/' + String(index).padStart(2, '0') + '.mp4';
  const controller = new AbortController();
  let idleTimer;
  function expectBytes() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => controller.abort(), 20000);
  }
  try {
    expectBytes();
    const response = await fetch(path, {signal:controller.signal, cache:retry ? 'reload' : 'force-cache'});
    if (!response.ok || response.headers.get('Content-Type')?.includes('text/html')) throw new Error('Film transfer failed');
    const reader = response.body?.getReader();
    if (!reader) {
      // Older browsers deliver the entire short part in one operation.
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => controller.abort(), 90000);
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength !== size) throw new Error('Incomplete film');
      return new Uint8Array(buffer);
    }
    const part = new Uint8Array(size);
    let offset = 0;
    while (true) {
      expectBytes();
      const {done, value} = await reader.read();
      if (done) break;
      part.set(value, offset);
      offset += value.byteLength;
      if (!filmStatus.hidden && requestedPlayback) {
        const label = 'Opening… ' + Math.floor(100 * (received + offset) / filmBytes) + '%';
        if (filmStatus.textContent !== label) filmStatus.textContent = label;
      }
    }
    if (offset !== size) throw new Error('Incomplete film');
    return part;
  } finally { clearTimeout(idleTimer); }
}
async function loadFilm() {
  if (!sourceStarted) attachPlayer();
  if (loading || navigator.onLine === false || pieces.length === partSizes.length) return;
  clearTimeout(reconnectTimer);
  loading = true;
  try {
    while (pieces.length < partSizes.length) {
      // Leave bandwidth to the invitation if the guest scrolls past an unopened film.
      if (!requestedPlayback && (document.hidden || opening.getBoundingClientRect().bottom <= 0)) return;
      const index = pieces.length;
      const start = performance.now();
      const part = await fetchPiece(index, retryDelay > 500);
      retryDelay = 500;
      const rate = part.byteLength * 1000 / Math.max(1, performance.now() - start);
      bytesPerSecond = bytesPerSecond ? .5 * bytesPerSecond + .5 * rate : rate;
      received += part.byteLength;
      pieces.push(part);
      appendAvailable();
      tryPlay();
    }
    if (!mediaSource) useCompleteFile();
    else decodeTimer = setTimeout(() => { if (!sourceBuffer || video.readyState < 2) useCompleteFile(); }, 1800);
  } catch {
    if (requestedPlayback) {
      waitForFilm();
      if (navigator.onLine !== false) {
        reconnectTimer = setTimeout(loadFilm, retryDelay);
        retryDelay = Math.min(8000, retryDelay * 2);
      }
    }
  } finally { loading = false; }
}
function warmFilm() {
  if (!document.hidden && !location.hash && !navigator.connection?.saveData && opening.getBoundingClientRect().bottom > 0) prepareFilm();
}
// Start the film during the poster download. Give the first visit a short window
// to attach the byte-range cache. A tap always bypasses this window.
if (navigator.serviceWorker && !navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', warmFilm, {once:true});
  setTimeout(warmFilm, 250);
} else warmFilm();
watch.addEventListener('pointerdown', prepareFilm, {once:true, passive:true});

function startFilm(replay = false) {
  if (requestedPlayback && !replay) return;
  video.controls = false;
  setFinale(false);
  watch.hidden = true;
  requestedPlayback = true;
  if (replay || video.ended) {
    lastPosition = 0;
    heldFrame?.remove(); heldFrame = null;
    opening.classList.remove('frame-visible', 'is-playing');
    if (video.readyState >= 1) video.currentTime = 0;
  }
  if (blobReady && video.error) video.load();
  prepareFilm();
  waitForFilm();
  if (mode === 'native') beginNativePlayback();
  else tryPlay();
}
function leaveFilm() {
  if (!requestedPlayback) return;
  requestedPlayback = false;
  clearStatus();
  clearInterval(nativeWatchdog);
  clearTimeout(reconnectTimer);
  video.pause();
  watch.querySelector('small').textContent = lastPosition > 0 ? 'Tap to continue' : 'Tap to open';
  watch.hidden = false;
}
video.addEventListener('loadedmetadata', () => {
  if (blobReady && lastPosition > 0 && lastPosition < duration) video.currentTime = lastPosition;
});
video.addEventListener('canplay', tryPlay);
video.addEventListener('loadeddata', tryPlay);
video.addEventListener('playing', () => {
  if (!requestedPlayback) { video.pause(); return; }
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(revealFilmFrame);
});
video.addEventListener('waiting', () => {
  if (requestedPlayback) {
    waitForFilm();
    if (mode === 'pieces' && !blobReady && pieces.length < partSizes.length && video.currentTime > .1) video.pause();
  }
});
video.addEventListener('timeupdate', () => {
  if (!requestedPlayback || video.currentTime <= lastPosition) return;
  lastAdvance = performance.now();
  lastPosition = video.currentTime;
  if (heldFrame || !opening.classList.contains('frame-visible') || !filmStatus.hidden) revealFilmFrame();
  if (lastPosition >= 3) warmArtwork();
});
video.addEventListener('error', () => {
  if (mode === 'native') switchToPieces();
  else if (mode === 'pieces' && !blobReady) useCompleteFile();
  else if (requestedPlayback) nativeControls();
});
video.addEventListener('ended', () => {
  if (!requestedPlayback || !video.ended) return;
  revealFilmFrame();
  requestedPlayback = false;
  clearInterval(nativeWatchdog);
  video.controls = false;
  setFinale(true);
  warmArtwork();
  if (opening.contains(document.activeElement) || document.activeElement === document.body) filmNext.focus({preventScroll:true});
});
watch.addEventListener('click', () => startFilm());
filmNext.addEventListener('click', warmArtwork);
window.addEventListener('offline', () => { if (requestedPlayback && video.readyState < 3) waitForFilm(); });
window.addEventListener('online', () => {
  if (!requestedPlayback) return;
  if (mode === 'native' && video.paused) beginNativePlayback();
  if (mode === 'pieces') { loadFilm(); tryPlay(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearStatus();
  else if (requestedPlayback && video.paused) {
    waitForFilm();
    if (mode === 'native') beginNativePlayback();
    else { loadFilm(); tryPlay(); }
  }
});
window.addEventListener('pagehide', leaveFilm);
document.querySelector('#replay').addEventListener('click', () => {
  window.scrollTo({top:0, behavior:'instant'});
  startFilm(true);
});

// Paint every section immediately. Fetch nearby illustrations first and quietly
// decode the rest in document order, even if the guest never plays the opening.
const artSections = [...document.querySelectorAll('main > :is(section,footer)')];
let artObserver;
function warmArtwork() {
  if (artObserver || !('IntersectionObserver' in window)) return;
  artObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      for (const image of target.querySelectorAll('img[loading=lazy]')) image.loading = 'eager';
      artObserver.unobserve(target);
    }
  }, {rootMargin:'220% 0px'});
  artSections.forEach(section => artObserver.observe(section));
}
warmArtwork();
async function loadRemainingArt() {
  const images = [...document.querySelectorAll('main img[loading=lazy]')];
  for (const image of images) {
    image.fetchPriority = 'low';
    image.loading = 'eager';
    try { await image.decode(); } catch {}
  }
}
setTimeout(loadRemainingArt, 400);

// Keep whole words intact so the English display face keeps its kerning.
const titleElements = document.querySelectorAll('.panel h2, .program h2, .letter-title, .finale .signature, .farewell');
for (const title of titleElements) {
  const words = title.textContent.trim().split(/\s+/);
  title.textContent = '';
  words.forEach((word, index) => {
    if (index) title.append(' ');
    const span = document.createElement('span');
    span.className = 'title-word';
    span.textContent = word;
    span.style.setProperty('--order', index);
    title.append(span);
  });
}
if ('IntersectionObserver' in window) {
  const arrivalObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, {threshold: .08});
  document.querySelectorAll('.reveal, .finale, .letter-title, .panel h2, .program h2, .finale .signature, .farewell')
    .forEach(element => arrivalObserver.observe(element));
}

function replayEffect(element, className) {
  if (reducedMotion.matches) return;
  element.classList.remove(className);
  // Commit the previous frame before replaying the same gesture.
  void element.offsetWidth;
  element.classList.add(className);
}

const form = document.querySelector('#guest-form');
const book = document.querySelector('.guest-book');
const nameInput = form.elements.namedItem('name');
const inkName = document.querySelector('#ink-name');
const entryFields = document.querySelector('#entry-fields');
const editEntry = document.querySelector('#edit-entry');
const response = document.querySelector('#response');
const storageKey = 'lilac-waltz-demo-rsvp';

function writeName() {
  const name = nameInput.value.trim();
  const letters = Array.from(name);
  // The full name remains in the editable field and the saved entry.
  inkName.textContent = letters.length > 58 ? letters.slice(0, 57).join('') + '…' : name || 'Your name';
  inkName.parentElement.classList.toggle('compact', letters.length > 24);
}

function showSignedEntry() {
  writeName();
  book.classList.add('is-signed');
  entryFields.hidden = true;
  editEntry.hidden = false;
  response.textContent = 'Your guest book entry is saved on this device.';
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (typeof saved?.name === 'string' && saved.name.trim() && ['yes', 'no'].includes(saved.attendance)) {
    nameInput.value = saved.name;
    form.elements.attendance.value = saved.attendance;
    form.elements.notes.value = typeof saved.notes === 'string' ? saved.notes : '';
    showSignedEntry();
  }
} catch {
  // A guest can still fill in a fresh entry when local storage is unavailable.
}
nameInput.addEventListener('input', () => {
  nameInput.setCustomValidity('');
  writeName();
  replayEffect(book, 'writing');
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  nameInput.value = nameInput.value.trim();
  nameInput.setCustomValidity(nameInput.value ? '' : 'Please enter your name.');
  if (!form.reportValidity()) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(new FormData(form))));
  } catch {
    response.textContent = 'Your entry could not be saved on this device. Your details are still here.';
    return;
  }
  book.classList.remove('writing');
  showSignedEntry();
  replayEffect(book, 'signing');
  editEntry.focus({preventScroll: true});
  book.scrollIntoView({block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
});
editEntry.addEventListener('click', () => {
  entryFields.hidden = false;
  editEntry.hidden = true;
  book.classList.remove('is-signed', 'signing');
  response.textContent = '';
  nameInput.focus();
});

const dateStory = document.querySelector('.date-story');
const dateStage = dateStory.querySelector('.date-stage');
const dateCard = dateStory.querySelector('.date-card');
let revealFrame = 0;
let keepsakeNearby = true;
let previousOpening = null;
const boxTrigger = dateStory.querySelector('.box-trigger');

function updateKeepsake() {
  const distance = dateStory.offsetHeight - dateStage.offsetHeight;
  const scroll = -dateStory.getBoundingClientRect().top;
  const progress = reducedMotion.matches || distance <= 0
    ? 1
    : Math.max(0, Math.min(1, scroll / (distance * 0.8)));
  // Ease away from the closed position, then settle on the open hinge.
  const easedOpening = progress * progress * (3 - 2 * progress);
  const value = easedOpening.toFixed(3);
  if (value !== previousOpening) dateStage.style.setProperty('--opening', value);
  previousOpening = value;
  dateCard.inert = progress < 0.74;
  if (progress >= 0.74 && document.activeElement === boxTrigger) {
    dateCard.querySelector('a').focus({preventScroll: true});
  }
  boxTrigger.hidden = progress >= 0.74;
  revealFrame = 0;
}

function requestKeepsakeUpdate() {
  if (keepsakeNearby && !revealFrame) revealFrame = requestAnimationFrame(updateKeepsake);
}

window.addEventListener('scroll', requestKeepsakeUpdate, {passive: true});
window.addEventListener('resize', requestKeepsakeUpdate);
reducedMotion.addEventListener('change', requestKeepsakeUpdate);
updateKeepsake();
if ('IntersectionObserver' in window) {
  const keepObserver = new IntersectionObserver(([entry]) => {
    keepsakeNearby = entry.isIntersecting;
    if (keepsakeNearby) requestKeepsakeUpdate();
  }, {rootMargin:'100px'});
  keepObserver.observe(dateStory);
}

boxTrigger.addEventListener('click', () => {
  const offset = dateStory.offsetHeight - dateStage.offsetHeight;
  window.scrollTo({
    top: window.scrollY + dateStory.getBoundingClientRect().top + offset * 0.85,
    behavior: reducedMotion.matches ? 'instant' : 'smooth'
  });
});

const letter = document.querySelector('.letter details');
const summary = letter.querySelector('summary');
const sheetSlot = letter.querySelector('.letter-slot');
const sheet = letter.querySelector('.letter-sheet');
const letterAction = letter.querySelector('.letter-action');
let sheetMotion;
let letterExpanded = letter.open;
summary.setAttribute('aria-expanded',String(letterExpanded));
summary.addEventListener('click',event => {
  event.preventDefault();
  const from = letter.open ? sheetSlot.getBoundingClientRect().height : 0;
  sheetMotion?.cancel();
  letterExpanded = !letterExpanded;
  summary.setAttribute('aria-expanded',String(letterExpanded));
  letterAction.textContent = letterExpanded ? 'Fold the letter' : 'Break the seal';
  if (reducedMotion.matches || !sheetSlot.animate) {letter.open = letterExpanded;return;}
  letter.open = true;
  const to = letterExpanded ? sheet.getBoundingClientRect().height : 0;
  const motion = sheetSlot.animate([{height:from+'px'},{height:to+'px'}],{
    duration:letterExpanded ? 880 : 700, easing:'cubic-bezier(.36,.04,.22,1)', fill:'both'
  });
  sheetMotion = motion;
  motion.onfinish = () => {
    if (motion !== sheetMotion) return;
    letter.open = letterExpanded;
    motion.cancel();
    sheetMotion = undefined;
  };
});

const weddingDay = document.querySelector('.wedding-day');
const dayNote = document.querySelector('#day-note');
const calendarPrompt = document.querySelector('.calendar-prompt');
weddingDay.addEventListener('click', () => {
  const expanded = weddingDay.getAttribute('aria-expanded') !== 'true';
  weddingDay.setAttribute('aria-expanded', String(expanded));
  weddingDay.setAttribute('aria-label', 'Saturday, August 21. ' + (expanded ? 'Hide' : 'Show') + ' wedding times');
  dayNote.hidden = !expanded;
  calendarPrompt.textContent = expanded ? 'Saturday, August 21' : 'Touch the starred date';
});

const silk = document.querySelector('.silk-preview');
const swatches = document.querySelector('.sewn-swatches');
const silkName = document.querySelector('#silk-name');
const sketch = silk.querySelector('.gown-sketch');
function showTexture() {
  if (sketch.naturalWidth) silk.classList.add('texture-ready');
}
function decodeSketch() {
  if (sketch.decode) sketch.decode().then(showTexture,showTexture);
  else showTexture();
}
if (sketch.complete) decodeSketch();
else sketch.addEventListener('load',decodeSketch,{once:true});
swatches.addEventListener('change',event => {
  const swatch = event.target;
  if (!swatch.matches('input[name="silk"]')) return;
  silk.dataset.tone = swatch.value;
  silkName.textContent = swatch.labels[0].textContent.trim() + ' silk';
});

const theatre = document.querySelector('.paper-theatre');
const stage = theatre.querySelector('.stage-frame');
const setArt = theatre.querySelector('.set-art');
const openingPlaybill = theatre.querySelector('.open-playbill');
const stageControls = theatre.querySelector('.theatre-controls');
const captions = Array.from(theatre.querySelectorAll('.scene-captions li'));
const couple = theatre.querySelector('.paper-couple');
const nextScene = theatre.querySelector('.scene-next');
const drape = theatre.querySelector('.drape-left');
const sceneCount = theatre.querySelector('.scene-count');
const backdrops = new Map();
let currentScene = 0;
let requestedScene = 0;
let movingCurtain = false;
let touchOrigin = null;

function loadBackdrop(index) {
  if (!backdrops.has(index)) {
    const image = new Image();
    image.src = 'assets/stage-' + captions[index].dataset.set + '.webp';
    const ready = image.decode ? image.decode().then(() => true, () => false) : Promise.resolve(true);
    backdrops.set(index, {image, ready});
  }
  return backdrops.get(index);
}

function showScene(index) {
  captions[currentScene].hidden = true;
  currentScene = index;
  const caption = captions[index];
  setArt.src = loadBackdrop(index).image.src;
  caption.hidden = false;
  couple.hidden = caption.dataset.set !== 'dance';
  sceneCount.textContent = 'Scene ' + (index + 1) + ' of ' + captions.length;
  if (!navigator.connection?.saveData) loadBackdrop((index + 1) % captions.length);
}

function waitForDrape() {
  if (reducedMotion.matches || !drape.getAnimations) return Promise.resolve();
  // Read the transition created by the new curtain position.
  getComputedStyle(drape).transform;
  return Promise.allSettled(drape.getAnimations().map(animation => animation.finished));
}

async function changeBehindCurtain() {
  movingCurtain = true;
  try {
    do {
      theatre.dataset.curtains = 'closed';
      await waitForDrape();
      // A quick series of swipes may choose a new destination while the silk is closed.
      let destination;
      do {
        destination = requestedScene;
        await Promise.race([
          loadBackdrop(destination).ready,
          new Promise(resolve => setTimeout(resolve, 850))
        ]);
      } while (destination !== requestedScene);
      showScene(destination);
      theatre.dataset.curtains = 'open';
      await waitForDrape();
    } while (currentScene !== requestedScene);
  } finally {
    theatre.dataset.curtains = 'open';
    movingCurtain = false;
  }
}

openingPlaybill.addEventListener('click', () => {
  theatre.dataset.open = 'true';
  theatre.dataset.curtains = 'open';
  stageControls.hidden = false;
  openingPlaybill.hidden = true;
  nextScene.focus({preventScroll: true});
  loadBackdrop(1);
});
function moveScene(direction) {
  if (theatre.dataset.open !== 'true') return;
  requestedScene = (requestedScene + direction + captions.length) % captions.length;
  if (reducedMotion.matches && !movingCurtain) {
    showScene(requestedScene);
    return;
  }
  if (!movingCurtain) changeBehindCurtain();
}
nextScene.addEventListener('click', () => moveScene(1));
theatre.querySelector('.scene-back').addEventListener('click', () => moveScene(-1));
theatre.addEventListener('keydown', (event) => {
  if (theatre.dataset.open === 'true' && ['ArrowRight', 'ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    moveScene(event.key === 'ArrowRight' ? 1 : -1);
  }
});
stage.addEventListener('touchstart', (event) => {
  touchOrigin = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
stage.addEventListener('touchcancel', () => { touchOrigin = null; });
stage.addEventListener('touchend', (event) => {
  if (!touchOrigin || !event.changedTouches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchOrigin.clientX;
  const dy = end.clientY - touchOrigin.clientY;
  touchOrigin = null;
  if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy) * 1.3) moveScene(dx < 0 ? 1 : -1);
}, {passive: true});

const table = document.querySelector('.table-setting');
const answerCard = document.querySelector('#cloche-answer');
const questions = Array.from(document.querySelectorAll('.note-questions button'));
for (const question of questions) {
  question.addEventListener('click', () => {
    questions.forEach(button => button.setAttribute('aria-pressed', String(button === question)));
    answerCard.textContent = question.dataset.answer;
    table.dataset.lifted = 'true';
    replayEffect(table, 'serving');
  });
}

// Scroll supplies depth on touch screens. A fine pointer can also move the light.
const depthObjects = document.querySelectorAll('[data-depth]');
const nearby = new Set();
let depthFrame = 0;
function refreshDepth() {
  depthFrame = 0;
  if (reducedMotion.matches) return;
  for (const object of nearby) {
    const rect = object.getBoundingClientRect();
    const position = (window.innerHeight / 2 - rect.top - rect.height / 2) / window.innerHeight;
    const turn = Math.max(-1, Math.min(1, position * 1.65));
    object.style.setProperty('--tilt', (turn * 5).toFixed(2) + 'deg');
    object.style.setProperty('--drift', (turn * 7).toFixed(2) + 'px');
  }
}
function queueDepth() {
  if (nearby.size && !depthFrame && !reducedMotion.matches) depthFrame = requestAnimationFrame(refreshDepth);
}
if ('IntersectionObserver' in window) {
  const depthObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) nearby.add(entry.target);
      else nearby.delete(entry.target);
    }
    queueDepth();
  });
  depthObjects.forEach(object => depthObserver.observe(object));
  window.addEventListener('scroll', queueDepth, {passive: true});
  window.addEventListener('resize', queueDepth);
  reducedMotion.addEventListener('change', queueDepth);
}
for (const object of depthObjects) {
  object.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const rect = object.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    object.style.setProperty('--turn', (x * 9).toFixed(2) + 'deg');
  });
  object.addEventListener('pointerleave', () => object.style.removeProperty('--turn'));
}

// A small, fixed constellation twinkles independently of scrolling.
const constellation = [
  [14, 17, 15, 5.2], [79, 12, 8, 4.1], [91, 48, 14, 6.1],
  [21, 58, 8, 3.9], [70, 72, 12, 4.8], [8, 83, 7, 5.7],
  [32, 7, 4, 3.2], [86, 88, 5, 5.3], [9, 41, 5, 4.4]
];
for (const field of document.querySelectorAll('.star-field')) {
  for (const [x, y, size, seconds] of constellation) {
    const star = document.createElement('i');
    star.style.left = x + '%';
    star.style.top = y + '%';
    star.style.setProperty('--size', size + 'px');
    star.style.animationDuration = seconds + 's';
    star.style.animationDelay = -(x % 7) + 's';
    field.append(star);
  }
}

if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = entry.target;
      const field = scene.querySelector('.star-field');
      if (field) field.classList.toggle('sleeping', !entry.isIntersecting);
      scene.classList.toggle('art-onstage', entry.isIntersecting);
      if (scene === opening && !entry.isIntersecting && entry.boundingClientRect.bottom <= 0 && requestedPlayback) {
        leaveFilm();
      }
    }
  });
  [opening, dateStory, document.querySelector('.program'), document.querySelector('.finale')]
    .forEach(scene => visibility.observe(scene));
}
