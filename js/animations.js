/**
 * New Year's Midnight Starlight & Champagne Sparkles Atmosphere
 * Ambient Retina Canvas behind menus and surrounding the opened card.
 */
(function () {
  class NewYearAtmosphere {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.intensity = 'gentle';
      this.rafId = null;
      this.lastTime = 0;

      this.stars = [];
      this.sparkles = [];
      this.shootingStars = [];
      this.nextShootingStar = 3.0;

      window.addEventListener('resize', () => this.resize(), { passive: true });
      this.resize();
      this.initParticles();
    }

    setIntensity(mode) {
      if (this.intensity === mode) return;
      this.intensity = mode;
      this.initParticles();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initParticles() {
      const scale = Math.min(Math.max((this.width * this.height) / (1024 * 768), 0.65), 1.45);
      const isFestive = this.intensity === 'festive';
      this.stars = Array.from({ length: Math.round((isFestive ? 85 : 55) * scale) }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.85,
        radius: 0.7 + Math.random() * 1.9,
        vx: 1.5 + Math.random() * 3.5,
        twinkleSpeed: 1.3 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.45 ? 'gold' : (Math.random() > 0.5 ? 'teal' : 'silver')
      }));

      this.sparkles = Array.from({ length: Math.round((isFestive ? 34 : 16) * scale) }, () => this.makeSparkle(true));
      this.shootingStars = [];
    }

    makeSparkle(randomY = false) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height + 15 + Math.random() * 30,
        radius: 1.2 + Math.random() * 2.6,
        speedY: 9 + Math.random() * 20,
        swayAmp: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.6 + Math.random() * 2.4,
        opacity: 0.25 + Math.random() * 0.45,
        teal: Math.random() > 0.68
      };
    }

    spawnShootingStar() {
      const startX = Math.random() * this.width * 0.75 + this.width * 0.1;
      const startY = Math.random() * this.height * 0.28 + 20;
      const angle = Math.PI * (0.14 + Math.random() * 0.12);
      const speed = 380 + Math.random() * 240;
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 70 + Math.random() * 80,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.4
      });
    }

    drawStar4(ctx, x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r * 2.0 : r * 0.3;
        const ang = (i * Math.PI) / 4;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    step(timestamp) {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
      this.lastTime = timestamp;
      const t = timestamp / 1000;
      const ctx = this.ctx;

      ctx.clearRect(0, 0, this.width, this.height);

      // Stars
      for (const s of this.stars) {
        s.x += s.vx * dt;
        if (s.x > this.width + 10) s.x = -10;
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase));
        const col = s.tint === 'gold' ? '#ffe9a8' : (s.tint === 'teal' ? '#9bf5ea' : '#eef6ff');
        if (s.radius > 1.7) {
          this.drawStar4(ctx, s.x, s.y, s.radius, col, tw * 0.88);
        } else {
          ctx.save();
          ctx.globalAlpha = tw * 0.8;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Shooting stars
      this.nextShootingStar -= dt;
      if (this.nextShootingStar <= 0) {
        this.spawnShootingStar();
        this.nextShootingStar = this.intensity === 'festive' ? 3.2 + Math.random() * 3.5 : 5.5 + Math.random() * 5.0;
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        st.life += dt;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        const p = st.life / st.maxLife;
        if (p >= 1) {
          this.shootingStars.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(p * Math.PI);
        const spd = Math.hypot(st.vx, st.vy);
        const tx = st.x - (st.vx / spd) * st.length;
        const ty = st.y - (st.vy / spd) * st.length;
        const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 245, 205, ${alpha * 0.95})`);
        grad.addColorStop(0.4, `rgba(140, 240, 230, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(140, 240, 230, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        this.drawStar4(ctx, st.x, st.y, 2.5, '#fff9de', alpha);
      }

      // Rising champagne & bioluminescent sparkles
      for (const sp of this.sparkles) {
        sp.y -= sp.speedY * dt;
        const sx = sp.x + Math.sin(t * 0.85 + sp.phase) * sp.swayAmp;
        if (sp.y < -15) Object.assign(sp, this.makeSparkle(false));
        const glow = sp.opacity * (0.4 + 0.6 * Math.sin(t * sp.twinkleSpeed + sp.phase));
        const g = ctx.createRadialGradient(sx, sp.y, 0, sx, sp.y, sp.radius * 3.2);
        if (sp.teal) {
          g.addColorStop(0, `rgba(140, 248, 235, ${glow})`);
          g.addColorStop(1, 'rgba(60, 210, 200, 0)');
        } else {
          g.addColorStop(0, `rgba(255, 228, 148, ${glow})`);
          g.addColorStop(1, 'rgba(244, 190, 95, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sp.y, sp.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      this.rafId = window.requestAnimationFrame((ts) => this.step(ts));
    }

    start() {
      if (this.rafId) return;
      this.lastTime = 0;
      this.rafId = window.requestAnimationFrame((ts) => this.step(ts));
    }

    stop() {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  window.NewYearAtmosphere = NewYearAtmosphere;
})();
