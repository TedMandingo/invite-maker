const opening = document.querySelector('#opening');
const still = document.querySelector('#still');
const openCard = document.querySelector('#open-card');
const greeting = document.querySelector('#greeting');
const gifts = document.querySelector('#gifts');
const goGifts = document.querySelector('#go-gifts');

const firstFrame = document.querySelector('#first-frame');
let attempt = 0;

function retryOpening() {
  attempt++;
  opening.pause();
  firstFrame.hidden = false;
  openCard.hidden = false;
  openCard.querySelector('.script').textContent = 'Try Again';
  openCard.querySelector('.caps').textContent = 'Play the film';
}

opening.addEventListener('ended', () => {
  attempt++;
  const onCover = document.activeElement === document.body && window.scrollY < opening.clientHeight / 2;
  firstFrame.hidden = true;
  opening.hidden = true;
  still.hidden = false;
  greeting.hidden = false;
  greeting.dispatchEvent(new Event('card-opened'));
  if (onCover) goGifts.focus({ preventScroll: true });
});

openCard.addEventListener('click', () => {
  const current = ++attempt;
  openCard.hidden = true;
  if (opening.error) opening.load();
  const showFilm = () => {
    if (current === attempt) firstFrame.hidden = true;
  };
  // Keep the exact starting frame painted while the mobile decoder starts.
  opening.play().then(() => {
    if (current !== attempt) return;
    if (opening.requestVideoFrameCallback) {
      opening.requestVideoFrameCallback(showFilm);
    } else {
      requestAnimationFrame(() => requestAnimationFrame(showFilm));
    }
  }).catch(() => {
    if (current === attempt) retryOpening();
  });
});
opening.addEventListener('error', () => {
  if (openCard.hidden && greeting.hidden) retryOpening();
});

goGifts.addEventListener('click', () => {
  document.querySelector('#gifts-title').focus({ preventScroll: true });
  gifts.scrollIntoView({ block: 'start' });
});

const finale = document.querySelector('#homecoming');
const bigPresent = document.querySelector('#big-present');
bigPresent.addEventListener('click', async () => {
  finale.classList.remove('unfolded');
  finale.showModal();
  await Promise.allSettled(Array.from(finale.querySelectorAll('img'), image => image.decode()));
  if (finale.open) {
    finale.classList.add('unfolded');
    bigPresent.classList.add('unwrapped');
  }
});
