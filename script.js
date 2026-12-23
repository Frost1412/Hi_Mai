(() => {
  const gateCard = document.getElementById('gate-card');
  const christmasCard = document.getElementById('christmas-card');
  const openBtn = document.getElementById('open-card-btn');
  const closeBtn = document.getElementById('close-card-btn');

  function openCard() {
    gateCard.classList.add('is-leaving');

    window.setTimeout(() => {
      gateCard.classList.add('is-hidden');
      gateCard.classList.remove('is-leaving');

      christmasCard.classList.remove('is-hidden');
      christmasCard.setAttribute('aria-hidden', 'false');

      // Trigger transition on next frame
      requestAnimationFrame(() => {
        christmasCard.classList.add('is-visible');
      });
    }, 360);
  }

  function closeCard() {
    christmasCard.classList.remove('is-visible');
    christmasCard.setAttribute('aria-hidden', 'true');

    window.setTimeout(() => {
      christmasCard.classList.add('is-hidden');
      gateCard.classList.remove('is-hidden');
    }, 420);
  }

  openBtn.addEventListener('click', openCard);
  closeBtn.addEventListener('click', closeCard);

  // Subtle winter snowfall on canvas
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!ctx || prefersReducedMotion) {
    return;
  }

  let width = 0;
  let height = 0;
  const flakes = [];
  const FLAKE_COUNT = 42;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createFlake(initial = false) {
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.4,
      speedY: 0.35 + Math.random() * 0.65,
      speedX: (Math.random() - 0.5) * 0.35,
      alpha: 0.25 + Math.random() * 0.4,
    };
  }

  resize();
  for (let i = 0; i < FLAKE_COUNT; i++) {
    flakes.push(createFlake(true));
  }

  window.addEventListener('resize', resize);

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      f.y += f.speedY;
      f.x += f.speedX;

      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 220, 199, ${f.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
