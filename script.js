(() => {
  /* =========================================================
     1. Sky Stars & Top Twinkling String Lights Generation
     ========================================================= */
  const starsLayer = document.getElementById('stars-layer');
  if (starsLayer) {
    const starCount = 68;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < starCount; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = (1 + Math.random() * 2.4).toFixed(1);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 64).toFixed(2)}%`;
      s.style.setProperty('--dur', `${(2 + Math.random() * 3.2).toFixed(2)}s`);
      s.style.setProperty('--delay', `${(Math.random() * 3).toFixed(2)}s`);
      frag.appendChild(s);
    }
    starsLayer.appendChild(frag);
  }

  const bulbsContainer = document.getElementById('lights-bulbs');
  if (bulbsContainer) {
    const colors = [
      { core: '#fff1b5', glow: '#f5be4f', soft: 'rgba(245, 190, 79, 0.35)' },
      { core: '#ff969b', glow: '#e03e49', soft: 'rgba(224, 62, 73, 0.35)' },
      { core: '#a3f5c8', glow: '#36b576', soft: 'rgba(54, 181, 118, 0.32)' },
      { core: '#ffda94', glow: '#e89b35', soft: 'rgba(232, 155, 53, 0.35)' },
      { core: '#b6e6ff', glow: '#52b2e8', soft: 'rgba(82, 178, 232, 0.32)' },
    ];

    // Match the 4 wire swags in index.html (viewBox 1440 x 100)
    const swags = [
      { x0: -10, y0: 12, cx: 180, cy: 76, x1: 360, y1: 18 },
      { x0: 360, y0: 18, cx: 540, cy: 78, x1: 720, y1: 20 },
      { x0: 720, y0: 20, cx: 900, cy: 78, x1: 1080, y1: 18 },
      { x0: 1080, y0: 18, cx: 1260, cy: 76, x1: 1450, y1: 12 },
    ];

    const frag = document.createDocumentFragment();
    let idx = 0;
    for (const sw of swags) {
      for (let t = 0.08; t <= 0.94; t += 0.14) {
        const omt = 1 - t;
        const x = omt * omt * sw.x0 + 2 * omt * t * sw.cx + t * t * sw.x1;
        const y = omt * omt * sw.y0 + 2 * omt * t * sw.cy + t * t * sw.y1;
        const palette = colors[idx % colors.length];

        const node = document.createElement('span');
        node.className = 'bulb-node';
        node.style.left = `${(x / 1440) * 100}%`;
        node.style.top = `${y}%`;
        node.style.setProperty('--bulb-core', palette.core);
        node.style.setProperty('--bulb-glow', palette.glow);
        node.style.setProperty('--bulb-glow-soft', palette.soft);
        node.style.setProperty('--dur', `${(1.5 + (idx % 5) * 0.35).toFixed(2)}s`);
        node.style.setProperty('--delay', `${((idx % 7) * 0.28).toFixed(2)}s`);
        frag.appendChild(node);
        idx++;
      }
    }
    bulbsContainer.appendChild(frag);
  }

  /* =========================================================
     2. YouTube IFrame API Music Controller
        ("All I Want for Christmas Is You" - MariahCareyVEVO)
     ========================================================= */
  const YT_VIDEO_ID = 'yXQViqx6GMY';
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');
  const gateMusicHint = document.getElementById('gate-music-hint');
  const nowPlayingNote = document.getElementById('now-playing-note');
  const fallbackLink = document.getElementById('music-fallback-link');

  let musicEnabled = true; // User can toggle off right upon page load
  let isCardOpen = false;  // Music ONLY plays while the card is open
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;
  let ytFailed = false;

  function updateMusicUI(isActivelyPlaying = false) {
    musicToggleBtn.setAttribute('aria-pressed', String(musicEnabled));
    musicToggleBtn.setAttribute(
      'aria-label',
      musicEnabled ? 'Tắt nhạc Giáng Sinh' : 'Bật nhạc Giáng Sinh'
    );
    musicToggleLabel.textContent = musicEnabled ? 'Nhạc: Bật' : 'Nhạc: Tắt';
    musicToggleBtn.classList.toggle('is-playing', isActivelyPlaying);

    if (gateMusicHint) {
      gateMusicHint.textContent = musicEnabled
        ? 'Nhạc sẽ tự phát khi thiệp mở ra'
        : 'Đang tắt nhạc nền';
    }

    if (isCardOpen && musicEnabled) {
      nowPlayingNote.hidden = false;
      fallbackLink.hidden = !ytFailed;
    } else {
      nowPlayingNote.hidden = true;
    }
  }

  function startPlayback() {
    if (!musicEnabled || !isCardOpen || ytFailed) return;
    if (!ytReady || !ytPlayer) {
      pendingPlay = true;
      updateMusicUI(false);
      return;
    }
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(80);
      ytPlayer.playVideo();
      pendingPlay = false;
      updateMusicUI(true);
    } catch {
      ytFailed = true;
      updateMusicUI(false);
    }
  }

  function pausePlayback() {
    pendingPlay = false;
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try {
        ytPlayer.pauseVideo();
      } catch {
        // Ignore transient player errors on pause
      }
    }
    updateMusicUI(false);
  }

  // Load YouTube IFrame API asynchronously
  const ytScript = document.createElement('script');
  ytScript.src = 'https://www.youtube.com/iframe_api';
  ytScript.onerror = () => {
    ytFailed = true;
    updateMusicUI(false);
  };
  document.head.appendChild(ytScript);

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player('yt-player', {
      height: '200',
      width: '200',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: YT_VIDEO_ID,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlay && musicEnabled && isCardOpen) {
            startPlayback();
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            if (!isCardOpen || !musicEnabled) {
              pausePlayback();
            } else {
              updateMusicUI(true);
            }
          } else if (event.data === YT.PlayerState.PAUSED) {
            updateMusicUI(false);
          } else if (event.data === YT.PlayerState.ENDED && isCardOpen && musicEnabled) {
            event.target.seekTo(0);
            event.target.playVideo();
          }
        },
        onError: () => {
          ytFailed = true;
          updateMusicUI(false);
        },
      },
    });
  };

  musicToggleBtn.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    if (isCardOpen) {
      if (musicEnabled) {
        startPlayback();
      } else {
        pausePlayback();
      }
    } else {
      updateMusicUI(false);
    }
  });

  updateMusicUI(false);

  /* =========================================================
     3. Card Open / Close Transitions
     ========================================================= */
  const gateCard = document.getElementById('gate-card');
  const christmasCard = document.getElementById('christmas-card');
  const openBtn = document.getElementById('open-card-btn');
  const closeBtn = document.getElementById('close-card-btn');

  let transitionTimer = null;
  let burstParticles = [];

  function spawnOpenSparkles() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
      const speed = 1.6 + Math.random() * 3.4;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        r: 2 + Math.random() * 2.8,
        life: 1,
        decay: 0.015 + Math.random() * 0.012,
        gold: i % 2 === 0,
      });
    }
  }

  function openCard() {
    if (transitionTimer) window.clearTimeout(transitionTimer);
    isCardOpen = true;

    // Trigger playback immediately inside user gesture so browsers allow sound
    if (musicEnabled) {
      startPlayback();
    } else {
      updateMusicUI(false);
    }

    spawnOpenSparkles();
    gateCard.classList.add('is-leaving');

    transitionTimer = window.setTimeout(() => {
      gateCard.classList.add('is-hidden');
      gateCard.classList.remove('is-leaving');

      christmasCard.classList.remove('is-hidden');
      christmasCard.setAttribute('aria-hidden', 'false');

      requestAnimationFrame(() => {
        christmasCard.classList.add('is-visible');
        closeBtn.focus({ preventScroll: true });
      });
    }, 340);
  }

  function closeCard() {
    if (transitionTimer) window.clearTimeout(transitionTimer);
    isCardOpen = false;
    pausePlayback();

    christmasCard.classList.remove('is-visible');
    christmasCard.setAttribute('aria-hidden', 'true');

    transitionTimer = window.setTimeout(() => {
      christmasCard.classList.add('is-hidden');
      gateCard.classList.remove('is-hidden');
      openBtn.focus({ preventScroll: true });
    }, 460);
  }

  openBtn.addEventListener('click', openCard);
  closeBtn.addEventListener('click', closeCard);

  /* =========================================================
     4. Multi-Layer Full-Sky Falling Snow + Crystal Flakes
     ========================================================= */
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!ctx) return;

  let width = 0;
  let height = 0;
  const flakes = [];
  const FLAKE_COUNT = prefersReducedMotion ? 45 : 130;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlake(initial = false) {
    const layer = Math.random(); // 0..1 depth
    const isCrystal = layer > 0.9;
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -12 - Math.random() * 40,
      r: isCrystal ? 3.5 + Math.random() * 2.5 : 1.0 + layer * 3.2,
      speedY: 0.45 + layer * 1.45,
      swayAmp: 0.25 + layer * 0.65,
      swayFreq: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + layer * 0.55,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      isCrystal,
    };
  }

  function drawCrystal(x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(244, 249, 253, ${alpha})`;
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.26, -r * 0.8);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.26, -r * 0.8);
      ctx.stroke();
    }
    ctx.restore();
  }

  resize();
  for (let i = 0; i < FLAKE_COUNT; i++) {
    flakes.push(createFlake(true));
  }
  window.addEventListener('resize', resize);

  let tickCount = 0;
  function render() {
    tickCount++;
    ctx.clearRect(0, 0, width, height);

    // Draw falling snow from sky down across full viewport
    for (const f of flakes) {
      if (!prefersReducedMotion) {
        f.y += f.speedY;
        f.x += Math.sin(tickCount * f.swayFreq + f.phase) * f.swayAmp + 0.15;
        f.rot += f.rotSpeed;

        if (f.y > height + 14) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -12;
        if (f.x < -14) f.x = width + 12;
      }

      if (f.isCrystal) {
        drawCrystal(f.x, f.y, f.r, f.rot, f.alpha);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 249, 253, ${f.alpha})`;
        ctx.fill();
      }
    }

    // Draw golden & snowy sparkle burst when card opens
    if (burstParticles.length > 0) {
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= p.decay;
        if (p.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(245, 212, 122, ${p.life})`
          : `rgba(244, 249, 253, ${p.life})`;
        ctx.fill();
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
