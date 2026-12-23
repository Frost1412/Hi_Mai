(() => {
  const $ = (selector) => document.querySelector(selector);
  const gateCard = $("#gate-card");
  const card = $("#christmas-card");
  const cardBook = $(".card-book");
  const cardPages = $(".card-pages");
  const cardLeaf = $(".card-leaf");
  const bookCover = $(".book-cover");
  const cardShade = $(".card-shade");
  const openButton = $("#open-card-btn");
  const closeButton = $("#close-card-btn");
  const musicButton = $("#music-toggle-btn");
  const musicLabel = $("#music-toggle-label");
  const musicHint = $("#gate-music-hint");
  const fallbackLink = $("#music-fallback-link");
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const prefersReducedMotion = motionPreference.matches;
  const stackedCard = window.matchMedia("(max-width: 720px)");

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

  const coverFace = gateCard.cloneNode(true);
  coverFace.removeAttribute("id");
  coverFace.removeAttribute("aria-labelledby");
  coverFace.classList.add("cover-face");
  coverFace.querySelectorAll("[id]").forEach((element) => {
    element.removeAttribute("id");
  });
  bookCover.appendChild(coverFace);

  let openingAnimations = [];
  let closingAnimation;

  function clearOpeningAnimation() {
    openingAnimations.forEach((animation) => animation.cancel());
    openingAnimations = [];
    card.classList.remove("is-opening");
  }

  function openCard() {
    if (card.open) return;
    if (musicEnabled && !musicPlaying) resumeMusic();
    card.showModal();
    cardPages.scrollTop = 0;
    gateCard.classList.add("is-covered");

    if (motionPreference.matches) return;

    const stacked = stackedCard.matches;
    const gateBounds = gateCard.getBoundingClientRect();
    const bookBounds = cardBook.getBoundingClientRect();
    const pageWidth = stacked ? bookBounds.width : bookBounds.width / 2;
    const scaleX = gateBounds.width / pageWidth;
    const scaleY = gateBounds.height / bookBounds.height;
    // The closed cover sits over the right-hand page of the spread.
    const pageOffset = bookBounds.width - pageWidth;
    const startX = gateBounds.left - bookBounds.left - pageOffset * scaleX;
    const startY = gateBounds.top - bookBounds.top;
    const liftEasing = "cubic-bezier(0.25, 0.8, 0.25, 1)";
    const turnEasing = "cubic-bezier(0.45, 0, 0.2, 1)";
    const liftEnd = 0.38;
    const timing = { duration: 1060, fill: "both" };

    card.classList.add("is-opening");
    const bookMotion = cardBook.animate(
      [
        {
          transform: `translate(${startX}px, ${startY}px) scale(${scaleX}, ${scaleY})`,
          easing: liftEasing,
        },
        {
          transform: `translateX(${-pageOffset / 2}px)`,
          offset: liftEnd,
          easing: turnEasing,
        },
        { transform: "none" },
      ],
      timing,
    );
    const turnMotion = stacked
      ? bookCover.animate(
          [
            { transform: "perspective(1100px) rotateX(0deg)", opacity: 1 },
            {
              transform: "perspective(1100px) rotateX(0deg)",
              opacity: 1,
              offset: liftEnd,
              easing: turnEasing,
            },
            {
              transform: "perspective(1100px) rotateX(-80deg)",
              opacity: 1,
              offset: 0.86,
            },
            { transform: "perspective(1100px) rotateX(-88deg)", opacity: 0 },
          ],
          timing,
        )
      : cardLeaf.animate(
          [
            { transform: "rotateY(180deg)" },
            {
              transform: "rotateY(180deg)",
              offset: liftEnd,
              easing: turnEasing,
            },
            { transform: "rotateY(0deg)" },
          ],
          timing,
        );
    openingAnimations = [
      bookMotion,
      turnMotion,
      cardShade.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        easing: "ease-out",
      }),
    ];
    bookMotion.onfinish = clearOpeningAnimation;
  }

  function finishClosingCard() {
    clearOpeningAnimation();
    gateCard.classList.remove("is-covered");
    card.close();
    closingAnimation?.cancel();
    closingAnimation = undefined;
    openButton.focus({ preventScroll: true });
  }

  function closeCard() {
    if (!card.open || closingAnimation) return;
    if (motionPreference.matches) {
      finishClosingCard();
      return;
    }
    gateCard.classList.remove("is-covered");
    closingAnimation = card.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 220,
      easing: "ease-in",
      fill: "forwards",
    });
    closingAnimation.onfinish = finishClosingCard;
  }
  openButton.addEventListener("click", openCard);
  closeButton.addEventListener("click", closeCard);
  card.addEventListener("click", (event) => {
    if (event.target === card) closeCard();
  });
  card.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCard();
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
