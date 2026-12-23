(() => {
  const $ = (selector) => document.querySelector(selector);
  const gateCard = $("#gate-card");
  const card = $("#christmas-card");
  const cardBackdrop = $("#card-backdrop");
  const openButton = $("#open-card-btn");
  const closeButton = $("#close-card-btn");
  const musicButton = $("#music-toggle-btn");
  const musicLabel = $("#music-toggle-label");
  const musicHint = $("#gate-music-hint");
  const fallbackLink = $("#music-fallback-link");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const bulbColors = [
    ["#ffe5a0", "#f7be4f", "rgba(247,190,79,.36)"],
    ["#ff8b92", "#df3d4c", "rgba(223,61,76,.35)"],
    ["#9bf1c1", "#39b777", "rgba(57,183,119,.3)"],
    ["#fff0c4", "#e7a13b", "rgba(231,161,59,.34)"],
  ];
  const garland = $("#garland");
  for (let i = 0; i < 24; i += 1) {
    const bulb = document.createElement("span");
    const [color, glow, soft] = bulbColors[i % bulbColors.length];
    bulb.className = "bulb";
    bulb.style.setProperty("--left", `${(i / 23) * 100}%`);
    bulb.style.setProperty(
      "--top",
      `${18 + Math.sin((i / 23) * Math.PI) * 31}px`,
    );
    bulb.style.setProperty("--color", color);
    bulb.style.setProperty("--glow", glow);
    bulb.style.setProperty("--glow-soft", soft);
    bulb.style.setProperty("--duration", `${1.6 + (i % 5) * 0.28}s`);
    bulb.style.setProperty("--delay", `${(i % 7) * -0.22}s`);
    garland.appendChild(bulb);
  }

  let musicEnabled = true;
  let cardOpen = false;
  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let musicPending = false;
  let ytLoading = false;
  let musicPlaying = false;
  const videoId = "yXQViqx6GMY";
  const chorusStart = 24;
  function updateMusicUI(playing = false) {
    musicPlaying = playing;
    musicButton.setAttribute("aria-pressed", String(musicEnabled));
    musicButton.setAttribute(
      "aria-label",
      musicEnabled ? "Tắt nhạc Giáng Sinh" : "Bật nhạc Giáng Sinh",
    );
    musicLabel.textContent = musicEnabled
      ? playing
        ? "Đang phát nhạc"
        : "Nhạc khi mở thiệp"
      : "Nhạc đang tắt";
    musicButton.classList.toggle("is-playing", playing);
    fallbackLink.hidden = !(musicEnabled && ytFailed);
    musicHint.textContent = musicEnabled
      ? "Nhạc sẽ sẵn sàng ngay khi trang mở"
      : "Bạn có thể bật nhạc bất cứ lúc nào";
  }
  function loadYoutubeApi() {
    if (ytLoading || window.YT) return;
    ytLoading = true;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      ytFailed = true;
      updateMusicUI(false);
    };
    document.head.appendChild(script);
    window.onYouTubeIframeAPIReady = () => {
      ytPlayer = new window.YT.Player("yt-player", {
        videoId,
        height: "200",
        width: "200",
        playerVars: {
          autoplay: 1,
          start: chorusStart,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: videoId,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            ytReady = true;
            if (musicEnabled || musicPending) startMusic();
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING)
              updateMusicUI(true);
            if (event.data === window.YT.PlayerState.PAUSED)
              updateMusicUI(false);
            if (event.data === window.YT.PlayerState.ENDED && musicEnabled) {
              try {
                event.target.seekTo(chorusStart, true);
              } catch {
                // If seeking is unavailable, the next play starts from the beginning.
              }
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
  }
  function startMusic() {
    if (!musicEnabled) return;
    if (!ytReady || !ytPlayer) {
      musicPending = true;
      loadYoutubeApi();
      return;
    }
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(78);
      try {
        ytPlayer.seekTo(chorusStart, true);
      } catch {
        // Continue from the beginning when the player cannot seek.
      }
      ytPlayer.playVideo();
      musicPending = false;
    } catch {
      ytFailed = true;
      updateMusicUI(false);
    }
  }
  function stopMusic() {
    musicPending = false;
    if (ytReady && ytPlayer) {
      try {
        ytPlayer.pauseVideo();
      } catch {
        /* transient iframe state */
      }
    }
    updateMusicUI(false);
  }
  function resumeMusic() {
    if (!musicEnabled) return;
    if (!ytReady || !ytPlayer) {
      musicPending = true;
      return;
    }
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(78);
      ytPlayer.playVideo();
    } catch {
      ytFailed = true;
      updateMusicUI(false);
    }
  }
  musicButton.addEventListener("click", () => {
    musicEnabled = !musicEnabled;
    if (musicEnabled) startMusic();
    else if (!musicEnabled) stopMusic();
    updateMusicUI(false);
  });
  updateMusicUI(false);
  loadYoutubeApi();

  function openCard() {
    cardOpen = true;
    if (musicEnabled && !musicPlaying) resumeMusic();
    gateCard.classList.add("is-leaving");
    window.setTimeout(
      () => {
        gateCard.classList.add("is-hidden");
        cardBackdrop.classList.remove("is-hidden");
        cardBackdrop.setAttribute("aria-hidden", "false");
        card.classList.remove("is-hidden");
        card.classList.remove("is-open", "is-opening");
        card.setAttribute("aria-hidden", "false");
        window.requestAnimationFrame(() => {
          card.classList.add("is-visible");
          const openInside = () => {
            card.classList.add("is-opening");
            window.setTimeout(
              () => {
                card.classList.add("is-open");
                closeButton.focus({ preventScroll: true });
              },
              prefersReducedMotion ? 0 : 760,
            );
          };
          window.setTimeout(openInside, prefersReducedMotion ? 0 : 180);
        });
      },
      prefersReducedMotion ? 0 : 280,
    );
  }
  function closeCard() {
    cardOpen = false;
    card.classList.remove("is-visible", "is-open", "is-opening");
    card.setAttribute("aria-hidden", "true");
    cardBackdrop.setAttribute("aria-hidden", "true");
    window.setTimeout(
      () => {
        card.classList.add("is-hidden");
        cardBackdrop.classList.add("is-hidden");
        gateCard.classList.remove("is-hidden", "is-leaving");
        openButton.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 0 : 360,
    );
  }
  openButton.addEventListener("click", openCard);
  closeButton.addEventListener("click", closeCard);
  cardBackdrop.addEventListener("click", closeCard);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cardOpen) closeCard();
  });

  const canvas = $("#snow-canvas");
  const context = canvas.getContext("2d");
  const flakes = [];
  let width = 0;
  let height = 0;
  const flakeCount = prefersReducedMotion ? 70 : 220;
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makeFlake(initial = false) {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -15,
      r: 1.2 + depth * 3.8,
      speed: 0.48 + depth * 1.35,
      drift: 0.25 + depth * 0.85,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.42 + depth * 0.55,
    };
  }
  function drawSnow() {
    context.clearRect(0, 0, width, height);
    flakes.forEach((flake) => {
      if (!prefersReducedMotion) {
        flake.y += flake.speed;
        flake.x += Math.sin(flake.y * 0.009 + flake.phase) * flake.drift;
        if (flake.y > height + 12) {
          flake.y = -12;
          flake.x = Math.random() * width;
        }
      }
      context.beginPath();
      context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      context.fillStyle = `rgba(255,250,241,${flake.alpha})`;
      context.fill();
    });
    if (!prefersReducedMotion) window.requestAnimationFrame(drawSnow);
  }
  if (context) {
    resizeCanvas();
    for (let i = 0; i < flakeCount; i += 1) flakes.push(makeFlake(true));
    window.addEventListener("resize", resizeCanvas);
    drawSnow();
  }
})();
