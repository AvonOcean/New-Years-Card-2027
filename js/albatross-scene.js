/**
 * Cinematic New Year's 2027 Ocean Albatross & Dolphin Finale Scene
 *
 * Choreography:
 *   Act 1 (0.0s -> 7.0s):  Prominent Wandering Albatross soars gracefully over calm dark midnight ocean
 *   Act 2 (7.0s -> 10.0s): Albatross water-skis and lands gently in the water, floating ~3s
 *   Act 3 (10.0s -> 13.0s): Albatross spreads massive wings wide and glows radiantly ~3s
 *   Act 4 (13.0s -> 16.0s): Albatross lays a big glowing floating egg and flies away into the night sky
 *   Act 5 (16.0s -> 21.0s): Floating egg glows intensely & explodes into a 5-second blaze of vibrant fireworks!
 *   Act 6 (21.0s+):         Everything settles; environment brightens into a luminous golden-teal dawn;
 *                           a pod of 7 vocal Bottlenose Dolphins arrives & leaps joyfully from the ocean;
 *                           the Albatross returns soaring & singing with its mate;
 *                           and a grand glowing "Happy New Year 2027" banner displays across the screen!
 */
(function () {
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    t = clamp(t, 0, 1);
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x;
    const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y;
    const dx = 3 * uu * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * tt * (p3.x - p2.x);
    const dy = 3 * uu * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * tt * (p3.y - p2.y);
    return { x, y, dx, dy };
  }

  const FIREWORK_PALETTES = [
    ['#fff6c4', '#ffd35c', '#ff9b26'], // Champagne Gold
    ['#d4fffb', '#4ef2e4', '#16b5d8'], // Bioluminescent Teal
    ['#ffe0f2', '#ff64b8', '#ff2d6b'], // Vibrant Rose Magenta
    ['#e6e0ff', '#a985ff', '#5e6bff'], // Starlight Violet
    ['#fff8d6', '#ff8243', '#ff3b3b'], // Festive Scarlet Gold
    ['#e0ffe8', '#5bff9d', '#24d6c4']  // Emerald Aqua
  ];

  // Pod of 7 playful Bottlenose Dolphins leaping across the bright celebratory ocean
  function createDolphinPod() {
    return [
      { id: 0, startDelay: 0.0,  xStart: 0.06, xEnd: 0.28, depth: 0.86, peakH: 0.25, period: 3.6, scale: 0.96, dir: 1 },
      { id: 1, startDelay: 0.45, xStart: 0.22, xEnd: 0.46, depth: 0.78, peakH: 0.29, period: 3.9, scale: 1.04, dir: 1 },
      { id: 2, startDelay: 0.90, xStart: 0.44, xEnd: 0.68, depth: 0.84, peakH: 0.27, period: 3.5, scale: 1.00, dir: 1 },
      { id: 3, startDelay: 1.25, xStart: 0.92, xEnd: 0.68, depth: 0.74, peakH: 0.26, period: 4.1, scale: 0.92, dir: -1 },
      { id: 4, startDelay: 1.65, xStart: 0.62, xEnd: 0.88, depth: 0.88, peakH: 0.30, period: 3.8, scale: 1.08, dir: 1 },
      { id: 5, startDelay: 2.05, xStart: 0.35, xEnd: 0.14, depth: 0.72, peakH: 0.22, period: 4.2, scale: 0.84, dir: -1 },
      { id: 6, startDelay: 2.45, xStart: 0.74, xEnd: 0.50, depth: 0.80, peakH: 0.26, period: 3.7, scale: 0.95, dir: -1 }
    ];
  }

  class NewYearOceanScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.rafId = null;
      this.running = false;
      this.startTime = 0;
      this.lastTime = 0;

      this.skyStars = [];
      this.ripples = [];
      this.droplets = [];
      this.glowMotes = [];
      this.fwParticles = [];
      this.fwFlashes = [];
      this.musicNotes = [];
      this.confetti = [];
      this.dolphins = createDolphinPod();

      this.flags = {};
      this.nextFireworkAt = 16.0;
      this.nextDolphinCallAt = 21.8;
      this.nextAlbatrossSongAt = 22.8;
      this.dolphinSplashStates = {};

      window.addEventListener('resize', () => this.resize(), { passive: true });
      if (typeof ResizeObserver === 'function' && canvas.parentElement) {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(canvas.parentElement);
      }
      this.initSkyStars();
    }

    initSkyStars() {
      this.skyStars = Array.from({ length: 78 }, () => ({
        rx: Math.random(),
        ry: Math.random() * 0.58,
        r: 0.6 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.5,
        gold: Math.random() > 0.5
      }));
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    start() {
      this.stop();
      this.ripples = [];
      this.droplets = [];
      this.glowMotes = [];
      this.fwParticles = [];
      this.fwFlashes = [];
      this.musicNotes = [];
      this.confetti = [];
      this.flags = {};
      this.dolphinSplashStates = {};
      this.nextFireworkAt = 16.0;
      this.nextDolphinCallAt = 21.8;
      this.nextAlbatrossSongAt = 22.8;

      this.running = true;
      this.startTime = 0;
      this.lastTime = 0;
      this.resize();
      this.rafId = window.requestAnimationFrame((ts) => this.loop(ts));
    }

    stop() {
      this.running = false;
      if (window.NewYearAudio && typeof window.NewYearAudio.stopAllSfx === 'function') {
        window.NewYearAudio.stopAllSfx();
      }
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.width > 0 && this.height > 0) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
    }

    /* ------------------------------------------------------------------------
       Particle Spawners (Ripples, Splashes, Glow Motes, Fireworks, Notes)
       ------------------------------------------------------------------------ */
    spawnRipple(x, y, maxR = 65, color = 'rgba(170, 245, 240, 0.7)') {
      this.ripples.push({ x, y, r: 6, maxR, life: 0, maxLife: 1.5, color });
    }

    spawnSplash(x, y, count = 12, bright = false) {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.15 + Math.random() * 0.7);
        const spd = 45 + Math.random() * 95;
        this.droplets.push({
          x: x + (Math.random() - 0.5) * 14,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.5 + Math.random() * 2.4,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          bright
        });
      }
    }

    spawnGlowMote(x, y, spread = 45, intense = false) {
      this.glowMotes.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * (spread * 0.5),
        vx: (Math.random() - 0.5) * (intense ? 34 : 18),
        vy: -(18 + Math.random() * (intense ? 46 : 26)),
        r: intense ? 2.0 + Math.random() * 2.8 : 1.4 + Math.random() * 2.0,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.9,
        teal: Math.random() > 0.65
      });
    }

    spawnFireworkBurst(x, y, big = false) {
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const count = big ? 84 : 52;
      const ringStyle = Math.random() > 0.55;

      this.fwFlashes.push({ x, y, r: big ? 130 : 85, color: palette[1], life: 0, maxLife: 0.48 });

      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const spd = ringStyle
          ? (big ? 135 : 95) + (Math.random() - 0.5) * 18
          : (40 + Math.random() * (big ? 165 : 115));
        const col = palette[i % palette.length];
        this.fwParticles.push({
          x, y,
          px: x, py: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: col,
          r: big ? 2.2 + Math.random() * 1.8 : 1.6 + Math.random() * 1.6,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.85,
          drag: 0.968 + Math.random() * 0.015,
          twinkle: Math.random() > 0.35
        });
      }

      if (window.NewYearAudio && typeof window.NewYearAudio.playFireworkBurst === 'function') {
        window.NewYearAudio.playFireworkBurst(big ? 0.68 : 0.46);
      }
    }

    spawnMusicNote(x, y, color = '#fff4c2') {
      const syms = ['♪', '♫', '✦'];
      this.musicNotes.push({
        x, y,
        vx: (Math.random() - 0.5) * 18,
        vy: -24 - Math.random() * 18,
        symbol: syms[Math.floor(Math.random() * syms.length)],
        size: 13 + Math.random() * 5,
        color,
        life: 0,
        maxLife: 1.45
      });
    }

    /* ------------------------------------------------------------------------
       Dynamic Sky & Calm Ocean Environment (Dark Midnight -> Radiant 2027 Dawn)
       ------------------------------------------------------------------------ */
    drawSkyAndOcean(ctx, w, h, elapsed, dawnProgress, fireworkFlash) {
      const horizonY = h * 0.57;

      // 1. Sky gradient smoothly transitioning from deep dark midnight -> vibrant golden-teal dawn
      const skyTop = lerpColor([4, 10, 24], [24, 104, 156], dawnProgress);
      const skyMid = lerpColor([9, 22, 46], [56, 158, 186], dawnProgress);
      const skyLow = lerpColor([16, 40, 62], [255, 206, 128], dawnProgress);

      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, skyTop);
      skyGrad.addColorStop(0.62, skyMid);
      skyGrad.addColorStop(1, skyLow);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, horizonY + 2);

      // Subtle rose-gold sunrise glow on the horizon as dawn arrives
      if (dawnProgress > 0.02) {
        const sunGlow = ctx.createRadialGradient(w * 0.5, horizonY, 10, w * 0.5, horizonY, w * 0.62);
        sunGlow.addColorStop(0, `rgba(255, 240, 175, ${dawnProgress * 0.85})`);
        sunGlow.addColorStop(0.35, `rgba(255, 192, 118, ${dawnProgress * 0.45})`);
        sunGlow.addColorStop(1, 'rgba(255, 192, 118, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, w, horizonY + 4);
      }

      // 2. Twinkling night stars (bright in dark opening, softly fading in golden dawn)
      const starVis = clamp(1 - dawnProgress * 0.82, 0.14, 1);
      for (const s of this.skyStars) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        ctx.fillStyle = s.gold
          ? `rgba(255, 236, 175, ${tw * starVis})`
          : `rgba(220, 242, 255, ${tw * starVis})`;
        ctx.beginPath();
        ctx.arc(s.rx * w, s.ry * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crescent / pale moon in dark sky fading gracefully into dawn sun
      const moonAlpha = clamp(1 - dawnProgress * 1.1, 0, 1);
      if (moonAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = moonAlpha * 0.85;
        const mx = w * 0.78;
        const my = h * 0.17;
        const mGlow = ctx.createRadialGradient(mx, my, 4, mx, my, 48);
        mGlow.addColorStop(0, 'rgba(225, 245, 255, 0.45)');
        mGlow.addColorStop(1, 'rgba(150, 210, 255, 0)');
        ctx.fillStyle = mGlow;
        ctx.beginPath();
        ctx.arc(mx, my, 48, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#edf6ff';
        ctx.beginPath();
        ctx.arc(mx, my, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skyTop;
        ctx.beginPath();
        ctx.arc(mx + 5.5, my - 2.5, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Firework ambient sky flash illumination
      if (fireworkFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 224, 160, ${fireworkFlash * 0.18})`;
        ctx.fillRect(0, 0, w, horizonY);
      }

      // 3. Calm Ocean Surface (deep glassy midnight navy -> vibrant turquoise & sunlit gold)
      const seaTop = lerpColor([7, 22, 42], [28, 128, 158], dawnProgress);
      const seaMid = lerpColor([5, 17, 34], [18, 98, 136], dawnProgress);
      const seaBot = lerpColor([3, 10, 22], [10, 62, 98], dawnProgress);

      const seaGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      seaGrad.addColorStop(0, seaTop);
      seaGrad.addColorStop(0.5, seaMid);
      seaGrad.addColorStop(1, seaBot);
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Shimmering horizon reflection path (silver moon -> bright golden sunrise path!)
      const reflectX = lerp(w * 0.78, w * 0.5, easeInOutCubic(dawnProgress));
      const reflGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      reflGrad.addColorStop(0, dawnProgress > 0.3
        ? `rgba(255, 225, 145, ${0.25 + dawnProgress * 0.42})`
        : 'rgba(175, 228, 255, 0.22)');
      reflGrad.addColorStop(1, 'rgba(255, 225, 145, 0)');
      ctx.fillStyle = reflGrad;
      ctx.beginPath();
      ctx.moveTo(reflectX - w * (0.06 + dawnProgress * 0.14), horizonY);
      ctx.lineTo(reflectX + w * (0.06 + dawnProgress * 0.14), horizonY);
      ctx.lineTo(reflectX + w * (0.18 + dawnProgress * 0.24), h);
      ctx.lineTo(reflectX - w * (0.18 + dawnProgress * 0.24), h);
      ctx.closePath();
      ctx.fill();

      // Gentle calm ocean swells & bioluminescent teal / golden wave shimmers
      ctx.lineCap = 'round';
      for (let row = 0; row < 12; row++) {
        const depth = row / 11; // 0 = near horizon, 1 = foreground
        const wy = lerp(horizonY + 6, h - 10, Math.pow(depth, 1.35));
        const waveAmp = 1.6 + depth * 3.8;
        const speed = 0.7 + depth * 0.9;

        ctx.strokeStyle = dawnProgress > 0.35
          ? `rgba(255, 245, 205, ${0.14 + (1 - depth) * 0.16})`
          : `rgba(82, 222, 214, ${0.09 + depth * 0.11})`;
        ctx.lineWidth = 1.0 + depth * 1.4;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 22) {
          const dy = Math.sin(x * (0.018 - depth * 0.006) + elapsed * speed + row * 1.3) * waveAmp;
          if (x === 0) ctx.moveTo(x, wy + dy);
          else ctx.lineTo(x, wy + dy);
        }
        ctx.stroke();
      }

      // Soft colored reflections of active firework bursts on the water!
      for (const fl of this.fwFlashes) {
        const p = fl.life / fl.maxLife;
        const a = Math.sin(p * Math.PI) * 0.42;
        const ry = horizonY + (horizonY - fl.y) * 0.45;
        if (ry > horizonY && ry < h) {
          const rg = ctx.createRadialGradient(fl.x, ry, 4, fl.x, ry, fl.r * 1.2);
          rg.addColorStop(0, fl.color);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.ellipse(fl.x, ry, fl.r * 1.3, fl.r * 0.35, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    /* ------------------------------------------------------------------------
       Draw Accurate Wandering Albatross (Diomedea exulans)
       Massive narrow white wings with sleek black wingtips, snowy white body,
       pale coral-pink hooked bill, and pinkish webbed feet.
       ------------------------------------------------------------------------ */
    drawAlbatross(ctx, opts) {
      const {
        x, y, scale, facing = 1,
        mode = 'soaring', // 'soaring' | 'landing' | 'floating' | 'spreading' | 'singing'
        wingPhase = 0,
        bank = 0,
        spreadProgress = 0,
        glowIntensity = 0,
        isMate = false,
        singOpen = 0
      } = opts;

      ctx.save();
      ctx.translate(x, y);

      // Radiant celestial glow aura behind the Albatross during wing-spread / egg-laying
      if (glowIntensity > 0.02) {
        const auraR = (75 + glowIntensity * 85) * scale;
        const aura = ctx.createRadialGradient(0, -4 * scale, 6, 0, -4 * scale, auraR);
        aura.addColorStop(0, `rgba(255, 250, 220, ${0.82 * glowIntensity})`);
        aura.addColorStop(0.38, `rgba(255, 222, 130, ${0.52 * glowIntensity})`);
        aura.addColorStop(0.72, `rgba(110, 245, 232, ${0.24 * glowIntensity})`);
        aura.addColorStop(1, 'rgba(110, 245, 232, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -4 * scale, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.scale(scale * facing, scale);
      ctx.rotate(bank * facing);

      const flap = Math.sin(wingPhase);
      const bodyWhite = isMate ? '#ffffff' : '#fafbfd';
      const bodyShade = isMate ? '#d9e4f0' : '#cfdbe8';
      const wingDark = isMate ? '#1c222c' : '#252b36';

      // Soft drop shadow for prominence against dark & bright skies
      ctx.shadowColor = glowIntensity > 0.2
        ? `rgba(255, 232, 150, ${0.65 * glowIntensity})`
        : 'rgba(2, 8, 18, 0.55)';
      ctx.shadowBlur = glowIntensity > 0.2 ? 22 : 12;

      // 1. Far Massive High-Aspect-Ratio Wing
      if (mode === 'soaring' || mode === 'landing' || mode === 'singing' || mode === 'spreading') {
        ctx.save();
        let farAngle = -0.32 - flap * 0.42;
        if (mode === 'landing') farAngle = -0.78;
        if (mode === 'spreading') farAngle = lerp(-0.18, -0.52, spreadProgress);
        if (mode === 'singing') farAngle = -0.28 - flap * 0.34;

        ctx.translate(4, -5);
        ctx.rotate(farAngle);

        // Long narrow Wandering Albatross far wing (sweeping dramatically long!)
        const farGrad = ctx.createLinearGradient(0, 0, -96, -24);
        farGrad.addColorStop(0, bodyWhite);
        farGrad.addColorStop(0.62, '#eef3f9');
        farGrad.addColorStop(0.84, '#444d5c');
        farGrad.addColorStop(1, wingDark);
        ctx.fillStyle = farGrad;
        ctx.beginPath();
        ctx.moveTo(10, 2);
        ctx.quadraticCurveTo(-24, -22, -62, -26);
        ctx.quadraticCurveTo(-86, -27, -104, -18); // iconic narrow pointed albatross tip
        ctx.quadraticCurveTo(-76, -8, -42, -5);
        ctx.quadraticCurveTo(-18, -2, -6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Pinkish Webbed Feet (tucked in flight, extended forward like water-skis during landing!)
      if (mode === 'landing') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e3a8a8';
        ctx.fillStyle = '#e8b3b3';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-4, 10);
        ctx.lineTo(12, 22);
        ctx.moveTo(-8, 11);
        ctx.lineTo(6, 24);
        ctx.stroke();
        // Webbed foot paddles
        ctx.beginPath();
        ctx.moveTo(12, 22); ctx.lineTo(22, 22); ctx.lineTo(17, 27); ctx.closePath();
        ctx.moveTo(6, 24); ctx.lineTo(16, 25); ctx.lineTo(11, 29); ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (mode === 'soaring' || mode === 'singing') {
        // Neatly tucked pinkish feet near tail
        ctx.fillStyle = '#dda4a4';
        ctx.beginPath();
        ctx.ellipse(-28, 7, 7, 2.4, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Short Wedge White Tail with dark edge
      ctx.fillStyle = bodyWhite;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(-42, -3);
      ctx.lineTo(-44, 5);
      ctx.lineTo(-24, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = wingDark;
      ctx.fillRect(-43.5, -2.5, 4, 7);

      // 4. Sleek Snowy-White Albatross Torso
      const torsoGrad = ctx.createLinearGradient(0, -14, 0, 16);
      torsoGrad.addColorStop(0, glowIntensity > 0.1 ? '#fffef5' : bodyWhite);
      torsoGrad.addColorStop(0.75, bodyWhite);
      torsoGrad.addColorStop(1, bodyShade);
      ctx.fillStyle = torsoGrad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 30, 12.5, mode === 'landing' ? -0.22 : -0.05, 0, Math.PI * 2);
      ctx.fill();

      // 5. Graceful Neck, Head & Iconic Pale Coral-Pink Hooked Albatross Bill
      ctx.save();
      const headPitch = mode === 'singing' ? -0.22 : (mode === 'spreading' ? -0.18 * spreadProgress : 0);
      ctx.translate(27, -5);
      ctx.rotate(headPitch);

      // Smooth white neck/head
      ctx.fillStyle = bodyWhite;
      ctx.beginPath();
      ctx.ellipse(-4, 2, 11, 8.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(4, -2, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Large robust pale coral-pink hooked tubular bill (signature Wandering Albatross!)
      const billOpen = clamp(singOpen, 0, 1) * 0.28;
      // Upper hooked mandible
      ctx.save();
      ctx.translate(10, -2.5);
      ctx.rotate(-billOpen);
      const billGrad = ctx.createLinearGradient(0, 0, 22, 0);
      billGrad.addColorStop(0, '#f3b7b2');
      billGrad.addColorStop(0.72, '#f0aaa1');
      billGrad.addColorStop(1, '#e6cc93'); // horn/yellowish hooked tip
      ctx.fillStyle = billGrad;
      ctx.beginPath();
      ctx.moveTo(0, -3.5);
      ctx.lineTo(17, -2.6);
      ctx.quadraticCurveTo(22.5, -1.5, 22, 3.0); // distinct hooked seabird tip!
      ctx.quadraticCurveTo(18.5, 1.0, 14, 0.8);
      ctx.lineTo(0, 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Lower mandible
      ctx.save();
      ctx.translate(10, -1.0);
      ctx.rotate(billOpen * 0.85);
      ctx.fillStyle = '#e29d95';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(18, 0.2);
      ctx.quadraticCurveTo(13, 3.4, 0, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Expressive dark ocean-bird eye with bright catchlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0d131c';
      ctx.beginPath();
      ctx.arc(5.5, -3.5, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6.1, -4.1, 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore(); // end head

      // 6. Near Massive Narrow Wing (soaring / air-braking / folded on water / spread wide glowing!)
      ctx.save();
      if (mode === 'floating') {
        // Wings folded neatly along back while resting calmly on ocean water
        const foldGrad = ctx.createLinearGradient(-28, -4, 16, 6);
        foldGrad.addColorStop(0, wingDark);
        foldGrad.addColorStop(0.32, '#cfd9e5');
        foldGrad.addColorStop(1, bodyWhite);
        ctx.fillStyle = foldGrad;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 24, 8.2, -0.06, 0, Math.PI * 2);
        ctx.fill();
      } else if (mode === 'spreading') {
        // Dramatic wide-wing courtship/glow display!
        const sp = easeInOutCubic(spreadProgress);
        ctx.translate(2, -2);
        ctx.rotate(lerp(0.08, -0.44, sp));
        const len = lerp(34, 114, sp);
        const wingGrad = ctx.createLinearGradient(8, 0, -len, -26);
        wingGrad.addColorStop(0, '#ffffff');
        wingGrad.addColorStop(0.58, '#f5f8fc');
        wingGrad.addColorStop(0.80, '#414a59');
        wingGrad.addColorStop(1, wingDark);
        ctx.fillStyle = wingGrad;
        ctx.beginPath();
        ctx.moveTo(10, 2);
        ctx.quadraticCurveTo(-len * 0.28, -22 * sp - 4, -len * 0.65, -24 * sp - 4);
        ctx.quadraticCurveTo(-len * 0.88, -22 * sp - 2, -len, -10 * sp);
        ctx.quadraticCurveTo(-len * 0.72, 2, -len * 0.36, 4);
        ctx.quadraticCurveTo(-len * 0.14, 6, -4, 8);
        ctx.closePath();
        ctx.fill();
      } else {
        // Dynamic soaring / landing / singing massive narrow wing!
        const nearAngle = mode === 'landing' ? -0.62 : (flap * 0.56);
        ctx.translate(2, -1);
        ctx.rotate(nearAngle);
        const wingGrad = ctx.createLinearGradient(8, 0, -112, -26);
        wingGrad.addColorStop(0, bodyWhite);
        wingGrad.addColorStop(0.58, '#edf2f8');
        wingGrad.addColorStop(0.79, '#465061');
        wingGrad.addColorStop(1, wingDark);
        ctx.fillStyle = wingGrad;
        ctx.beginPath();
        ctx.moveTo(10, 1);
        ctx.quadraticCurveTo(-28, -26, -72, -30);
        ctx.quadraticCurveTo(-98, -30, -116, -16);
        ctx.quadraticCurveTo(-86, -6, -48, -2);
        ctx.quadraticCurveTo(-20, 2, -6, 7);
        ctx.closePath();
        ctx.fill();

        // Subtle feather lines on snowy underwing
        ctx.strokeStyle = 'rgba(130, 150, 175, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-18, -6); ctx.lineTo(-76, -18);
        ctx.moveTo(-12, -1); ctx.lineTo(-64, -9);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
       Draw Big Luminous Floating Egg on the Calm Midnight Ocean
       ------------------------------------------------------------------------ */
    drawFloatingEgg(ctx, x, y, scale, glowLevel, elapsed) {
      ctx.save();
      ctx.translate(x, y);

      const pulse = 0.85 + 0.15 * Math.sin(elapsed * (6 + glowLevel * 14));
      const auraR = (38 + glowLevel * 78) * scale * pulse;

      // Water reflection glow beneath the egg
      const waterRefl = ctx.createRadialGradient(0, 14 * scale, 4, 0, 14 * scale, auraR * 1.15);
      waterRefl.addColorStop(0, `rgba(255, 232, 145, ${0.42 + glowLevel * 0.48})`);
      waterRefl.addColorStop(0.55, `rgba(88, 240, 230, ${0.22 + glowLevel * 0.3})`);
      waterRefl.addColorStop(1, 'rgba(88, 240, 230, 0)');
      ctx.fillStyle = waterRefl;
      ctx.beginPath();
      ctx.ellipse(0, 14 * scale, auraR * 1.15, auraR * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Radiant celestial halo around egg
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, auraR);
      halo.addColorStop(0, `rgba(255, 255, 240, ${0.55 + glowLevel * 0.45})`);
      halo.addColorStop(0.45, `rgba(255, 220, 120, ${0.35 + glowLevel * 0.45})`);
      halo.addColorStop(1, 'rgba(255, 180, 75, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted large egg silhouette gently bobbing & rocking
      ctx.rotate(Math.sin(elapsed * 2.8) * 0.08 * (1 + glowLevel * 1.6));
      ctx.scale(scale, scale);

      const eggGrad = ctx.createRadialGradient(-5, -8, 3, 0, 2, 26);
      eggGrad.addColorStop(0, '#ffffff');
      eggGrad.addColorStop(0.45, glowLevel > 0.5 ? '#fff2b2' : '#fdf5de');
      eggGrad.addColorStop(0.85, glowLevel > 0.5 ? '#ffd066' : '#e6cf9d');
      eggGrad.addColorStop(1, '#c49d56');
      ctx.fillStyle = eggGrad;
      ctx.beginPath();
      ctx.moveTo(0, -25);
      ctx.bezierCurveTo(16, -24, 21, -2, 19, 12);
      ctx.bezierCurveTo(17, 23, -17, 23, -19, 12);
      ctx.bezierCurveTo(-21, -2, -16, -24, 0, -25);
      ctx.closePath();
      ctx.fill();

      // Luminous golden cracks & starlight shimmer right before exploding!
      if (glowLevel > 0.35) {
        ctx.strokeStyle = `rgba(255, 255, 245, ${(glowLevel - 0.35) * 1.4})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-4, -14); ctx.lineTo(2, -4); ctx.lineTo(-5, 5); ctx.lineTo(3, 13);
        ctx.moveTo(2, -4); ctx.lineTo(10, -1);
        ctx.stroke();
      }

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
       Draw Accurate Leaping Bottlenose Dolphin (Tursiops truncatus)
       ------------------------------------------------------------------------ */
    drawDolphin(ctx, x, y, scale, angle, facing) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale * facing, scale);

      ctx.shadowColor = 'rgba(6, 26, 46, 0.35)';
      ctx.shadowBlur = 8;

      // Sleek curved dolphin body (sunlit slate-blue back, pearl-white belly)
      const bodyGrad = ctx.createLinearGradient(0, -14, 0, 12);
      bodyGrad.addColorStop(0, '#3a688c');
      bodyGrad.addColorStop(0.48, '#5f92b5');
      bodyGrad.addColorStop(0.65, '#c6deec');
      bodyGrad.addColorStop(1, '#eef7fc');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(32, 1); // tip of bottle snout (rostrum)
      ctx.quadraticCurveTo(25, -4, 18, -7); // forehead melon
      ctx.quadraticCurveTo(2, -14, -20, -6); // arched back
      ctx.quadraticCurveTo(-32, -2, -38, 3); // tail peduncle
      ctx.quadraticCurveTo(-24, 8, -8, 9);   // sleek belly
      ctx.quadraticCurveTo(12, 9, 25, 4);
      ctx.quadraticCurveTo(30, 3, 32, 1);
      ctx.closePath();
      ctx.fill();

      // Characteristic curved dorsal fin
      ctx.fillStyle = '#386487';
      ctx.beginPath();
      ctx.moveTo(-2, -10);
      ctx.quadraticCurveTo(-8, -23, -15, -19);
      ctx.quadraticCurveTo(-11, -12, -12, -8);
      ctx.closePath();
      ctx.fill();

      // Graceful horizontal tail flukes
      ctx.fillStyle = '#3e6f94';
      ctx.beginPath();
      ctx.moveTo(-36, 2);
      ctx.quadraticCurveTo(-45, -7, -49, -5);
      ctx.quadraticCurveTo(-43, 2, -48, 10);
      ctx.quadraticCurveTo(-42, 9, -35, 4);
      ctx.closePath();
      ctx.fill();

      // Pectoral flipper
      ctx.fillStyle = '#4e7ea3';
      ctx.beginPath();
      ctx.moveTo(8, 5);
      ctx.quadraticCurveTo(2, 17, -6, 15);
      ctx.quadraticCurveTo(0, 8, 2, 4);
      ctx.closePath();
      ctx.fill();

      // Happy eye & gentle bottlenose smile
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0c1c2c';
      ctx.beginPath();
      ctx.arc(19, -1.2, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
       Draw Grand Celebratory "Happy New Year 2027" Banner Across the Screen
       ------------------------------------------------------------------------ */
    drawNewYearBanner(ctx, w, h, progress, elapsed) {
      if (progress <= 0.01) return;
      const p = easeOutCubic(progress);
      const cx = w * 0.5;
      const cy = h * 0.23;

      ctx.save();
      ctx.globalAlpha = p;

      // Celebratory gold-rimmed ribbon backdrop unfurling from center
      const bannerW = w * 0.88 * p;
      const bannerH = clamp(h * 0.25, 86, 138);
      const bx = cx - bannerW * 0.5;
      const by = cy - bannerH * 0.5;

      // Soft glowing aura behind banner
      const bgGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, bannerW * 0.56);
      bgGlow.addColorStop(0, 'rgba(255, 224, 128, 0.42)');
      bgGlow.addColorStop(1, 'rgba(255, 224, 128, 0)');
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, bannerW * 0.56, bannerH * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rich midnight-navy & deep-teal silk ribbon with champagne-gold borders
      const ribGrad = ctx.createLinearGradient(bx, by, bx + bannerW, by + bannerH);
      ribGrad.addColorStop(0, 'rgba(7, 22, 44, 0.88)');
      ribGrad.addColorStop(0.5, 'rgba(13, 44, 66, 0.92)');
      ribGrad.addColorStop(1, 'rgba(7, 22, 44, 0.88)');

      ctx.fillStyle = ribGrad;
      ctx.strokeStyle = '#f6dfaa';
      ctx.lineWidth = 2.2;

      const r = 18;
      ctx.beginPath();
      ctx.moveTo(bx + r, by);
      ctx.lineTo(bx + bannerW - r, by);
      ctx.quadraticCurveTo(bx + bannerW, by, bx + bannerW, by + r);
      ctx.lineTo(bx + bannerW, by + bannerH - r);
      ctx.quadraticCurveTo(bx + bannerW, by + bannerH, bx + bannerW - r, by + bannerH);
      ctx.lineTo(bx + r, by + bannerH);
      ctx.quadraticCurveTo(bx, by + bannerH, bx, by + bannerH - r);
      ctx.lineTo(bx, by + r);
      ctx.quadraticCurveTo(bx, by, bx + r, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner delicate gold filigree border
      ctx.strokeStyle = 'rgba(246, 223, 170, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 6, by + 6, Math.max(0, bannerW - 12), Math.max(0, bannerH - 12));

      if (p > 0.35) {
        const textAlpha = clamp((p - 0.35) / 0.65, 0, 1);
        ctx.globalAlpha = textAlpha;
        const shimmer = 0.92 + 0.08 * Math.sin(elapsed * 3.2);

        const titleSize = clamp(Math.round(w * 0.095), 26, 56);
        const yearSize = clamp(Math.round(w * 0.072), 20, 42);

        // "Happy New Year" in lush calligraphy
        ctx.font = `400 ${titleSize}px 'Great Vibes', 'Snell Roundhand', 'Brush Script MT', cursive`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const textGrad = ctx.createLinearGradient(0, cy - titleSize * 0.6, 0, cy + 8);
        textGrad.addColorStop(0, '#fffce8');
        textGrad.addColorStop(0.5, '#fae094');
        textGrad.addColorStop(1, '#d9a441');

        ctx.shadowColor = 'rgba(255, 215, 110, 0.65)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = textGrad;
        ctx.globalAlpha = textAlpha * shimmer;
        ctx.fillText('Happy New Year', cx, cy - bannerH * 0.16);

        // Bold luminous "✦ 2027 ✦" right beneath
        ctx.font = `700 ${yearSize}px 'Cormorant Garamond', 'Georgia', serif`;
        ctx.fillStyle = '#fff5cf';
        ctx.fillText('✦  2027  ✦', cx, cy + bannerH * 0.25);
      }

      ctx.restore();
    }

    /* ------------------------------------------------------------------------
       Update & Render Particles (Ripples, Splashes, Motes, Fireworks, Notes)
       ------------------------------------------------------------------------ */
    drawParticles(ctx, dt) {
      // Water ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life += dt;
        if (rp.life >= rp.maxLife) {
          this.ripples.splice(i, 1);
          continue;
        }
        const p = rp.life / rp.maxLife;
        const curR = lerp(rp.r, rp.maxR, easeOutCubic(p));
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.75;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.8 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, curR, curR * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Water droplets
      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const d = this.droplets[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          this.droplets.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 260 * dt;
        const a = 1 - d.life / d.maxLife;
        ctx.fillStyle = d.bright
          ? `rgba(240, 252, 255, ${a * 0.9})`
          : `rgba(140, 238, 236, ${a * 0.85})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Celestial glow motes
      for (let i = this.glowMotes.length - 1; i >= 0; i--) {
        const m = this.glowMotes[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          this.glowMotes.splice(i, 1);
          continue;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const a = Math.sin((m.life / m.maxLife) * Math.PI);
        ctx.fillStyle = m.teal
          ? `rgba(130, 252, 240, ${a})`
          : `rgba(255, 235, 160, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Firework flash blooms
      for (let i = this.fwFlashes.length - 1; i >= 0; i--) {
        const fl = this.fwFlashes[i];
        fl.life += dt;
        if (fl.life >= fl.maxLife) {
          this.fwFlashes.splice(i, 1);
          continue;
        }
        const p = fl.life / fl.maxLife;
        const a = Math.sin(p * Math.PI) * 0.65;
        const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.r * (0.4 + p * 0.8));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, fl.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r * (0.4 + p * 0.8), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Firework streaks & sparks
      for (let i = this.fwParticles.length - 1; i >= 0; i--) {
        const fp = this.fwParticles[i];
        fp.life += dt;
        if (fp.life >= fp.maxLife) {
          this.fwParticles.splice(i, 1);
          continue;
        }
        fp.px = fp.x;
        fp.py = fp.y;
        fp.vx *= Math.pow(fp.drag, dt * 60);
        fp.vy *= Math.pow(fp.drag, dt * 60);
        fp.vy += 88 * dt;
        fp.x += fp.vx * dt;
        fp.y += fp.vy * dt;

        const p = fp.life / fp.maxLife;
        let a = Math.max(0, 1 - Math.pow(p, 1.5));
        if (fp.twinkle && p > 0.55) {
          a *= 0.45 + 0.55 * Math.sin(fp.life * 32);
        }
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = fp.color;
        ctx.lineWidth = fp.r;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fp.px, fp.py);
        ctx.lineTo(fp.x, fp.y);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, fp.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Musical vocalization notes for dolphins & singing Albatrosses
      for (let i = this.musicNotes.length - 1; i >= 0; i--) {
        const mn = this.musicNotes[i];
        mn.life += dt;
        if (mn.life >= mn.maxLife) {
          this.musicNotes.splice(i, 1);
          continue;
        }
        mn.x += (mn.vx + Math.sin(mn.life * 5) * 9) * dt;
        mn.y += mn.vy * dt;
        const p = mn.life / mn.maxLife;
        const a = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
        ctx.save();
        ctx.globalAlpha = a * 0.95;
        ctx.font = `700 ${Math.round(mn.size)}px 'Plus Jakarta Sans', sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = mn.color;
        ctx.shadowColor = 'rgba(4, 16, 30, 0.75)';
        ctx.shadowBlur = 6;
        ctx.fillText(mn.symbol, mn.x, mn.y);
        ctx.restore();
      }
    }

    /* ------------------------------------------------------------------------
       Act 1 Soaring Path (0.0s -> 6.6s) — Graceful Dynamic Soaring Over Sea
       ------------------------------------------------------------------------ */
    getAlbatrossSoarPos(tNorm, w, h) {
      if (tNorm < 0.34) {
        const u = tNorm / 0.34;
        return cubicBezier(
          { x: -0.10 * w, y: 0.30 * h },
          { x: 0.24 * w, y: 0.14 * h },
          { x: 0.68 * w, y: 0.16 * h },
          { x: 0.86 * w, y: 0.36 * h },
          u
        );
      }
      if (tNorm < 0.70) {
        const u = (tNorm - 0.34) / 0.36;
        return cubicBezier(
          { x: 0.86 * w, y: 0.36 * h },
          { x: 0.94 * w, y: 0.54 * h },
          { x: 0.32 * w, y: 0.50 * h },
          { x: 0.16 * w, y: 0.30 * h },
          u
        );
      }
      const u = (tNorm - 0.70) / 0.30;
      return cubicBezier(
        { x: 0.16 * w, y: 0.30 * h },
        { x: 0.10 * w, y: 0.18 * h },
        { x: 0.44 * w, y: 0.26 * h },
        { x: 0.42 * w, y: 0.48 * h },
        u
      );
    }

    /* ------------------------------------------------------------------------
       Main 60fps Animation Loop
       ------------------------------------------------------------------------ */
    loop(timestamp) {
      if (!this.running) return;
      if (!this.startTime) {
        this.startTime = timestamp;
        this.lastTime = timestamp;
      }
      if (this.width < 10 || this.height < 10) this.resize();

      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
      this.lastTime = timestamp;
      const elapsed = (timestamp - this.startTime) / 1000;

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const birdScale = clamp(w / 540, 0.62, 1.15);
      const waterY = h * 0.71;

      // Exact requested choreography milestones (seconds)
      const T_LAND_START = 6.5;   // Descends to land right around 7.0s
      const T_TOUCHDOWN = 7.15;   // Touches down on calm water (~7s flight!)
      const T_SPREAD_START = 10.15; // ~3s floating -> spreads wings & glows!
      const T_LAY_EGG = 13.15;    // ~3s glowing -> lays big floating egg & flies away!
      const T_FLY_AWAY_END = 15.6;
      const T_FW_START = 16.15;   // ~3s after egg laid -> explodes in blaze of fireworks!
      const T_FW_END = 21.15;     // 5 full seconds of dazzling fireworks!
      const T_DAWN_DONE = 23.8;   // Environment brightens smoothly into radiant dawn!
      const T_DOLPHINS = 21.4;    // Pod of vocal dolphins arrives & leaps!
      const T_RETURN = 22.1;      // Albatross returns soaring & singing with its mate!
      const T_BANNER = 23.0;      // Grand "Happy New Year 2027" banner unfurls!

      // Compute dawn brightness transition & firework sky flash
      const dawnProgress = clamp((elapsed - T_FW_END) / (T_DAWN_DONE - T_FW_END), 0, 1);
      const fwFlash = this.fwFlashes.reduce((acc, fl) => Math.max(acc, Math.sin((fl.life / fl.maxLife) * Math.PI)), 0);

      // 1. Draw dynamic sky & ocean
      this.drawSkyAndOcean(ctx, w, h, elapsed, dawnProgress, fwFlash);

      // 2. Act 1 -> Act 4: Hero Albatross & Big Floating Egg
      const eggX = w * 0.52;
      const eggBobY = waterY + Math.sin(elapsed * 2.5) * 3.5;

      if (elapsed < T_LAND_START) {
        // Act 1: Prominent Albatross dynamic-soaring across the dark ocean sky (~7s)
        const p = this.getAlbatrossSoarPos(elapsed / T_LAND_START, w, h);
        const facing = p.dx >= 0 ? 1 : -1;
        const bank = clamp(Math.atan2(p.dy, Math.abs(p.dx)) * 0.32, -0.28, 0.28);
        // Albatrosses mostly glide majestically with stately slow wingbeats!
        const wingBeat = Math.sin(elapsed * 3.2) * 0.85 + Math.sin(elapsed * 6.4) * 0.15;
        this.drawAlbatross(ctx, {
          x: p.x, y: p.y,
          scale: birdScale * 1.05,
          facing, bank,
          mode: 'soaring',
          wingPhase: wingBeat * 1.4
        });
      } else if (elapsed < T_TOUCHDOWN) {
        // Water-skiing landing into calm ocean
        const u = easeOutCubic((elapsed - T_LAND_START) / (T_TOUCHDOWN - T_LAND_START));
        const ax = lerp(w * 0.42, w * 0.50, u);
        const ay = lerp(h * 0.48, waterY - 8 * birdScale, u);
        this.drawAlbatross(ctx, {
          x: ax, y: ay,
          scale: birdScale * 1.05,
          facing: 1,
          bank: -0.12 * (1 - u),
          mode: 'landing',
          wingPhase: 0
        });
        if (u > 0.72 && !this.flags.landSplash) {
          this.flags.landSplash = true;
          this.spawnRipple(w * 0.50, waterY + 6 * birdScale, 92 * birdScale);
          this.spawnSplash(w * 0.50, waterY + 4 * birdScale, 16, false);
          if (window.NewYearAudio) window.NewYearAudio.playWaterSplash(0.42);
        }
      } else if (elapsed < T_SPREAD_START) {
        // Act 2: Floating calmly on the dark moonlit ocean (~3 seconds)
        const bob = Math.sin(elapsed * 2.6) * 2.8;
        if (Math.random() < dt * 1.4) {
          this.spawnRipple(w * 0.50, waterY + 8 * birdScale, 68 * birdScale, 'rgba(130, 235, 232, 0.45)');
        }
        this.drawAlbatross(ctx, {
          x: w * 0.50,
          y: waterY - 6 * birdScale + bob,
          scale: birdScale * 1.05,
          facing: 1,
          mode: 'floating'
        });
      } else if (elapsed < T_LAY_EGG) {
        // Act 3: Spreads massive snowy-white wings wide & glows brightly (~3 seconds!)
        const u = clamp((elapsed - T_SPREAD_START) / (T_LAY_EGG - T_SPREAD_START), 0, 1);
        const spreadP = easeOutCubic(clamp(u / 0.55, 0, 1));
        const glow = easeInOutCubic(u);
        const bob = Math.sin(elapsed * 2.8) * 2.0;

        if (Math.random() < dt * (10 + glow * 26)) {
          this.spawnGlowMote(w * 0.50, waterY - 10 * birdScale, 110 * birdScale, glow > 0.5);
        }
        if (Math.random() < dt * 2.4) {
          this.spawnRipple(w * 0.50, waterY + 8 * birdScale, (80 + glow * 45) * birdScale, 'rgba(255, 230, 145, 0.65)');
        }

        this.drawAlbatross(ctx, {
          x: w * 0.50,
          y: waterY - 10 * birdScale - spreadP * 4 + bob,
          scale: birdScale * 1.05,
          facing: 1,
          mode: 'spreading',
          spreadProgress: spreadP,
          glowIntensity: glow
        });
      } else if (elapsed < T_FW_START) {
        // Act 4: Lays the big luminous floating egg & flies away into the night sky!
        if (!this.flags.eggLaid) {
          this.flags.eggLaid = true;
          this.spawnRipple(eggX, waterY + 8 * birdScale, 105 * birdScale, 'rgba(255, 234, 155, 0.85)');
          for (let k = 0; k < 20; k++) {
            this.spawnGlowMote(eggX, waterY, 70 * birdScale, true);
          }
          if (window.NewYearAudio) window.NewYearAudio.playWaterSplash(0.28);
        }

        // Egg glows steadily, then builds intense pre-explosion energy right before T_FW_START
        const eggAge = elapsed - T_LAY_EGG;
        const chargeLevel = clamp(0.28 + Math.pow(eggAge / (T_FW_START - T_LAY_EGG), 1.6) * 0.72, 0, 1);
        this.drawFloatingEgg(ctx, eggX, eggBobY - 8 * birdScale, birdScale * 1.02, chargeLevel, elapsed);

        if (Math.random() < dt * (8 + chargeLevel * 28)) {
          this.spawnGlowMote(eggX, eggBobY - 12 * birdScale, 46 * birdScale, chargeLevel > 0.6);
        }
        if (Math.random() < dt * 2.2) {
          this.spawnRipple(eggX, waterY + 8 * birdScale, 76 * birdScale, 'rgba(255, 224, 130, 0.6)');
        }

        // Albatross takes off from water and flies away gracefully
        if (elapsed < T_FLY_AWAY_END) {
          const u = easeInOutCubic((elapsed - T_LAY_EGG) / (T_FLY_AWAY_END - T_LAY_EGG));
          const p = cubicBezier(
            { x: w * 0.50, y: waterY - 12 * birdScale },
            { x: w * 0.34, y: h * 0.44 },
            { x: w * 0.14, y: h * 0.24 },
            { x: -0.14 * w, y: h * 0.10 },
            u
          );
          this.drawAlbatross(ctx, {
            x: p.x, y: p.y,
            scale: birdScale * lerp(1.05, 0.85, u),
            facing: -1,
            bank: -0.16,
            mode: 'soaring',
            wingPhase: elapsed * 9.5,
            glowIntensity: Math.max(0, 1 - u * 1.5)
          });
        }
      }

      // 3. Act 5: Egg Explodes in a 5-Second Blaze of Vibrant Fireworks! (16.15s -> 21.15s)
      if (elapsed >= T_FW_START && elapsed <= T_FW_END) {
        if (!this.flags.eggExploded) {
          this.flags.eggExploded = true;
          // Massive initial explosion right from the floating egg!
          this.spawnFireworkBurst(eggX, eggBobY - 14 * birdScale, true);
          this.spawnFireworkBurst(w * 0.36, h * 0.30, true);
          this.spawnFireworkBurst(w * 0.66, h * 0.28, true);
          this.spawnRipple(eggX, waterY + 6 * birdScale, 150 * birdScale, 'rgba(255, 240, 175, 0.95)');
          this.spawnSplash(eggX, waterY, 24, true);
          this.nextFireworkAt = elapsed + 0.32;
        }

        if (elapsed >= this.nextFireworkAt) {
          const fx = w * (0.14 + Math.random() * 0.72);
          const fy = h * (0.12 + Math.random() * 0.36);
          this.spawnFireworkBurst(fx, fy, Math.random() > 0.45);
          this.nextFireworkAt = elapsed + 0.24 + Math.random() * 0.24;
        }
      }

      // 4. Act 6: Pod of 7 Vocal Dolphins Arrives & Jumps Joyfully in the Bright Ocean!
      if (elapsed >= T_DOLPHINS) {
        // Trigger authentic Bottlenose Dolphin whistles & clicks periodically
        if (elapsed >= this.nextDolphinCallAt) {
          if (window.NewYearAudio) window.NewYearAudio.playDolphinChatter();
          this.nextDolphinCallAt = elapsed + 4.4 + Math.random() * 2.0;
        }

        for (const d of this.dolphins) {
          const dtLocal = elapsed - (T_DOLPHINS + d.startDelay);
          if (dtLocal < 0) continue;

          // Cyclic graceful parabolic leap above the ocean surface
          const cycle = (dtLocal % d.period) / d.period; // 0..0.52 in air, 0.52..1 underwater swimming
          const surfaceY = h * d.depth;

          if (cycle < 0.52) {
            const leapU = cycle / 0.52; // 0 -> 1 across parabolic jump
            const dx = lerp(w * d.xStart, w * d.xEnd, leapU);
            const jumpArc = Math.sin(leapU * Math.PI);
            const dy = surfaceY - jumpArc * (h * d.peakH);

            // Compute natural diving/leaping tangent angle
            const vx = (w * d.xEnd - w * d.xStart) / 0.52;
            const vy = -Math.cos(leapU * Math.PI) * Math.PI * (h * d.peakH) / 0.52;
            const pitch = Math.atan2(vy, Math.abs(vx)) * d.dir;

            // Exit splash
            const key = `${d.id}_${Math.floor(dtLocal / d.period)}`;
            if (!this.dolphinSplashStates[`out_${key}`]) {
              this.dolphinSplashStates[`out_${key}`] = true;
              this.spawnSplash(dx, surfaceY, 10, true);
              this.spawnRipple(dx, surfaceY + 4, 48 * birdScale, 'rgba(240, 252, 255, 0.8)');
              if (d.id % 2 === 0 && window.NewYearAudio) window.NewYearAudio.playWaterSplash(0.18);
            }
            // Vocal note at peak of leap!
            if (leapU > 0.42 && !this.dolphinSplashStates[`note_${key}`]) {
              this.dolphinSplashStates[`note_${key}`] = true;
              this.spawnMusicNote(dx, dy - 16 * birdScale, '#d4fffb');
            }

            this.drawDolphin(ctx, dx, dy, birdScale * 0.72 * d.scale, pitch, d.dir);
          } else {
            const key = `${d.id}_${Math.floor(dtLocal / d.period)}`;
            if (!this.dolphinSplashStates[`in_${key}`]) {
              this.dolphinSplashStates[`in_${key}`] = true;
              this.spawnSplash(w * d.xEnd, surfaceY, 12, true);
              this.spawnRipple(w * d.xEnd, surfaceY + 4, 56 * birdScale, 'rgba(255, 250, 235, 0.85)');
            }
          }
        }
      }

      // 5. Act 6: Albatross Returns Soaring & Singing Together With Its Mate!
      if (elapsed >= T_RETURN) {
        const retTime = elapsed - T_RETURN;
        const enterU = easeOutCubic(clamp(retTime / 2.6, 0, 1));

        // Trigger authentic Wandering Albatross courtship singing duet!
        if (elapsed >= this.nextAlbatrossSongAt) {
          if (window.NewYearAudio) window.NewYearAudio.playAlbatrossSongDuet();
          this.nextAlbatrossSongAt = elapsed + 5.6;
        }

        // Smooth paired celebratory soaring figure-8 across the bright mid-sky (below the 2027 banner!)
        const loopT = Math.max(0, retTime - 1.2) * 0.42;
        const leadX = lerp(-0.12 * w, w * 0.46 + Math.sin(loopT) * w * 0.25, enterU);
        const leadY = lerp(h * 0.44, h * 0.48 + Math.sin(loopT * 2) * h * 0.055, enterU);
        const leadDx = Math.cos(loopT) * 0.25 * w;
        const leadFacing = enterU < 0.75 ? 1 : (leadDx >= 0 ? 1 : -1);

        // Mate glides gracefully close beside and slightly behind/above
        const mateX = leadX - leadFacing * 56 * birdScale;
        const mateY = leadY - 22 * birdScale + Math.cos(loopT * 2) * 5;

        const isSingingWindow = ((elapsed - 22.8) % 5.6) >= 0 && ((elapsed - 22.8) % 5.6) < 2.8;
        const singPulse = isSingingWindow ? Math.max(0, Math.sin(elapsed * 8)) : 0;

        if (isSingingWindow && Math.random() < dt * 2.6) {
          this.spawnMusicNote(leadX + leadFacing * 28 * birdScale, leadY - 12 * birdScale, '#fff3be');
          this.spawnMusicNote(mateX + leadFacing * 24 * birdScale, mateY - 12 * birdScale, '#ffe0ec');
        }

        // Draw Mate slightly behind, then Hero Albatross
        this.drawAlbatross(ctx, {
          x: mateX, y: mateY,
          scale: birdScale * 0.94,
          facing: leadFacing,
          bank: Math.sin(loopT) * 0.1,
          mode: isSingingWindow ? 'singing' : 'soaring',
          wingPhase: elapsed * 3.4 + 0.8,
          isMate: true,
          singOpen: singPulse * 0.9
        });

        this.drawAlbatross(ctx, {
          x: leadX, y: leadY,
          scale: birdScale * 0.98,
          facing: leadFacing,
          bank: Math.sin(loopT) * 0.12,
          mode: isSingingWindow ? 'singing' : 'soaring',
          wingPhase: elapsed * 3.4,
          isMate: false,
          singOpen: singPulse
        });
      }

      // 6. Render particles (fireworks, water splashes, ripples, glow motes, musical notes)
      this.drawParticles(ctx, dt);

      // 7. Grand "Happy New Year 2027" Celebratory Banner Across the Screen!
      if (elapsed >= T_BANNER) {
        const bannerP = clamp((elapsed - T_BANNER) / 1.1, 0, 1);
        this.drawNewYearBanner(ctx, w, h, bannerP, elapsed);
      }

      this.rafId = window.requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  window.NewYearOceanScene = NewYearOceanScene;
})();
