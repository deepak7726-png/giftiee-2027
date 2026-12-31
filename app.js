/**
 * Giftiee – Interactive 3D Romantic New Year 2027 Experience
 * Engines:
 *   - High-DPI Starfield, Floating Hearts, Sky Lanterns & Fireworks Canvas
 *   - Particle Text-to-Envelope Assembly & Seal Break Explosions Canvas
 *   - Letter-to-Lantern Dissolve & Morph Canvas
 *   - Romantic Web Audio API Music Box + Warm Pad Synthesizer (with custom MP3 option)
 *   - Typewriter Hinglish Letter Reveal (grapheme-safe for all emojis)
 *   - Four-Photo 3D Gallery with Live Upload & Full-Screen Lightbox
 */

(() => {
  "use strict";

  const cfg = window.GIFTIEE_CONFIG;
  if (!cfg) return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches || navigator.maxTouchPoints > 1;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

  // Runtime state
  const state = {
    photos: cfg.photos.map((p) => ({ ...p })),
    activeScene: "entrance",
    envelopeOpened: false,
    openingInProgress: false,
    letterStarted: false,
    letterDone: false,
    lanternMorphed: false,
    lightboxIndex: 0,
    soundPlaying: false,
    typeTimer: null,
    objectUrls: []
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  const els = {
    loadingScreen: $("loadingScreen"),
    loadingBar: $("loadingBar"),
    siteHeader: $("siteHeader"),
    soundToggle: $("soundToggle"),
    customAudio: $("customAudio"),

    skyCanvas: $("skyCanvas"),
    envelopeFxCanvas: $("envelopeFxCanvas"),
    lanternMorphCanvas: $("lanternMorphCanvas"),

    heroHeading: $("heroHeading"),
    heroSubtitle: $("heroSubtitle"),
    openSurpriseBtn: $("openSurpriseBtn"),
    openBtnLabel: $("openBtnLabel"),
    entranceActions: $("entranceActions"),

    envelopeStage: $("envelopeStage"),
    envelopeFloatWrap: $("envelopeFloatWrap"),
    envelope3d: $("envelope3d"),
    waxSeal: $("waxSeal"),
    envPhotoImg: $("envPhotoImg"),
    envRecipientLabel: $("envRecipientLabel"),
    envStampYear: $("envStampYear"),
    countdownOverlay: $("countdownOverlay"),
    countdownNumber: $("countdownNumber"),

    letterCard: $("letterCard"),
    letterPhotoFrame: $("letterPhotoFrame"),
    letterPhotoImg: $("letterPhotoImg"),
    letterTypedContent: $("letterTypedContent"),
    typeCursor: $("typeCursor"),
    letterFinalHeart: $("letterFinalHeart"),
    revealFullLetterBtn: $("revealFullLetterBtn"),
    toMemoriesBtn: $("toMemoriesBtn"),

    memoriesGrid: $("memoriesGrid"),
    toggleUploadPanelBtn: $("toggleUploadPanelBtn"),
    uploadPanel: $("uploadPanel"),
    uploadControlsGrid: $("uploadControlsGrid"),
    resetPhotosBtn: $("resetPhotosBtn"),
    continueToLanternBtn: $("continueToLanternBtn"),

    morphLetterEcho: $("morphLetterEcho"),
    heroLanternWrap: $("heroLanternWrap"),
    lanternPhotoImg: $("lanternPhotoImg"),
    lanternHeading: $("lanternHeading"),
    lanternSub: $("lanternSub"),
    replayLanternBtn: $("replayLanternBtn"),
    toFinaleBtn: $("toFinaleBtn"),

    sceneFinale: $("scene-finale"),
    finaleYear: $("finaleYear"),
    finalHeading: $("finalHeading"),
    finalSubtitle: $("finalSubtitle"),
    finalMessage: $("finalMessage"),
    footerRecipient: $("footerRecipient"),
    launchWishBtn: $("launchWishBtn"),
    replaySurpriseBtn: $("replaySurpriseBtn"),

    lightbox: $("lightbox"),
    lightboxBackdrop: $("lightboxBackdrop"),
    lightboxClose: $("lightboxClose"),
    lightboxPrev: $("lightboxPrev"),
    lightboxNext: $("lightboxNext"),
    lightboxImg: $("lightboxImg"),
    lightboxCounter: $("lightboxCounter"),
    lightboxTitle: $("lightboxTitle"),
    lightboxSub: $("lightboxSub")
  };

  /* ========================================================================
     1. PERSONALIZATION & LOCAL PERSISTENCE
     ======================================================================== */
  const STORAGE_KEY = "giftiee_2027_custom_photos_v1";

  function loadSavedPhotos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved)) return;
      saved.slice(0, 4).forEach((dataUrl, i) => {
        if (typeof dataUrl === "string" && dataUrl.startsWith("data:image/")) {
          state.photos[i].src = dataUrl;
        }
      });
    } catch {
      // Ignore storage read issues safely
    }
  }

  function savePhotosToStorage() {
    try {
      const payload = state.photos.map((p) => (p.customDataUrl ? p.customDataUrl : null));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Gracefully skip if storage quota exceeded
    }
  }

  function applyConfig() {
    document.title = cfg.pageTitle || `${cfg.websiteName} – A Surprise for My ${cfg.recipient} ❤️`;
    document.querySelectorAll("[data-config='websiteName']").forEach((el) => (el.textContent = cfg.websiteName));
    document.querySelectorAll("[data-config='year']").forEach((el) => (el.textContent = cfg.year));

    els.heroHeading.textContent = cfg.heroHeading;
    els.heroSubtitle.textContent = cfg.heroSubtitle;
    els.openBtnLabel.textContent = cfg.openButtonText;
    els.envRecipientLabel.textContent = cfg.envelopeLabel;
    els.envStampYear.textContent = cfg.envelopeStamp || cfg.year;

    els.finaleYear.textContent = cfg.year;
    els.finalHeading.textContent = cfg.finalHeading;
    els.finalSubtitle.textContent = cfg.finalSubtitle;
    els.finalMessage.textContent = cfg.finalMessage;
    els.footerRecipient.textContent = cfg.recipient;

    syncFeaturedImages();
  }

  function syncFeaturedImages() {
    const envPhoto = state.photos[cfg.envelopePhotoIndex] || state.photos[0];
    const letterPhoto = state.photos[cfg.letterPhotoIndex] || state.photos[0];
    const lanternPhoto = state.photos[cfg.lanternPhotoIndex] || state.photos[0];

    els.envPhotoImg.src = envPhoto.src;
    els.envPhotoImg.style.objectPosition = envPhoto.objectPosition || "50% 30%";
    els.envPhotoImg.alt = envPhoto.alt || envPhoto.caption;

    els.letterPhotoImg.src = letterPhoto.src;
    els.letterPhotoImg.style.objectPosition = letterPhoto.objectPosition || "50% 30%";
    els.letterPhotoImg.alt = letterPhoto.alt || letterPhoto.caption;

    els.lanternPhotoImg.src = lanternPhoto.src;
    els.lanternPhotoImg.style.objectPosition = lanternPhoto.objectPosition || "50% 30%";
    els.lanternPhotoImg.alt = lanternPhoto.alt || lanternPhoto.caption;
  }

  /* ========================================================================
     2. ROMANTIC BACKGROUND MUSIC (Web Audio Synth + Custom MP3 Option)
     ======================================================================== */
  const music = (() => {
    let ctx = null;
    let masterGain = null;
    let loopTimer = null;
    let chordIdx = 0;
    let usingCustom = false;

    // Warm romantic progression in F major / D minor (frequencies in Hz)
    const chords = [
      { pad: [174.61, 220.0, 261.63, 329.63], arp: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0] }, // Fmaj7
      { pad: [164.81, 196.0, 246.94, 293.66], arp: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0] }, // Em7
      { pad: [146.83, 174.61, 220.0, 261.63], arp: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] }, // Dm7
      { pad: [130.81, 164.81, 196.0, 246.94], arp: [261.63, 329.63, 392.0, 493.88, 523.25, 392.0] }, // Cmaj7
      { pad: [116.54, 174.61, 220.0, 293.66], arp: [349.23, 440.0, 587.33, 440.0, 349.23, 293.66] }, // Bbmaj7
      { pad: [110.0, 164.81, 196.0, 261.63], arp: [329.63, 392.0, 523.25, 659.25, 523.25, 392.0] }   // Am7
    ];

    function initAudio() {
      if (ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      // Soft warm stereo feedback delay for dreamy hall shimmer
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.42;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.34;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 1800;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.78;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.42;

      masterGain.connect(dryGain);
      dryGain.connect(ctx.destination);

      masterGain.connect(delay);
      delay.connect(damp);
      damp.connect(feedback);
      feedback.connect(delay);
      damp.connect(wetGain);
      wetGain.connect(ctx.destination);
      return true;
    }

    function playNote(freq, startTime, duration, volume, type = "sine") {
      if (!ctx || !masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + Math.min(0.08, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    }

    function scheduleBar() {
      if (!state.soundPlaying || !ctx) return;
      const chord = chords[chordIdx % chords.length];
      const now = ctx.currentTime + 0.04;
      chordIdx++;

      // Velvet low pad
      chord.pad.forEach((f) => {
        playNote(f, now, 4.1, 0.028, "triangle");
      });

      // Romantic music-box celesta arpeggio
      chord.arp.forEach((f, idx) => {
        const t = now + idx * 0.62;
        playNote(f, t, 2.3, 0.055, "sine");
        playNote(f * 2, t, 1.4, 0.015, "sine"); // crystal overtone
      });

      loopTimer = setTimeout(scheduleBar, 3720);
    }

    function updateUI(playing) {
      els.soundToggle.classList.toggle("is-playing", playing);
      els.soundToggle.setAttribute("aria-pressed", String(playing));
      const label = els.soundToggle.querySelector(".sound-label");
      if (label) label.textContent = playing ? "Sound On" : "Sound Off";
    }

    async function start() {
      if (state.soundPlaying) return;
      if (cfg.musicUrl && cfg.musicUrl.trim() !== "") {
        try {
          if (!els.customAudio.src) els.customAudio.src = cfg.musicUrl;
          els.customAudio.volume = 0.55;
          await els.customAudio.play();
          usingCustom = true;
          state.soundPlaying = true;
          updateUI(true);
          return;
        } catch {
          usingCustom = false;
        }
      }

      if (!initAudio()) return;
      if (ctx.state === "suspended") {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }
      state.soundPlaying = true;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.95, ctx.currentTime, 0.45);
      clearTimeout(loopTimer);
      scheduleBar();
      updateUI(true);
    }

    function stop() {
      state.soundPlaying = false;
      clearTimeout(loopTimer);
      if (usingCustom) {
        els.customAudio.pause();
      }
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      }
      updateUI(false);
    }

    function toggle() {
      if (state.soundPlaying) stop();
      else start();
    }

    function playChime(freq = 659.25) {
      if (!state.soundPlaying || usingCustom || !ctx) return;
      const now = ctx.currentTime;
      playNote(freq, now, 1.35, 0.08, "sine");
      playNote(freq * 1.5, now + 0.05, 1.1, 0.032, "sine");
    }

    return { start, stop, toggle, playChime };
  })();

  /* ========================================================================
     3. GLOBAL SKY CANVAS (Starfield, Shooting Stars, Lanterns & Fireworks)
     ======================================================================== */
  const sky = (() => {
    const canvas = els.skyCanvas;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let stars = [];
    let shootingStars = [];
    let floatingHearts = [];
    let lanterns = [];
    let rockets = [];
    let sparks = [];
    let lastTime = 0;
    let fireworkCooldown = 1.6;
    let lanternSpawnTimer = 0.8;

    const palette = ["#ff4d8d", "#ff85b3", "#ffb35c", "#ffe2b8", "#ff2f73", "#ffd1e3"];

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      initStars();
    }

    function initStars() {
      const count = isMobile ? 95 : 190;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.65 + 0.35,
        alpha: Math.random() * 0.7 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.8 + 0.6,
        hue: Math.random() > 0.72 ? "#ffe0b5" : Math.random() > 0.55 ? "#ffc4db" : "#fff7fa"
      }));

      const heartCount = isMobile ? 10 : 20;
      floatingHearts = Array.from({ length: heartCount }, () => makeFloatingHeart(true));

      lanterns = Array.from({ length: isMobile ? 3 : 6 }, () => makeLantern(true));
    }

    function makeFloatingHeart(randomY = false) {
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 20 + Math.random() * 40,
        size: Math.random() * 7 + 4.5,
        vy: Math.random() * 18 + 10,
        swayAmp: Math.random() * 24 + 10,
        swaySpeed: Math.random() * 1.2 + 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.32 + 0.14,
        color: Math.random() > 0.4 ? "#ff4d8d" : "#ffb35c"
      };
    }

    function makeLantern(randomY = false) {
      const depth = Math.random() * 0.8 + 0.35;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 40 + Math.random() * 60,
        scale: depth,
        vy: (18 + Math.random() * 18) * depth,
        drift: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        flickerSpeed: 2 + Math.random() * 2.5
      };
    }

    function drawHeartPath(c, x, y, s) {
      c.beginPath();
      c.moveTo(x, y + s * 0.35);
      c.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.55);
      c.bezierCurveTo(x - s, y + s * 1.05, x, y + s * 1.45, x, y + s * 1.75);
      c.bezierCurveTo(x, y + s * 1.45, x + s, y + s * 1.05, x + s, y + s * 0.55);
      c.bezierCurveTo(x + s, y, x, y, x, y + s * 0.35);
      c.closePath();
    }

    function launchFirework(targetX = null, targetY = null, isHeart = false) {
      if (prefersReducedMotion) return;
      const x = targetX !== null ? targetX : w * (0.14 + Math.random() * 0.72);
      const yGoal = targetY !== null ? targetY : h * (0.12 + Math.random() * 0.36);
      rockets.push({
        x: x + (Math.random() - 0.5) * 40,
        y: h + 10,
        vx: (x - (x + (Math.random() - 0.5) * 40)) * 0.6,
        vy: -Math.sqrt(Math.max(120, h - yGoal)) * 25.5,
        targetY: yGoal,
        color: palette[Math.floor(Math.random() * palette.length)],
        isHeart
      });
    }

    function explodeAt(x, y, baseColor, isHeart = false) {
      if (prefersReducedMotion) return;
      const count = isHeart ? (isMobile ? 48 : 80) : isMobile ? 38 : 68;
      const accent = Math.random() > 0.45 ? "#ffb35c" : "#ff4d8d";

      for (let i = 0; i < count; i++) {
        let vx, vy;
        if (isHeart) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const speed = (isMobile ? 8.5 : 11.5) + Math.random() * 1.4;
          vx = hx * speed;
          vy = hy * speed;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = 45 + Math.random() * (isMobile ? 135 : 210);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }
        sparks.push({
          x,
          y,
          vx,
          vy,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.85,
          size: Math.random() * 2.1 + 1.1,
          color: i % 4 === 0 ? accent : baseColor,
          trail: []
        });
      }

      // Limit max sparks for smooth 60 FPS
      const maxSparks = isMobile ? 450 : 950;
      if (sparks.length > maxSparks) {
        sparks.splice(0, sparks.length - maxSparks);
      }
    }

    function drawLantern(l, time) {
      const s = l.scale;
      const width = 20 * s;
      const height = 27 * s;
      const flicker = 0.88 + Math.sin(time * l.flickerSpeed + l.phase) * 0.12;

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(Math.sin(time * 0.9 + l.phase) * 0.08);

      // Soft warm glow halo
      const halo = ctx.createRadialGradient(0, 0, 2 * s, 0, 0, 42 * s);
      halo.addColorStop(0, `rgba(255, 198, 120, ${0.45 * flicker})`);
      halo.addColorStop(0.45, `rgba(255, 77, 141, ${0.14 * flicker})`);
      halo.addColorStop(1, "rgba(255, 179, 92, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 42 * s, 0, Math.PI * 2);
      ctx.fill();

      // Lantern body
      const bodyGrad = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
      bodyGrad.addColorStop(0, `rgba(210, 58, 92, ${0.88 * flicker})`);
      bodyGrad.addColorStop(0.5, `rgba(255, 152, 92, ${0.95 * flicker})`);
      bodyGrad.addColorStop(1, `rgba(255, 240, 194, ${0.98 * flicker})`);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-width * 0.38, height * 0.5);
      ctx.quadraticCurveTo(-width * 0.56, 0, -width * 0.32, -height * 0.5);
      ctx.lineTo(width * 0.32, -height * 0.5);
      ctx.quadraticCurveTo(width * 0.56, 0, width * 0.38, height * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    function tick(now) {
      const dt = Math.min(0.045, (now - lastTime) / 1000 || 0.016);
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, w, h);

      // 1. Twinkling stars
      for (const st of stars) {
        const twinkle = 0.55 + Math.sin(t * st.speed + st.phase) * 0.45;
        ctx.globalAlpha = st.alpha * twinkle;
        ctx.fillStyle = st.hue;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Shooting stars
      if (!prefersReducedMotion && Math.random() < dt * 0.22 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * w * 0.85,
          y: Math.random() * h * 0.32,
          vx: 380 + Math.random() * 190,
          vy: 150 + Math.random() * 90,
          life: 0,
          maxLife: 0.72
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.life += dt;
        ss.x += ss.vx * dt;
        ss.y += ss.vy * dt;
        const p = 1 - ss.life / ss.maxLife;
        if (p <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - 85, ss.y - 34);
        grad.addColorStop(0, `rgba(255, 232, 200, ${p * 0.9})`);
        grad.addColorStop(0.5, `rgba(255, 77, 141, ${p * 0.45})`);
        grad.addColorStop(1, "rgba(255, 77, 141, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - 85, ss.y - 34);
        ctx.stroke();
      }

      // 3. Background Sky Lanterns (density ramps up in Scenes 5 & 6)
      const desiredLanterns =
        state.activeScene === "finale" ? (isMobile ? 14 : 24) :
        state.activeScene === "lantern" ? (isMobile ? 10 : 18) :
        (isMobile ? 3 : 5);

      lanternSpawnTimer -= dt;
      if (lanterns.length < desiredLanterns && lanternSpawnTimer <= 0) {
        lanterns.push(makeLantern(false));
        lanternSpawnTimer = state.activeScene === "finale" ? 0.42 : 1.1;
      }

      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        if (!prefersReducedMotion) {
          l.y -= l.vy * dt;
          l.x += (l.drift + Math.sin(t * 0.65 + l.phase) * 8) * dt;
        }
        drawLantern(l, t);
        if (l.y < -60) {
          if (lanterns.length <= desiredLanterns) {
            lanterns[i] = makeLantern(false);
          } else {
            lanterns.splice(i, 1);
          }
        }
      }

      // 4. Floating Heart Particles
      for (const fh of floatingHearts) {
        if (!prefersReducedMotion) {
          fh.y -= fh.vy * dt;
          fh.x += Math.sin(t * fh.swaySpeed + fh.phase) * fh.swayAmp * dt * 0.25;
        }
        if (fh.y < -25) {
          Object.assign(fh, makeFloatingHeart(false));
        }
        ctx.save();
        ctx.globalAlpha = fh.alpha;
        ctx.fillStyle = fh.color;
        ctx.shadowColor = fh.color;
        ctx.shadowBlur = 10;
        drawHeartPath(ctx, fh.x, fh.y, fh.size * 0.55);
        ctx.fill();
        ctx.restore();
      }

      // 5. Ambient & Grand Finale Fireworks
      fireworkCooldown -= dt;
      if (fireworkCooldown <= 0 && !prefersReducedMotion) {
        if (state.activeScene === "finale") {
          launchFirework(null, null, Math.random() < 0.34);
          if (Math.random() < 0.42) launchFirework(null, null, false);
          fireworkCooldown = isMobile ? 1.15 : 0.72;
        } else if (state.activeScene === "lantern") {
          launchFirework(null, h * (0.14 + Math.random() * 0.28), Math.random() < 0.25);
          fireworkCooldown = isMobile ? 2.4 : 1.7;
        } else {
          launchFirework(null, h * (0.1 + Math.random() * 0.26), false);
          fireworkCooldown = 4.6 + Math.random() * 2.5;
        }
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 320 * dt;

        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (r.y <= r.targetY || r.vy >= -25) {
          explodeAt(r.x, r.y, r.color, r.isHeart);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > 5) sp.trail.shift();

        sp.vx *= 0.982;
        sp.vy *= 0.982;
        sp.vy += 68 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        const alpha = Math.pow(1 - sp.life / sp.maxLife, 1.45);
        if (sp.trail.length > 1) {
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = alpha * 0.45;
          ctx.lineWidth = sp.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
          for (let j = 1; j < sp.trail.length; j++) ctx.lineTo(sp.trail[j].x, sp.trail[j].y);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(tick);
    }

    function init() {
      resize();
      window.addEventListener("resize", resize);
      requestAnimationFrame(tick);
    }

    return {
      init,
      launchHeartAt: (x, y) => explodeAt(x, y, "#ff4d8d", true),
      launchRandomHeart: () => launchFirework(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.28), true)
    };
  })();

  /* ========================================================================
     4. ENVELOPE PARTICLE ASSEMBLY & EXPLOSION FX (Scenes 1 & 2)
     ======================================================================== */
  const envelopeFx = (() => {
    const canvas = els.envelopeFxCanvas;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let particles = [];
    let running = false;

    const glyphs = ["♥", "✦", "✧", "2027", "Love", "Baby", "Forever", "✨"];
    const colors = ["#ff4d8d", "#ff85b3", "#ff2e82", "#ffb35c", "#ffd6a5"];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function getEnvelopeRect() {
      const parentRect = canvas.parentElement.getBoundingClientRect();
      const envRect = els.envelopeStage.getBoundingClientRect();
      return {
        x: envRect.left - parentRect.left,
        y: envRect.top - parentRect.top,
        w: envRect.width,
        h: envRect.height
      };
    }

    function ensureLoop() {
      if (running) return;
      running = true;
      let last = performance.now();

      function step(now) {
        const dt = Math.min(0.045, (now - last) / 1000 || 0.016);
        last = now;
        ctx.clearRect(0, 0, w, h);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          const t = p.life / p.maxLife;

          if (p.mode === "gather") {
            const ease = 1 - Math.pow(1 - t, 3);
            const swirlAngle = p.angle0 + (1 - ease) * p.swirlTurns;
            const radius = p.startRadius * (1 - ease);
            p.x = p.tx + Math.cos(swirlAngle) * radius;
            p.y = p.ty + Math.sin(swirlAngle) * radius * 0.72;
            const alpha = t < 0.78 ? Math.min(1, t * 2.4) : (1 - t) / 0.22;

            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 14;
            if (p.glyph) {
              ctx.font = `600 ${p.size}px "Cormorant Garamond", serif`;
              ctx.textAlign = "center";
              ctx.fillText(p.glyph, p.x, p.y);
            } else {
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else {
            p.vx *= 0.965;
            p.vy *= 0.965;
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const alpha = Math.pow(1 - t, 1.35);

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            if (p.glyph) {
              ctx.font = `${p.size}px serif`;
              ctx.fillText(p.glyph, p.x, p.y);
            } else {
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        if (particles.length > 0) {
          requestAnimationFrame(step);
        } else {
          running = false;
          ctx.clearRect(0, 0, w, h);
        }
      }
      requestAnimationFrame(step);
    }

    function playAssembly() {
      resize();
      if (prefersReducedMotion) {
        els.envelopeFloatWrap.classList.add("is-assembled");
        return;
      }

      const env = getEnvelopeRect();
      const count = isMobile ? 95 : 175;
      particles = [];

      for (let i = 0; i < count; i++) {
        // Pick target point along envelope perimeter and body
        let tx, ty;
        if (i % 2 === 0) {
          const edge = i % 4;
          if (edge === 0) { tx = env.x + Math.random() * env.w; ty = env.y; }
          else if (edge === 1) { tx = env.x + env.w; ty = env.y + Math.random() * env.h; }
          else if (edge === 2) { tx = env.x + Math.random() * env.w; ty = env.y + env.h; }
          else { tx = env.x; ty = env.y + Math.random() * env.h; }
        } else {
          tx = env.x + Math.random() * env.w;
          ty = env.y + Math.random() * env.h;
        }

        const isGlyph = i % 9 === 0;
        particles.push({
          mode: "gather",
          tx,
          ty,
          x: tx,
          y: ty,
          angle0: Math.random() * Math.PI * 2,
          startRadius: Math.max(w, h) * (0.35 + Math.random() * 0.42),
          swirlTurns: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 2.1),
          life: -Math.random() * 0.28,
          maxLife: 1.55 + Math.random() * 0.55,
          size: isGlyph ? 13 + Math.random() * 8 : 1.8 + Math.random() * 2.6,
          glyph: isGlyph ? glyphs[i % glyphs.length] : null,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }

      ensureLoop();

      // Reveal solid 3D envelope as swirling particles condense
      setTimeout(() => {
        els.envelopeFloatWrap.classList.add("is-assembled");
      }, 900);
    }

    function burstAroundEnvelope(amount = 52, spread = 240, originYFactor = 0.54) {
      resize();
      if (prefersReducedMotion) return;
      const env = getEnvelopeRect();
      const cx = env.x + env.w / 2;
      const cy = env.y + env.h * originYFactor;

      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * spread;
        const isHeart = Math.random() < 0.22;
        particles.push({
          mode: "burst",
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          gravity: 130,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.75,
          size: isHeart ? 12 + Math.random() * 7 : 2 + Math.random() * 3.2,
          glyph: isHeart ? "♥" : null,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      ensureLoop();
    }

    window.addEventListener("resize", resize);
    return { playAssembly, burstAroundEnvelope, resize };
  })();

  /* ========================================================================
     5. SCENE 2: COUNTDOWN, SEAL BREAK, FLAP OPEN & PHOTO SLIDE
     ======================================================================== */
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function triggerOpenSequence() {
    if (state.openingInProgress || state.envelopeOpened) return;
    state.openingInProgress = true;
    els.openSurpriseBtn.disabled = true;
    els.entranceActions.classList.add("is-hidden");

    // Start romantic music on first gesture
    music.start();

    els.envelopeFloatWrap.classList.add("is-opening");

    // 3 - 2 - 1 glowing countdown with pink explosions
    const overlay = els.countdownOverlay;
    const numEl = els.countdownNumber;
    const rings = overlay.querySelectorAll(".countdown-ring");
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");

    const ticks = [3, 2, 1];
    const chimeNotes = [523.25, 587.33, 659.25];
    for (let i = 0; i < ticks.length; i++) {
      numEl.textContent = String(ticks[i]);
      numEl.classList.remove("is-pop");
      rings.forEach((r) => r.classList.remove("is-pulsing"));
      void numEl.offsetWidth; // trigger reflow for animation restart
      numEl.classList.add("is-pop");
      rings.forEach((r) => r.classList.add("is-pulsing"));

      music.playChime(chimeNotes[i]);
      envelopeFx.burstAroundEnvelope(isMobile ? 28 : 48, 220, 0.52);
      await wait(900);
    }

    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");

    // Break the wax seal realistically
    els.waxSeal.classList.add("is-cracking");
    music.playChime(783.99);
    await wait(320);
    els.waxSeal.classList.add("is-broken");
    envelopeFx.burstAroundEnvelope(isMobile ? 45 : 75, 290, 0.56);
    await wait(440);

    // Rotate top flap using CSS 3D transform to reveal heart lining
    els.envelope3d.classList.add("flap-open");
    await wait(620);

    // Slide square photo card upward out of envelope
    els.envelope3d.classList.add("photo-rising");
    envelopeFx.burstAroundEnvelope(isMobile ? 35 : 60, 260, 0.25);
    await wait(1650);

    state.envelopeOpened = true;
    state.openingInProgress = false;

    // Smoothly transition into Love Letter scene
    revealAndScrollToLetter();
  }

  /* ========================================================================
     6. SCENE 3: ROMANTIC LOVE LETTER (Grapheme-Safe Typewriter)
     ======================================================================== */
  function splitGraphemes(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  function revealAndScrollToLetter() {
    els.letterCard.classList.add("is-revealed");
    document.getElementById("scene-letter").scrollIntoView({ behavior: "smooth", block: "start" });
    if (!state.letterStarted) {
      setTimeout(startTypewriter, 520);
    }
  }

  function finishLetterImmediately() {
    clearTimeout(state.typeTimer);
    state.letterStarted = true;
    state.letterDone = true;

    const paragraphs = cfg.letterText.split(/\n\n+/);
    els.letterTypedContent.innerHTML = "";
    paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      p.style.whiteSpace = "pre-line";
      els.letterTypedContent.appendChild(p);
    });

    els.typeCursor.classList.add("is-done");
    els.letterFinalHeart.classList.add("is-bloomed");
    els.revealFullLetterBtn.parentElement.classList.add("is-done");
  }

  function startTypewriter() {
    if (state.letterStarted) return;
    state.letterStarted = true;
    els.letterCard.classList.add("is-revealed");

    if (prefersReducedMotion) {
      finishLetterImmediately();
      return;
    }

    const paragraphs = cfg.letterText.split(/\n\n+/).map((p) => splitGraphemes(p));
    els.letterTypedContent.innerHTML = "";
    els.typeCursor.classList.remove("is-done");
    els.letterFinalHeart.classList.remove("is-bloomed");
    els.revealFullLetterBtn.parentElement.classList.remove("is-done");

    let pIdx = 0;
    let cIdx = 0;
    let currentP = null;

    function typeNext() {
      if (state.letterDone) return;
      if (pIdx >= paragraphs.length) {
        state.letterDone = true;
        els.typeCursor.classList.add("is-done");
        els.letterFinalHeart.classList.add("is-bloomed");
        els.revealFullLetterBtn.parentElement.classList.add("is-done");
        music.playChime(783.99);
        return;
      }

      if (!currentP) {
        currentP = document.createElement("p");
        currentP.style.whiteSpace = "pre-line";
        els.letterTypedContent.appendChild(currentP);
      }

      const chars = paragraphs[pIdx];
      if (cIdx < chars.length) {
        const ch = chars[cIdx++];
        currentP.textContent += ch;
        let delay = 22;
        if (ch === "\n") delay = 240;
        else if (".!?—".includes(ch)) delay = 140;
        else if (ch === ",") delay = 75;
        state.typeTimer = setTimeout(typeNext, delay);
      } else {
        pIdx++;
        cIdx = 0;
        currentP = null;
        state.typeTimer = setTimeout(typeNext, 260);
      }
    }

    typeNext();
  }

  /* ========================================================================
     7. SCENE 4: FOUR-PHOTO ROMANTIC GALLERY + UPLOADS + LIGHTBOX
     ======================================================================== */
  function renderGallery() {
    els.memoriesGrid.innerHTML = "";
    els.uploadControlsGrid.innerHTML = "";

    state.photos.slice(0, 4).forEach((photo, idx) => {
      const numLabel = `0${idx + 1}`;

      // Gallery 3D Card
      const card = document.createElement("article");
      card.className = "memory-card";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open memory ${idx + 1}: ${photo.caption}`);
      card.innerHTML = `
        <div class="memory-photo-wrap">
          <img
            src="${photo.src}"
            alt="${escapeAttr(photo.alt || photo.caption)}"
            style="object-position: ${photo.objectPosition || "50% 30%"};"
            loading="lazy"
          />
          <div class="memory-photo-scrim" aria-hidden="true"></div>
          <span class="memory-index">${numLabel} / 04</span>
          <button type="button" class="card-quick-upload" data-upload-index="${idx}" title="Replace Photo ${idx + 1}">
            ✎ Change
          </button>
          <div class="card-hearts" aria-hidden="true">
            <i>♥</i><i>♥</i><i>♥</i>
          </div>
        </div>
        <div class="memory-meta">
          <p class="memory-caption">${escapeHtml(photo.caption)}</p>
          ${photo.subCaption ? `<p class="memory-sub">${escapeHtml(photo.subCaption)}</p>` : ""}
        </div>
      `;

      // Interactive 3D tilt & glare sweep
      if (!prefersReducedMotion) {
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const ry = (px - 0.5) * 14;
          const rx = -(py - 0.5) * 14;
          card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
          card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
          card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      }

      // Open lightbox on card click (except quick-upload button)
      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-quick-upload")) {
          e.stopPropagation();
          const input = document.getElementById(`photoUpload_${idx}`);
          if (input) input.click();
          return;
        }
        openLightbox(idx);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });

      els.memoriesGrid.appendChild(card);

      // Separate Upload Control Slot (supports JPG, JPEG, PNG, WEBP)
      const slot = document.createElement("div");
      slot.className = "upload-slot";
      slot.innerHTML = `
        <div class="upload-slot-thumb">
          <img src="${photo.src}" alt="Preview photo ${idx + 1}" style="object-position: ${photo.objectPosition || "50% 30%"};" />
        </div>
        <div class="upload-slot-label">Photo ${idx + 1}</div>
        <div class="upload-slot-cap">${escapeHtml(photo.caption)}</div>
        <input
          type="file"
          id="photoUpload_${idx}"
          class="upload-file-input"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        />
        <label for="photoUpload_${idx}" class="upload-trigger-btn">Upload Image</label>
      `;

      const input = slot.querySelector(`#photoUpload_${idx}`);
      input.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        handlePhotoUpload(idx, file);
      });

      els.uploadControlsGrid.appendChild(slot);
    });
  }

  function handlePhotoUpload(idx, file) {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Please choose a JPG, JPEG, PNG, or WEBP image.");
      return;
    }

    // Immediate crisp preview via ObjectURL
    const url = URL.createObjectURL(file);
    state.objectUrls.push(url);
    state.photos[idx].src = url;
    state.photos[idx].objectPosition = "50% 35%";

    // Optional resized copy for safe localStorage persistence
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1000;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const temp = document.createElement("canvas");
        temp.width = width;
        temp.height = height;
        const tctx = temp.getContext("2d");
        tctx.drawImage(img, 0, 0, width, height);
        try {
          state.photos[idx].customDataUrl = temp.toDataURL("image/jpeg", 0.82);
          savePhotosToStorage();
        } catch {
          // Ignore silently
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);

    renderGallery();
    syncFeaturedImages();
  }

  function resetAllPhotos() {
    state.objectUrls.forEach((u) => URL.revokeObjectURL(u));
    state.objectUrls = [];
    state.photos = cfg.photos.map((p) => ({ ...p }));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    renderGallery();
    syncFeaturedImages();
  }

  // Lightbox controls
  function openLightbox(idx) {
    state.lightboxIndex = (idx + state.photos.length) % state.photos.length;
    updateLightbox();
    els.lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
  }

  function updateLightbox() {
    const photo = state.photos[state.lightboxIndex];
    els.lightboxImg.src = photo.src;
    els.lightboxImg.alt = photo.alt || photo.caption;
    els.lightboxCounter.textContent = `0${state.lightboxIndex + 1} / 0${state.photos.length}`;
    els.lightboxTitle.textContent = photo.caption;
    els.lightboxSub.textContent = photo.subCaption || "";
  }

  function stepLightbox(dir) {
    state.lightboxIndex = (state.lightboxIndex + dir + state.photos.length) % state.photos.length;
    updateLightbox();
  }

  /* ========================================================================
     8. SCENE 5: LETTER-TO-LANTERN PARTICLE TRANSFORMATION
     ======================================================================== */
  const lanternMorph = (() => {
    const canvas = els.lanternMorphCanvas;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let particles = [];
    let animId = null;

    const colors = ["#ff4d8d", "#ff8ab5", "#ffb35c", "#ffd9a0", "#ffeec7"];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function play() {
      resize();
      cancelAnimationFrame(animId);
      state.lanternMorphed = true;

      // Reset visual states for crisp replay
      els.morphLetterEcho.classList.remove("is-dissolving");
      els.heroLanternWrap.classList.remove("is-formed");
      els.lanternHeading.textContent = "Turning Every Word Into Light…";
      els.lanternSub.textContent = "Watch our letter dissolve into golden particles and rise as a glowing sky lantern.";

      if (prefersReducedMotion) {
        els.morphLetterEcho.classList.add("is-dissolving");
        els.heroLanternWrap.classList.add("is-formed");
        els.lanternHeading.textContent = "Our Wish Is Floating To The Stars";
        return;
      }

      const cx = w / 2;
      const cy = h * 0.52;
      const count = isMobile ? 360 : 880;
      const lanternW = Math.min(250, w * 0.52);
      const lanternH = lanternW * 1.3;

      particles = Array.from({ length: count }, (_, i) => {
        // Start distributed inside the dissolving letter rectangle
        const sx = cx + (Math.random() - 0.5) * Math.min(440, w * 0.82);
        const sy = cy + (Math.random() - 0.5) * 190;

        // End on the glowing 3D lantern silhouette (oval dome + photo rim)
        const angle = Math.random() * Math.PI * 2;
        const ring = i % 3 === 0 ? 1 : Math.sqrt(Math.random());
        const tx = cx + Math.cos(angle) * (lanternW * 0.48) * ring;
        const ty = cy + Math.sin(angle) * (lanternH * 0.44) * ring;

        return {
          sx,
          sy,
          tx,
          ty,
          ctrlX: cx + (Math.random() - 0.5) * (w * 0.55),
          ctrlY: cy + (Math.random() - 0.5) * 260,
          delay: Math.random() * 0.75,
          dur: 2.1 + Math.random() * 1.15,
          size: Math.random() * 2.5 + 1.0,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      });

      const start = performance.now();
      setTimeout(() => {
        els.morphLetterEcho.classList.add("is-dissolving");
      }, 280);

      setTimeout(() => {
        els.heroLanternWrap.classList.add("is-formed");
        els.lanternHeading.textContent = "Our Wish Is Rising To 2027 ✨";
        els.lanternSub.textContent = "Every memory glows inside this lantern, carrying us into the new year.";
        music.playChime(659.25);
      }, 1750);

      function frame(now) {
        const elapsed = (now - start) / 1000;
        ctx.clearRect(0, 0, w, h);

        let alive = 0;
        for (const p of particles) {
          const localT = (elapsed - p.delay) / p.dur;
          if (localT < 0) {
            alive++;
            continue;
          }
          if (localT > 1.25) continue;
          alive++;

          const t = Math.min(1, localT);
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const inv = 1 - e;
          const x = inv * inv * p.sx + 2 * inv * e * p.ctrlX + e * e * p.tx;
          const y = inv * inv * p.sy + 2 * inv * e * p.ctrlY + e * e * p.ty;

          const alpha = localT <= 1 ? Math.sin(t * Math.PI) * 0.95 + 0.15 : Math.max(0, 1 - (localT - 1) / 0.25);
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        if (alive > 0 && elapsed < 4.8) {
          animId = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      }

      animId = requestAnimationFrame(frame);
    }

    function reset() {
      cancelAnimationFrame(animId);
      ctx.clearRect(0, 0, w, h);
      state.lanternMorphed = false;
      els.morphLetterEcho.classList.remove("is-dissolving");
      els.heroLanternWrap.classList.remove("is-formed");
    }

    window.addEventListener("resize", resize);
    return { play, reset };
  })();

  /* ========================================================================
     9. REPLAY FULL JOURNEY
     ======================================================================== */
  function replaySurprise() {
    clearTimeout(state.typeTimer);
    state.envelopeOpened = false;
    state.openingInProgress = false;
    state.letterStarted = false;
    state.letterDone = false;

    els.openSurpriseBtn.disabled = false;
    els.entranceActions.classList.remove("is-hidden");
    els.envelopeFloatWrap.classList.remove("is-opening", "is-assembled");
    els.envelope3d.classList.remove("flap-open", "photo-rising");
    els.waxSeal.classList.remove("is-cracking", "is-broken");

    els.letterTypedContent.innerHTML = "";
    els.typeCursor.classList.remove("is-done");
    els.letterFinalHeart.classList.remove("is-bloomed");
    els.revealFullLetterBtn.parentElement.classList.remove("is-done");
    els.letterCard.classList.remove("is-revealed");

    lanternMorph.reset();

    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      envelopeFx.playAssembly();
    }, 520);
  }

  /* ========================================================================
     10. UTILITIES & EVENT WIRING
     ======================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function setupObservers() {
    // Header glass background on scroll
    window.addEventListener(
      "scroll",
      () => {
        els.siteHeader.classList.toggle("is-scrolled", window.scrollY > 36);
      },
      { passive: true }
    );

    // Track active scene for sky lantern & firework choreography
    const sceneMap = [
      ["scene-entrance", "entrance"],
      ["scene-letter", "letter"],
      ["memories", "memories"],
      ["scene-lantern", "lantern"],
      ["scene-finale", "finale"]
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = sceneMap.find(([id]) => id === entry.target.id);
          if (!match) return;
          const sceneName = match[1];
          state.activeScene = sceneName;

          if (sceneName === "letter") {
            els.letterCard.classList.add("is-revealed");
            if (!state.letterStarted) startTypewriter();
          }

          if (sceneName === "lantern" && !state.lanternMorphed) {
            lanternMorph.play();
          }

          if (sceneName === "finale") {
            sky.launchRandomHeart();
          }
        });
      },
      { threshold: 0.36 }
    );

    sceneMap.forEach(([id]) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
  }

  function setupEnvelopeTilt() {
    if (prefersReducedMotion || isMobile) return;
    els.envelopeStage.addEventListener("pointermove", (e) => {
      if (state.openingInProgress || state.envelopeOpened) return;
      const r = els.envelopeStage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      els.envelope3d.style.transform = `rotateY(${(px * 14).toFixed(2)}deg) rotateX(${(-py * 12).toFixed(2)}deg)`;
    });
    els.envelopeStage.addEventListener("pointerleave", () => {
      els.envelope3d.style.transform = "";
    });
  }

  function bindEvents() {
    els.soundToggle.addEventListener("click", () => music.toggle());

    els.openSurpriseBtn.addEventListener("click", triggerOpenSequence);
    els.waxSeal.addEventListener("click", triggerOpenSequence);

    els.revealFullLetterBtn.addEventListener("click", finishLetterImmediately);

    els.letterPhotoFrame.addEventListener("click", () => openLightbox(cfg.letterPhotoIndex));
    els.letterPhotoFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(cfg.letterPhotoIndex);
      }
    });

    els.toMemoriesBtn.addEventListener("click", () => {
      document.getElementById("memories").scrollIntoView({ behavior: "smooth" });
    });

    els.toggleUploadPanelBtn.addEventListener("click", () => {
      const isHidden = els.uploadPanel.hidden;
      els.uploadPanel.hidden = !isHidden;
      els.toggleUploadPanelBtn.setAttribute("aria-expanded", String(isHidden));
    });

    els.resetPhotosBtn.addEventListener("click", resetAllPhotos);

    els.continueToLanternBtn.addEventListener("click", () => {
      const target = document.getElementById("scene-lantern");
      const rect = target.getBoundingClientRect();
      const alreadyVisible = rect.top < window.innerHeight * 0.65 && rect.bottom > 0;
      target.scrollIntoView({ behavior: "smooth" });
      if (alreadyVisible && !state.lanternMorphed) {
        lanternMorph.play();
      }
    });

    els.replayLanternBtn.addEventListener("click", () => lanternMorph.play());

    els.toFinaleBtn.addEventListener("click", () => {
      document.getElementById("scene-finale").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => sky.launchRandomHeart(), 420);
    });

    // Interactive fireworks on click in Scene 6
    els.sceneFinale.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      sky.launchHeartAt(e.clientX, e.clientY);
      music.playChime(659.25 + Math.random() * 140);
    });

    els.launchWishBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sky.launchRandomHeart();
      music.playChime(783.99);
    });

    els.replaySurpriseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      replaySurprise();
    });

    // Lightbox events
    els.lightboxBackdrop.addEventListener("click", closeLightbox);
    els.lightboxClose.addEventListener("click", closeLightbox);
    els.lightboxPrev.addEventListener("click", () => stepLightbox(-1));
    els.lightboxNext.addEventListener("click", () => stepLightbox(1));

    // Lightbox keyboard & touch swipe
    document.addEventListener("keydown", (e) => {
      if (els.lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    let touchStartX = 0;
    els.lightbox.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    els.lightbox.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );
  }

  /* ========================================================================
     11. BOOTSTRAP & LOADING SEQUENCE
     ======================================================================== */
  function init() {
    loadSavedPhotos();
    applyConfig();
    renderGallery();
    sky.init();
    bindEvents();
    setupObservers();
    setupEnvelopeTilt();

    // Smooth loading progress animation
    requestAnimationFrame(() => {
      els.loadingBar.style.width = "48%";
    });
    setTimeout(() => {
      els.loadingBar.style.width = "100%";
    }, 520);

    setTimeout(() => {
      els.loadingScreen.classList.add("is-hidden");
      document.body.classList.remove("state-loading");

      // Pause/avoid heavy work safely if GSAP isn't reachable offline
      if (window.gsap && !prefersReducedMotion) {
        window.gsap.from("#heroCopy > *", {
          y: 22,
          opacity: 0,
          duration: 0.95,
          stagger: 0.14,
          ease: "power3.out",
          clearProps: "transform,opacity"
        });
      }

      // Kick off swirling pink/magenta particle-to-envelope assembly
      envelopeFx.playAssembly();
    }, 1050);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
