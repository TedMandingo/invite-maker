'use strict';

const frame = document.querySelector('.frame');
const film = document.querySelector('#film');
const openButton = document.querySelector('#open');
const cue = document.querySelector('#cue');
const statusText = document.querySelector('#status');
const readNow = document.querySelector('#read-now');
const greeting = document.querySelector('#greeting');
const letter = document.querySelector('#letter');
const sound = document.querySelector('#sound');
const again = document.querySelector('#again');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const inkStart = 7.54;
const inkEnd = 10.95;
const words = greeting.querySelector('p');
const message = words.textContent;
const letters = [];
words.setAttribute('aria-label', message);
words.replaceChildren();
for (const token of message.match(/\S+|\s+/g)) {
  if (!token.trim()) {
    words.append(document.createTextNode(token));
    continue;
  }
  const word = document.createElement('span');
  word.style.whiteSpace = 'nowrap';
  word.setAttribute('aria-hidden','true');
  for (const char of token) {
    const letter = document.createElement('span');
    letter.textContent = char;
    letter.className = 'ink-pending';
    letters.push(letter);
    word.append(letter);
  }
  words.append(word);
}
let visibleLetters = 0;
let lastInkTime = -1;
const clamp = value => Math.max(0, Math.min(1, value));

function syncInk(t) {
  if (t < inkStart) {
    if (!greeting.hidden) greeting.hidden = true;
    delete frame.dataset.inscribed;
    lastInkTime = -1;
    return;
  }
  if (lastInkTime === t || (lastInkTime >= inkEnd && t >= inkEnd)) return;
  lastInkTime = t;
  if (greeting.hidden) {
    greeting.hidden = false;
    frame.dataset.inscribed = '';
  }
  // The lid rises behind the bow between 7.54 and 8.16 seconds.
  const travel = clamp((t - inkStart) / .62);
  const top = 12 + 15.5 * (1-travel);
  greeting.style.setProperty('--ink-top',top.toFixed(2) + '%');
  const title = reducedMotion ? 1 : clamp((t - inkStart) / 1.16);
  greeting.style.setProperty('--ink-right',((1-title)*100).toFixed(2)+'%');
  const body = reducedMotion ? Number(t >= 8.46) : clamp((t-8.55)/(inkEnd-8.55));
  const count = Math.floor(body*letters.length);
  while (visibleLetters < count) letters[visibleLetters++].classList.remove('ink-pending');
  while (visibleLetters > count) letters[--visibleLetters].classList.add('ink-pending');
}

let wanted = false;
let playPending = false;
let troubleTimer;
let activation = 0;
const player = prepareMovie(film, resumeWhenReady, showRecovery);

