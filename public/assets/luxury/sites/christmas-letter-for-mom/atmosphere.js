(() => {
  const song = document.querySelector('#carol');
  const sound = document.querySelector('#sound');
  song.volume = .42;
  function syncSound() {
    sound.setAttribute('aria-pressed', String(!song.paused));
    sound.title = song.paused ? 'Play music' : 'Mute music';
  }
  function playMusic() {
    song.play().catch(syncSound);
  }
  function startOnInteraction(event) {
    document.removeEventListener('click', startOnInteraction, true);
    if (!sound.contains(event.target)) playMusic();
  }
  document.addEventListener('click', startOnInteraction, true);
  sound.addEventListener('click', () => {
    if (song.paused) playMusic();
    else song.pause();
  });
  song.addEventListener('play', syncSound);
  song.addEventListener('pause', syncSound);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('awaiting');
      entry.target.classList.add('arriving');
      observer.unobserve(entry.target);
    }
  }, { threshold: .16 });
  for (const item of document.querySelectorAll('.christmas-letter, .locket, .gift-heading, .gift-tree')) {
    item.classList.add('awaiting');
    observer.observe(item);
  }

  const globe = document.querySelector('.globe-flurry');
  const ctx = globe.getContext('2d');
  document.querySelector('#greeting').addEventListener('card-opened', () => {
    if (motion.matches || !ctx) return;
    const width = globe.clientWidth;
    const height = globe.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    globe.width = Math.ceil(width * ratio);
    globe.height = Math.ceil(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const powder = Array.from({ length: 152 }, () => ({
      x: Math.random(), y: Math.random(), depth: .25 + Math.random() * .75,
      phase: Math.random() * Math.PI * 2
    }));
    const start = performance.now();
    function gust(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      if (t >= 3.15 || motion.matches) return;
      const opacity = Math.min(1, t * 4, (3.15 - t) / .9);
      const wind = 1.7 * (1 - Math.exp(-1.3 * t)) + .14 * t;
      ctx.fillStyle = '#fff9e5';
      for (const flake of powder) {
        const x = (flake.x + wind * flake.depth) % 1;
        const swirl = Math.sin(x * 6 + t * 3 + flake.phase) * .11;
        const y = (flake.y + t * flake.depth * .21 + swirl + 1) % 1;
        ctx.globalAlpha = opacity * (.35 + flake.depth * .6);
        ctx.beginPath();
        ctx.ellipse(x * width, y * height, width * (.002 + flake.depth * .0085), width * (.0015 + flake.depth * .0048), -.35, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(gust);
    }
    requestAnimationFrame(gust);
  }, { once: true });
})();
