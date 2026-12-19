(() => {
  const gifts = {
    warmth: ['A Christmas Wish', 'Merry Christmas, Mom. I hope you get the first warm cookie, the best seat by the tree, and a long evening with everyone you love.']
  };
  const dialog = document.querySelector('#wish');
  const foil = document.querySelector('#foil');
  const context = foil.getContext('2d');
  const prize = document.querySelector('.prize');
  const alternative = document.querySelector('#reveal-gift');
  const hint = document.querySelector('#scratch-help');
  const actions = document.querySelector('.certificate-actions');
  const copyButton = document.querySelector('#copy-code');
  const code = document.querySelector('#gift-code');
  const copyStatus = document.querySelector('#copy-status');
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copyStatus.textContent = 'Gift code copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Code selected. Use Copy to save it.';
    }
  });
  const sample = document.createElement('canvas');
  sample.width = 60;
  sample.height = 30;
  const sampleContext = sample.getContext('2d', { willReadFrequently: true });
  const uncovered = new Set();
  let currentGift;
  let activePointer = null;
  let previous;
  let lastCheck = 0;

  function showPrize() {
    uncovered.add(currentGift.dataset.wish);
    currentGift.classList.add('unwrapped');
    foil.hidden = hint.hidden = alternative.hidden = true;
    prize.removeAttribute('aria-hidden');
    actions.hidden = currentGift.dataset.wish !== 'voucher';
    activePointer = null;
    dialog.setAttribute('aria-labelledby', currentGift.dataset.wish === 'voucher' ? 'gift-kind coffee-title' : 'gift-kind wish-title');
  }

  function paintFoil() {
    const w = foil.width = Math.max(320, Math.round(foil.clientWidth * 2));
    const h = foil.height = Math.max(160, Math.round(foil.clientHeight * 2));
    const gradient = context.createLinearGradient(0, h, w, 0);
    for (const [stop, color] of [[0,'#a1a19b'],[.22,'#d6d6cd'],[.45,'#aeafa8'],[.64,'#e2e2d9'],[.8,'#b8bbb3'],[1,'#dadbd2']]) {
      gradient.addColorStop(stop,color);
    }
    context.fillStyle = gradient;
    context.fillRect(0,0,w,h);
    for (let i=0; i < w*h/34; i++) {
      context.fillStyle = i%2 ? 'rgba(255,255,255,.24)' : 'rgba(57,61,56,.13)';
      context.fillRect(Math.random()*w, Math.random()*h, 1.4, 1.4);
    }
    context.strokeStyle = 'rgba(255,255,255,.5)';
    context.lineWidth = 2;
    context.strokeRect(8,8,w-16,h-16);
    context.fillStyle = '#343b37';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '400 ' + Math.min(w*.13, h*.30) + 'px Pinyon, cursive';
    context.fillText('Scratch to reveal',w/2,h/2,w*.9);
    context.globalCompositeOperation = 'destination-out';
  }

  function checkAmount() {
    sampleContext.clearRect(0,0,sample.width,sample.height);
    sampleContext.drawImage(foil,0,0,sample.width,sample.height);
    const pixels = sampleContext.getImageData(0,0,sample.width,sample.height).data;
    let cleared = 0;
    for (let i=3; i<pixels.length; i+=4) cleared += 1 - pixels[i]/255;
    if (cleared >= sample.width * sample.height * .44) showPrize();
  }

  function scratch(event) {
    const rect = foil.getBoundingClientRect();
    const point = {
      x: (event.clientX - rect.left) * foil.width / rect.width,
      y: (event.clientY - rect.top) * foil.height / rect.height
    };
    const radius = Math.max(23,rect.width*.078) * foil.width / rect.width;
    context.lineWidth = radius*2;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(previous?.x ?? point.x,previous?.y ?? point.y);
    context.lineTo(point.x,point.y);
    context.strokeStyle = '#000';
    context.stroke();
    context.beginPath();
    context.arc(point.x,point.y,radius,0,2*Math.PI);
    context.fill();
    previous = point;
    if (event.timeStamp-lastCheck > 70) {
      lastCheck = event.timeStamp;
      checkAmount();
    }
  }
  foil.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    activePointer = event.pointerId;
    foil.setPointerCapture(activePointer);
    previous = null;
    scratch(event);
  });
  foil.addEventListener('pointermove', event => {
    if (event.pointerId === activePointer) scratch(event);
  });
  foil.addEventListener('lostpointercapture', () => {
    activePointer = null;
    if (!foil.hidden) checkAmount();
  });
  alternative.addEventListener('click', () => {
    showPrize();
    (actions.hidden ? dialog.querySelector('.close') : copyButton).focus({ preventScroll:true });
  });
  for (const gift of document.querySelectorAll('.gift[data-wish]')) {
    gift.addEventListener('click', () => {
      currentGift = gift;
      const key = gift.dataset.wish;
      document.querySelector('#gift-kind').textContent = key === 'voucher' ? 'Christmas gift certificate' : 'Christmas wish card';
      const isCertificate = key === 'voucher';
      dialog.classList.toggle('coffee-certificate', isCertificate);
      dialog.querySelector('.coffee-feature').hidden = !isCertificate;
      document.querySelector('#wish-title').hidden = isCertificate;
      document.querySelector('#wish-text').hidden = isCertificate;
      if (!isCertificate) {
        document.querySelector('#wish-title').textContent = gifts[key][0];
        document.querySelector('#wish-text').textContent = gifts[key][1];
      }
      dialog.setAttribute('aria-labelledby', isCertificate ? 'gift-kind coffee-title' : 'gift-kind');
      foil.hidden = hint.hidden = alternative.hidden = false;
      actions.hidden = true;
      copyStatus.textContent = '';
      document.querySelector('#certificate').hidden = key !== 'voucher';
      prize.setAttribute('aria-hidden','true');
      dialog.showModal();
      if (uncovered.has(key) || !context || !sampleContext) showPrize();
      else paintFoil();
    });
  }
})();