function setPhase(value) {
  frame.dataset.phase = value;
}
function clearTrouble() {
  clearTimeout(troubleTimer);
  readNow.hidden = true;
}
function offerLetterIfDelayed() {
  clearTimeout(troubleTimer);
  troubleTimer = setTimeout(() => {
    if (wanted && !film.ended) readNow.hidden = false;
  }, 7500);
}
function showRecovery() {
  if (!wanted || frame.dataset.phase === 'ended') return;
  if (film.currentTime < .02) setPhase('loading');
  openButton.hidden = false;
  cue.textContent = 'Continue opening';
  openButton.setAttribute('aria-label','Continue opening the Christmas box');
  statusText.textContent = 'The film paused. Try again or open the letter.';
  readNow.hidden = false;
}
function playFilm() {
  if (!wanted || playPending || !film.paused || document.hidden) return;
  const session = activation;
  playPending = true;
  film.play().catch(error => {
    if (!wanted || session !== activation || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError' || player.failed) showRecovery();
  }).finally(() => {
    if (session === activation) playPending = false;
  });
}
function resumeWhenReady() {
  if (wanted && !film.ended && film.readyState >= 2) playFilm();
}
function start() {
  if (frame.dataset.phase === 'ended') return;
  wanted = true;
  if (film.currentTime < .02) setPhase('loading');
  cue.textContent = 'Opening…';
  statusText.textContent = 'Opening your Christmas box.';
  clearTrouble();
  offerLetterIfDelayed();
  player.retry();
  player.warm();
  if (film.currentSrc || film.src) playFilm();
}
function finish() {
  if (frame.dataset.phase === 'ended') return;
  wanted = false;
  activation++;
  playPending = false;
  film.pause();
  clearTrouble();
  const returnFocus = [openButton, readNow, sound].includes(document.activeElement);
  setPhase('ended');
  openButton.hidden = true;
  sound.hidden = true;
  syncInk(inkEnd);
  statusText.textContent = 'Your Christmas greeting is open. Scroll down to read your letter.';
  if (returnFocus) greeting.focus({preventScroll:true});
}
openButton.addEventListener('click', start);
function filmOnScreen() {
  if (!wanted || film.paused) return;
  clearTrouble();
  if (frame.dataset.phase !== 'playing') {
    setPhase('playing');
    openButton.hidden = true;
    sound.hidden = false;
    statusText.textContent = '';
  }
}
let frameCallback = null;
function followFilm() {
  if (!wanted || film.paused) return;
  if (!film.requestVideoFrameCallback) {
    filmOnScreen();
    syncInk(film.currentTime);
    return;
  }
  if (frameCallback !== null) return;
  frameCallback = film.requestVideoFrameCallback((_,metadata) => {
    frameCallback = null;
    if (!wanted || film.paused) return;
    filmOnScreen();
    if (metadata.mediaTime >= inkStart) syncInk(metadata.mediaTime);
    if (metadata.mediaTime < inkEnd) followFilm();
  });
}
film.addEventListener('playing', followFilm);
film.addEventListener('timeupdate', () => {
  if (!wanted || film.paused) return;
  // Also covers foregrounding a tab after Safari has suspended frame callbacks.
  if (!film.requestVideoFrameCallback || film.currentTime >= inkEnd) {
    filmOnScreen();
    if (film.currentTime >= inkStart) syncInk(film.currentTime);
  }
});
film.addEventListener('waiting', () => {if (wanted) offerLetterIfDelayed();});
film.addEventListener('canplay', resumeWhenReady);
film.addEventListener('loadeddata', resumeWhenReady);
film.addEventListener('ended', finish);
readNow.addEventListener('click', () => {
  finish();
  letter.focus({preventScroll:true});
  letter.scrollIntoView({behavior:reducedMotion?'instant':'smooth'});
});
sound.addEventListener('click', () => {
  film.muted = !film.muted;
  sound.textContent = film.muted ? 'Sound off' : 'Sound on';
  sound.setAttribute('aria-label',film.muted ? 'Turn sound on' : 'Mute sound');
  sound.setAttribute('aria-pressed',String(!film.muted));
});
again.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({top:0,behavior:'instant'});
  wanted = false;
  activation++;
  playPending = false;
  film.pause();
  clearTrouble();
  if (frameCallback !== null) film.cancelVideoFrameCallback(frameCallback);
  frameCallback = null;
  syncInk(0);
  openButton.hidden = false;
  openButton.focus({preventScroll:true});
  setPhase('closed');
  if (film.readyState >= 1) film.currentTime = 0;
  start();
});
document.addEventListener('visibilitychange',()=>{if (!document.hidden) resumeWhenReady();});
window.addEventListener('online',()=>{player.retry();resumeWhenReady();});
if (reducedMotion) readNow.hidden = false;
const preloader = new IntersectionObserver(([entry]) => {
  frame.toggleAttribute('data-rest',!entry.isIntersecting);
  if (entry.isIntersecting) player.warm();
});
preloader.observe(frame);

const wishCard = document.querySelector('.wish-card');
const lightStar = document.querySelector('#light-star');
const wishMessage = document.querySelector('#wish-message');
function toggleWish() {
  const lit = wishCard.classList.toggle('lit');
  lightStar.setAttribute('aria-pressed', String(lit));
  lightStar.textContent = lit ? 'Make another wish' : 'Light the star';
  wishMessage.textContent = lit
    ? 'Charlotte, may something you’re wishing for find its way to you this year.'
    : 'Close your eyes, make a wish, then light the star.';
}
lightStar.addEventListener('click', toggleWish);
wishCard.querySelector('.wish-art').addEventListener('click', toggleWish);

const photoDialog = document.querySelector('#portrait-view');
const portraitLink = document.querySelector('.portrait-link');
portraitLink.addEventListener('click', event => {
  if (typeof photoDialog.showModal !== 'function') return;
  event.preventDefault();
  photoDialog.showModal();
});
photoDialog.querySelector('.photo-close').addEventListener('click', () => photoDialog.close());
photoDialog.addEventListener('click', event => {
  if (event.target === photoDialog) photoDialog.close();
});

// Older mobile browsers can reveal the paper without a scroll-linked timeline.
if (!reducedMotion && !CSS.supports('animation-timeline', 'view()')) {
  const sheets = document.querySelectorAll('.paper');
  const entering = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('approaching');
      entering.unobserve(entry.target);
    }
  }, {threshold:0.03});
  for (const sheet of sheets) {
    if (sheet.getBoundingClientRect().top < innerHeight) continue;
    sheet.classList.add('approaching');
    entering.observe(sheet);
  }
}
