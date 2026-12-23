const memories = {
  baking: {
    title: 'Flour on your sleeve',
    letter: 'Six years old, standing on a stool, already stealing the dough. Years later you pulled that same stool up for me. I hope there’s always someone beside you to lick the spoon.',
    type: 'A recipe to keep', gift: 'Your tin of gingerbread stars',
    illustrationAlt: 'An open Christmas tin filled with iced gingerbread stars, with its holly-patterned lid beside it.',
    description: 'The first tin is my Christmas present to you. Here’s the recipe for the second batch, which I’m saving for an afternoon together.',
    save: 'Save the recipe card'
  },
  train: {
    title: 'The window seat',
    letter: 'I love this girl with her suitcase. I wish I could ask her where she’s going. Mom, I hope this year takes you somewhere that makes you wave like that again.',
    type: 'A ticket for two', gift: 'Train tickets for you and me',
    illustrationAlt: 'Two green Winter Railway return tickets printed with a steam train in the snow.',
    description: 'Choose a Saturday. I’ll book our return train tickets to a town we’ve never seen, pack a flask of tea and save you the window seat.',
    save: 'Save the train-day invitation'
  },
  concert: {
    title: 'One more encore',
    letter: 'I can’t remember what the orchestra played. I remember you squeezing my hand when the lights went down. May the new year give us a hundred more reasons to do that.',
    type: 'A concert invitation', gift: 'Concert tickets for you and me',
    illustrationAlt: 'Two Christmas concert tickets in burgundy and ivory, with a gilded lyre and a sprig of holly.',
    description: 'Tell me who you’d love to hear live. I’ll book two seats for us, and this time I’ll keep the programme.',
    save: 'Save the concert invitation'
  }
};

const get = id => document.getElementById(id);
const cover = get('cover');
const film = get('film');
const music = get('music');
const sound = get('sound');
const unwrap = get('unwrap');
const skip = get('skip');
const replay = get('replay');
const photo = document.querySelector('.open-photo');
const dedication = document.querySelector('.dedication');
let soundEnabled = false;
let soundChosen = false;
let filmRun = 0;
let finishing = false;
let firstFrameCallback = null;

function filmIsActive() {
  return cover.dataset.phase === 'starting' || cover.dataset.phase === 'playing';
}

function setSound(enabled) {
  soundEnabled = enabled;
  film.muted = !enabled;
  music.volume = filmIsActive() ? .12 : .32;
  sound.setAttribute('aria-pressed', String(enabled));
  sound.setAttribute('aria-label', enabled ? 'Turn sound off' : 'Turn sound on');
  if (enabled) music.play().catch(() => {});
  else music.pause();
}
sound.addEventListener('click', () => {
  soundChosen = true;
  setSound(!soundEnabled);
});

function cancelFirstFrame() {
  if (firstFrameCallback !== null) {
    film.cancelVideoFrameCallback(firstFrameCallback);
    firstFrameCallback = null;
  }
}
function revealFilm() {
  if (cover.dataset.phase === 'starting' && !finishing && !film.seeking && film.readyState >= 2) {
    cover.dataset.phase = 'playing';
    cancelFirstFrame();
  }
}
film.addEventListener('playing', () => {
  if (cover.dataset.phase !== 'starting' || finishing || firstFrameCallback !== null) return;
  if (film.requestVideoFrameCallback) {
    firstFrameCallback = film.requestVideoFrameCallback(() => {
      firstFrameCallback = null;
      revealFilm();
    });
  } else {
    requestAnimationFrame(revealFilm);
  }
});
// Some mobile compositors defer frame callbacks while the still covers the video.
film.addEventListener('timeupdate', () => {
  if (!film.paused && film.currentTime > 0 && !film.ended) revealFilm();
});

