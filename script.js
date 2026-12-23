(() => {
  const $ = (selector) => document.querySelector(selector);
  const gateCard = $("#gate-card");
  const card = $("#christmas-card");
  const cardBook = $(".card-book");
  const cardPages = $(".card-pages");
  const cardLeaf = $(".card-leaf");
  const bookCover = $(".book-cover");
  const cardShade = $(".card-shade");
  const gateGift = $("#gate-card .gift-box");
  const cardMessage = $(".card-body");
  const openButton = $("#open-card-btn");
  const passwordDialog = $("#password-dialog");
  const passwordForm = $("#password-form");
  const passwordInput = $("#card-password");
  const passwordFeedback = $("#password-feedback");
  const cancelPasswordButton = $("#cancel-password-btn");
  const closeButton = $("#close-card-btn");
  const musicButton = $("#music-toggle-btn");
  const musicLabel = $("#music-toggle-label");
  const fallbackLink = $("#music-fallback-link");
  const mobileMusic = $("#mobile-music");
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const stackedCard = window.matchMedia("(max-width: 720px)");
  const useMobileMusic =
    stackedCard.matches || window.matchMedia("(pointer: coarse)").matches;

  const garland = $("#garland");
  const bulbCount = 21;
  for (let i = 0; i < bulbCount; i += 1) {
    const bulb = document.createElement("span");
    const position = i / (bulbCount - 1);
    const dip = Math.sqrt(1 - (2 * position - 1) ** 2);
    bulb.className = "bulb";
    bulb.classList.toggle("bulb-rose", i % 4 === 2);
    bulb.style.setProperty("--left", `${position * 100}%`);
    bulb.style.setProperty("--dip", dip);
    bulb.style.setProperty("--duration", `${3.2 + (i % 5) * 0.4}s`);
    bulb.style.setProperty("--delay", `${(i % 7) * -0.47}s`);
    garland.appendChild(bulb);
  }

  let musicEnabled = true;
  let musicPlaying = false;
  let ytPlayer;
  let ytReady = false;
  let ytFailed = false;
  let tryFromGesture = false;
  let showMusicFallback = false;
  const videoId = "yXQViqx6GMY";
  const chorusStart = 24;

  function updateMusicUI() {
    musicButton.setAttribute("aria-pressed", String(musicPlaying));
    musicButton.setAttribute(
      "aria-label",
      musicPlaying ? "Tắt nhạc Giáng Sinh" : "Bật nhạc Giáng Sinh",
    );
    musicLabel.textContent = musicPlaying
      ? "Đang phát nhạc"
      : useMobileMusic && musicEnabled
        ? "Chạm để bật nhạc"
        : "Bật nhạc";
    musicButton.classList.toggle("is-playing", musicPlaying);
    fallbackLink.hidden = !(musicEnabled && showMusicFallback);
  }

  function showPlayerError() {
    ytFailed = true;
    musicPlaying = false;
    showMusicFallback = true;
    updateMusicUI();
  }

  function playMusic(fromGesture = false) {
    if (!musicEnabled || musicPlaying) return;

    if (useMobileMusic) {
      if ((!mobileMusic.paused && !fromGesture) || mobileMusic.error) return;
      mobileMusic.play().catch((error) => {
        if (fromGesture && error.name !== "AbortError" && mobileMusic.paused) {
          showMusicFallback = true;
          updateMusicUI();
        }
      });
      return;
    }

    if (!ytReady || ytFailed) return;
    tryFromGesture = fromGesture;
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(78);
      ytPlayer.playVideo();
    } catch {
      showPlayerError();
    }
  }

  function loadYoutubeApi() {
    window.onYouTubeIframeAPIReady = () => {
      ytPlayer = new window.YT.Player("yt-player", {
        videoId,
        height: "200",
        width: "200",
        playerVars: {
          start: chorusStart,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          origin: window.location.origin,
          playlist: videoId,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            ytReady = true;
            playMusic();
          },
          onAutoplayBlocked: () => {
            if (musicPlaying) return;
            if (tryFromGesture) showMusicFallback = true;
            updateMusicUI();
          },
          onStateChange: ({ data, target }) => {
            const state = window.YT.PlayerState;
            if (data === state.PLAYING) {
              if (!musicEnabled) {
                target.pauseVideo();
                return;
              }
              musicPlaying = true;
              showMusicFallback = false;
              updateMusicUI();
            } else if (data === state.PAUSED || data === state.ENDED) {
              musicPlaying = false;
              updateMusicUI();
              if (data === state.ENDED && musicEnabled) {
                try {
                  target.seekTo(chorusStart, true);
                } catch {
                  // If seeking is unavailable, the next play starts from the beginning.
                }
                playMusic();
              }
            }
          },
          onError: showPlayerError,
        },
      });
      const frame = ytPlayer.getIframe();
      if (
        !frame.allow.split(";").some((option) => option.trim() === "autoplay")
      ) {
        frame.allow = frame.allow ? `${frame.allow}; autoplay` : "autoplay";
      }
    };

    if (window.YT?.Player) {
      window.onYouTubeIframeAPIReady();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = showPlayerError;
    document.head.appendChild(script);
  }

  function playOnInteraction(event) {
    if (
      event.isTrusted &&
      !musicButton.contains(event.target) &&
      !fallbackLink.contains(event.target)
    ) {
      playMusic(true);
    }
  }

  function loadMobileMusic() {
    mobileMusic.addEventListener("playing", () => {
      if (mobileMusic.paused || !musicEnabled) return;
      musicPlaying = true;
      showMusicFallback = false;
      updateMusicUI();
    });
    mobileMusic.addEventListener("pause", () => {
      musicPlaying = false;
      updateMusicUI();
    });
    mobileMusic.addEventListener("error", () => {
      musicPlaying = false;
      showMusicFallback = true;
      updateMusicUI();
    });

    let touchStart;
    const touchOptions = { capture: true, passive: true };
    document.addEventListener(
      "touchstart",
      (event) => {
        touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
      },
      touchOptions,
    );
    document.addEventListener(
      "touchend",
      (event) => {
        const touchEnd = event.changedTouches[0];
        const isTap =
          touchStart &&
          event.touches.length === 0 &&
          touchStart.identifier === touchEnd.identifier &&
          Math.hypot(
            touchEnd.clientX - touchStart.clientX,
            touchEnd.clientY - touchStart.clientY,
          ) < 14;
        touchStart = undefined;
        if (isTap) playOnInteraction(event);
      },
      touchOptions,
    );
    document.addEventListener(
      "touchcancel",
      () => {
        touchStart = undefined;
      },
      touchOptions,
    );

    mobileMusic.src = "assets/mobile-christmas.mp3";
    playMusic();
  }

  musicButton.addEventListener("click", () => {
    if (musicPlaying || (useMobileMusic && !mobileMusic.paused)) {
      musicEnabled = false;
      musicPlaying = false;
      try {
        if (useMobileMusic) mobileMusic.pause();
        else ytPlayer.pauseVideo();
      } catch {
        showPlayerError();
      }
    } else {
      musicEnabled = true;
      playMusic(true);
    }
    updateMusicUI();
  });
  document.addEventListener("click", playOnInteraction, { capture: true });
  updateMusicUI();
  if (useMobileMusic) loadMobileMusic();
  else loadYoutubeApi();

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

  function animateMobileOpening() {
    const rise = "cubic-bezier(0.18, 0.76, 0.28, 1)";
    const lift = "translateY(100dvh) scale(0.99)";
    return [
      cardBook.animate(
        [
          { transform: lift },
          { transform: lift, offset: 0.14, easing: rise },
          { transform: "none" },
        ],
        { duration: 660, fill: "both" },
      ),
      gateGift.animate(
        [
          { transform: "none", offset: 0, easing: rise },
          { transform: "translateY(-9px) scale(1.05)", offset: 0.56 },
          { transform: "none" },
        ],
        { duration: 370 },
      ),
      cardMessage.animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 430, delay: 150, easing: rise, fill: "both" },
      ),
      cardShade.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 420,
        easing: "ease-out",
      }),
    ];
  }

  function animateDesktopOpening() {
    const gateBounds = gateCard.getBoundingClientRect();
    const bookBounds = cardBook.getBoundingClientRect();
    const pageWidth = bookBounds.width / 2;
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
    return [
      bookMotion,
      cardLeaf.animate(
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
      ),
      cardShade.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        easing: "ease-out",
      }),
    ];
  }

  function openCard() {
    if (card.open) return;
    card.showModal();
    cardPages.scrollTop = 0;

    const stacked = stackedCard.matches;
    gateCard.classList.toggle("is-covered", !stacked);
    if (motionPreference.matches) return;

    card.classList.add("is-opening");
    openingAnimations = stacked
      ? animateMobileOpening()
      : animateDesktopOpening();
    openingAnimations[0].onfinish = clearOpeningAnimation;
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
  const cardPassword = "Mai";
  let wrongAttempts = 0;

  openButton.addEventListener("click", () => passwordDialog.showModal());
  cancelPasswordButton.addEventListener("click", () => passwordDialog.close());
  passwordDialog.addEventListener("close", () => {
    passwordForm.reset();
    passwordInput.removeAttribute("aria-invalid");
    if (!card.open) openButton.focus({ preventScroll: true });
  });
  passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const entered = passwordInput.value.trim().normalize("NFC").toLowerCase();
    if (!entered) {
      passwordInput.focus();
      return;
    }

    if (entered === cardPassword.toLowerCase()) {
      wrongAttempts = 0;
      passwordFeedback.textContent = "";
      passwordDialog.close();
      openCard();
      return;
    }

    wrongAttempts += 1;
    passwordInput.setAttribute("aria-invalid", "true");
    if (wrongAttempts >= 5) {
      passwordFeedback.textContent = `Mật khẩu là “${cardPassword}”.`;
    } else if (wrongAttempts >= 3) {
      passwordFeedback.textContent =
        "Gợi ý: Tên Kim Định hay gọi Xuân Mai thay cho Xuân Mai.";
    } else {
      passwordFeedback.textContent = "Mật khẩu chưa đúng. Thử lại nhé!";
    }
    passwordInput.focus();
    passwordInput.select();
  });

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
  let lastFrame;
  let snowFrame;
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const density = motionPreference.matches ? 13000 : 5200;
    const minimumFlakes = motionPreference.matches ? 50 : 80;
    const maximumFlakes = motionPreference.matches ? 100 : 260;
    const flakeCount = Math.max(
      minimumFlakes,
      Math.min(maximumFlakes, Math.round((width * height) / density)),
    );
    if (flakes.length > flakeCount) flakes.length = flakeCount;
    for (let i = 0; i < flakeCount; i += 1) flakes[i] = makeFlake(true);
  }

  function makeFlake(initial = false) {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -6,
      r: 0.7 + depth * 2.8,
      speed: 12 + depth * 33,
      drift: 6 + depth * 13,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.3 + depth * 0.5,
    };
  }

  function drawSnow(now) {
    const seconds = motionPreference.matches
      ? 0
      : Math.min((now - (lastFrame ?? now)) / 1000, 0.04);
    lastFrame = now;
    context.clearRect(0, 0, width, height);
    flakes.forEach((flake) => {
      flake.y += flake.speed * seconds;
      flake.x +=
        Math.sin(flake.y * 0.011 + flake.phase) * flake.drift * seconds;
      if (flake.y > height + 6) {
        Object.assign(flake, makeFlake());
      }
      context.beginPath();
      context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      context.fillStyle = `rgba(255,250,241,${flake.alpha})`;
      context.fill();
    });
    if (!motionPreference.matches) {
      snowFrame = window.requestAnimationFrame(drawSnow);
    }
  }

  function restartSnow() {
    window.cancelAnimationFrame(snowFrame);
    resizeCanvas();
    lastFrame = undefined;
    snowFrame = window.requestAnimationFrame(drawSnow);
  }

  if (context) {
    restartSnow();
    window.addEventListener("resize", restartSnow);
    motionPreference.addEventListener("change", restartSnow);
  }
})();