async function finishFilm() {
  if (!filmIsActive() || finishing) return;
  finishing = true;
  cancelFirstFrame();
  film.pause();
  // Leave the current frame on screen until its replacement can be painted.
  try {
    await photo.decode();
    photo.hidden = false;
  } catch {
    photo.hidden = true;
  }
  const restoreFocus = document.activeElement === skip;
  cover.dataset.phase = 'open';
  skip.hidden = true;
  dedication.hidden = false;
  replay.hidden = false;
  music.volume = .32;
  finishing = false;
  if (restoreFocus) dedication.querySelector('a').focus({preventScroll:true});
}
function offerAlbum() {
  if (filmIsActive() && !finishing) skip.textContent = 'Open album';
}
function startFilm(event) {
  if (filmIsActive()) return;
  const run = ++filmRun;
  cover.dataset.phase = 'starting';
  unwrap.hidden = true;
  replay.hidden = true;
  photo.hidden = true;
  dedication.hidden = true;
  skip.textContent = 'Skip film';
  skip.hidden = false;
  if (event.detail === 0) skip.focus({preventScroll:true});
  if (film.currentTime !== 0) film.currentTime = 0;
  const enabled = soundChosen ? soundEnabled : true;
  film.muted = !enabled;
  const play = film.play();
  setSound(enabled);
  if (play) play.catch(() => {
    if (run === filmRun) offerAlbum();
  });
}
unwrap.addEventListener('click', startFilm);
replay.addEventListener('click', startFilm);
skip.addEventListener('click', finishFilm);
film.addEventListener('ended', finishFilm);
film.addEventListener('error', offerAlbum);
const letter = get('letter');
const gift = get('gift');
const stamps = [...document.querySelectorAll('.stamp-button')];
const parcels = [...document.querySelectorAll('.parcel')];
const findGift = get('find-gift');
const readLast = get('read-last');
const lastLetter = get('last-letter');
const finalNote = get('final-note');
const envelopeButton = get('break-seal');
const nextStamp = get('next-stamp');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let collected = new Set();
try {
  const saved = JSON.parse(sessionStorage.getItem('album-postmarks') || '[]');
  if (Array.isArray(saved)) collected = new Set(saved.filter(key => Object.hasOwn(memories,key)));
} catch {}
let opener;
let keyInLetter;
let pendingOpen = 0;
let nextFocus = null;
function updatePostmarks() {
  for (const stamp of stamps) stamp.classList.toggle('collected',collected.has(stamp.dataset.memory));
  const count = collected.size;
  get('postmarks').textContent = count + ' of ' + stamps.length + ' postmarks collected';
  nextStamp.hidden = count === stamps.length;
  nextStamp.textContent = ['Find the first stamp', 'Find the next stamp', 'Find the last stamp'][count] || '';
}
updatePostmarks();
function presentLetter(key, button, isParcel) {
  opener = button;
  keyInLetter = key;
  const stamp = stamps.find(item => item.dataset.memory === key);
  const memory = memories[key];
  const portrait = stamp.querySelector('img');
  get('memory-photo').src = isParcel ? 'assets/gift-' + key + '.webp' : portrait.src;
  get('memory-photo').alt = isParcel ? memory.illustrationAlt : portrait.alt;
  get('photo-caption').textContent = isParcel ? 'For you, Mom' : stamp.querySelector('.stamp-caption').textContent;
  letter.classList.toggle('parcel-letter',isParcel);
  get('post-date').textContent = isParcel ? memory.type : stamp.querySelector('.stamp-date').textContent;
  get('memory-title').textContent = isParcel ? memory.gift : memory.title;
  get('memory-letter').textContent = isParcel ? memory.description : memory.letter;
  get('save').href = 'assets/' + key + '-keepsake.jpg';
  get('save').download = 'Christmas-' + key + '.jpg';
  get('save').textContent = memory.save;
  gift.hidden = !isParcel;
  findGift.hidden = isParcel;
  readLast.hidden = collected.size !== stamps.length;
  if (!letter.open) letter.showModal();
  letter.scrollTop = 0;
}
function openStamp(button) {
  clearTimeout(pendingOpen);
  const key = button.dataset.memory;
  const fresh = !collected.has(key);
  collected.add(key);
  try { sessionStorage.setItem('album-postmarks',JSON.stringify([...collected])); } catch {}
  updatePostmarks();
  const rect = button.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent('snow-puff',{detail:{x:rect.left+rect.width*.55,y:rect.top+rect.height*.48,n:24}}));
  pendingOpen = setTimeout(() => presentLetter(key,button,false),fresh && !motion.matches ? 530 : 0);
}
stamps.forEach(button => {
  button.addEventListener('click',() => openStamp(button));
  button.addEventListener('stamp-rubbed',() => openStamp(button));
});
parcels.forEach(button => button.addEventListener('click',() => {
  clearTimeout(pendingOpen);
  button.classList.remove('beckon');
  button.classList.add('unwrapping');
  const rect = button.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent('snow-puff',{detail:{x:rect.left+rect.width/2,y:rect.top+rect.height*.3,n:28}}));
  pendingOpen = setTimeout(() => {
    button.classList.remove('unwrapping');
    presentLetter(button.dataset.parcel,button,true);
  },motion.matches ? 0 : 660);
}));
findGift.addEventListener('click',() => {
  const parcel = parcels.find(item => item.dataset.parcel === keyInLetter);
  nextFocus = parcel;
  letter.close();
  parcels.forEach(item=>item.classList.toggle('beckon',item===parcel));
  parcel.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
});
function openFinalNote() {
  finalNote.hidden = false;
  lastLetter.classList.add('is-open');
  envelopeButton.setAttribute('aria-expanded', 'true');
  get('note-title').focus({preventScroll:true});
  get('envelope').inert = true;
}
envelopeButton.addEventListener('click',openFinalNote);
get('fold-letter').addEventListener('click', () => {
  get('envelope').inert = false;
  lastLetter.classList.remove('is-open');
  envelopeButton.setAttribute('aria-expanded','false');
  envelopeButton.focus({preventScroll:true});
  finalNote.hidden = true;
  envelopeButton.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
});
nextStamp.addEventListener('click', () => {
  const stamp = stamps.find(item => !collected.has(item.dataset.memory));
  if (!stamp) return;
  stamp.focus({preventScroll:true});
  stamp.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
});
readLast.addEventListener('click',() => {
  nextFocus = get('note-title');
  letter.close();
  openFinalNote();
  lastLetter.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
});
letter.addEventListener('click', event => {
  if (event.target !== letter) return;
  const box = letter.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) letter.close();
});
letter.addEventListener('close', () => {
  (nextFocus ?? opener)?.focus({preventScroll:true});
  nextFocus = null;
});
