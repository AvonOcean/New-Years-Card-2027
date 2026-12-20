/**
 * New Year's Card Studio — 80s Analog Synth & Wildlife Audio Engine
 *
 * Features:
 *  - Built-in iPadOS Silent-Mode Playback Unlock (works even when Silent Mode bell is on!)
 *  - Rich offline 80s retro analog arpeggiator synth theme (Prophet/Juno inspired,
 *    with breathing low-pass filter, deep analog bass pulse, and lush pads)
 *  - Optional drop-in MP3 support: if you ever upload ./assets/audio/theme.mp3,
 *    it automatically plays that track instead of the built-in synth!
 *  - Dedicated crisp SFX & Wildlife bus (louder than background music):
 *      * Ocean water landing splash
 *      * Celestial glowing egg rise
 *      * Realistic booming & crackling fireworks bursts
 *      * Authentic Bottlenose Dolphin signature FM whistles (3.5–9.5 kHz) & click trains
 *      * Authentic Wandering Albatross courtship singing (resonant sky-trumpets & bill-claps)
 */
(function () {
  // Classic 80s nostalgic dark-to-bright synth arpeggio sequence (Cmaj7 -> Am9 -> Fmaj7 -> G6)
  const CHORD_PATTERNS = [
    // Bar 1-2: Cmaj7 (C3, E3, G3, B3, C4, B3, G3, E3)
    { bass: 65.41, pad: [130.81, 196.00, 246.94], arp: [130.81, 164.81, 196.00, 246.94, 261.63, 246.94, 196.00, 164.81] },
    { bass: 65.41, pad: [130.81, 196.00, 246.94], arp: [130.81, 164.81, 196.00, 246.94, 261.63, 246.94, 196.00, 164.81] },
    // Bar 3: Am9 (A2, C3, E3, G3, B3, G3, E3, C3)
    { bass: 55.00, pad: [110.00, 164.81, 246.94], arp: [110.00, 130.81, 164.81, 196.00, 246.94, 196.00, 164.81, 130.81] },
    // Bar 4: Fmaj7 -> G6 lift
    { bass: 43.65, pad: [174.61, 220.00, 261.63], arp: [130.81, 174.61, 220.00, 261.63, 293.66, 261.63, 220.00, 174.61] }
  ];

  class NewYearAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.silentAudioEl = null;
      this.customMp3El = null;
      this.customMp3Checked = false;
      this.customMp3Available = false;
      this.audioSessionUnlocked = false;

      this.isPlaying = false;
      this.step = 0;
      this.timerId = null;
      this.activeSfxNodes = [];
      this.listeners = new Set();
      this.stepMs = 178; // ~84 BPM 16th-note pulse
    }

    /**
     * Switches iPadOS / iOS Safari to the "playback" audio session so sound plays
     * audibly even when the iPad's Silent/Bell switch is turned on.
     */
    unlockPlaybackSession() {
      if (navigator.audioSession) {
        try {
          if (navigator.audioSession.type !== 'playback') {
            navigator.audioSession.type = 'playback';
          }
        } catch (_err) {
          // Ignore if unsupported
        }
      }

      if (this.audioSessionUnlocked) return;
      try {
        if (!this.silentAudioEl) {
          const sampleRate = 8000;
          const numSamples = 800;
          const buf = new ArrayBuffer(44 + numSamples);
          const view = new DataView(buf);
          const writeStr = (off, str) => {
            for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
          };
          writeStr(0, 'RIFF');
          view.setUint32(4, 36 + numSamples, true);
          writeStr(8, 'WAVE');
          writeStr(12, 'fmt ');
          view.setUint32(16, 16, true);
          view.setUint16(20, 1, true);
          view.setUint16(22, 1, true);
          view.setUint32(24, sampleRate, true);
          view.setUint32(28, sampleRate, true);
          view.setUint16(32, 1, true);
          view.setUint16(34, 8, true);
          writeStr(36, 'data');
          view.setUint32(40, numSamples, true);
          new Uint8Array(buf, 44).fill(128);

          const blob = new Blob([buf], { type: 'audio/wav' });
          const audio = document.createElement('audio');
          audio.setAttribute('playsinline', '');
          audio.playsInline = true;
          audio.preload = 'auto';
          audio.loop = !navigator.audioSession;
          audio.src = URL.createObjectURL(blob);
          this.silentAudioEl = audio;

          document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.silentAudioEl && !this.silentAudioEl.paused) {
              this.silentAudioEl.pause();
              this.audioSessionUnlocked = false;
            }
          });
        }

        const p = this.silentAudioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => { this.audioSessionUnlocked = true; }).catch(() => {});
        } else {
          this.audioSessionUnlocked = true;
        }
      } catch (_err) {
        // Ignore fallback error
      }
    }

    ensureContext() {
      this.unlockPlaybackSession();
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        // Background 80s synth bus
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.27;
        this.musicGain.connect(this.ctx.destination);

        // Louder wildlife & fireworks SFX bus (~2x background level)
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.56;
        this.sfxGain.connect(this.ctx.destination);

        // Precompute reusable white noise buffer for ocean splash, fireworks & clicks
        const len = Math.floor(this.ctx.sampleRate * 1.5);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    /* ------------------------------------------------------------------------
       Optional Drop-In Custom MP3 Check (./assets/audio/theme.mp3)
       ------------------------------------------------------------------------ */
    checkCustomMp3() {
      if (this.customMp3Checked) return Promise.resolve(this.customMp3Available);
      this.customMp3Checked = true;
      if (window.location.protocol === 'file:') return Promise.resolve(false);

      return fetch('./assets/audio/theme.mp3', { method: 'HEAD' })
        .then((res) => {
          this.customMp3Available = res.ok;
          return res.ok;
        })
        .catch(() => {
          this.customMp3Available = false;
          return false;
        });
    }

    /* ------------------------------------------------------------------------
       80s Retro Analog Arpeggiator Synth (Stranger Things Inspired)
       ------------------------------------------------------------------------ */
    playArpStep() {
      if (!this.isPlaying || !this.ctx) return;

      const barIdx = Math.floor(this.step / 16) % CHORD_PATTERNS.length;
      const stepInBar = this.step % 16;
      const chord = CHORD_PATTERNS[barIdx];
      const freq = chord.arp[stepInBar % chord.arp.length];
      const now = this.ctx.currentTime + 0.025;

      // Slowly breathing analog filter sweep (classic Prophet/Juno feel)
      const sweepPhase = (this.step % 64) / 64;
      const filterCutoff = 440 + Math.sin(sweepPhase * Math.PI) * 1750;

      // Dual slightly detuned sawtooth oscillators for warm analog chorus
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.0045, now); // subtle analog detune

      filter.type = 'lowpass';
      filter.Q.value = 3.2;
      filter.frequency.setValueAtTime(Math.min(filterCutoff * 1.55, 4200), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(260, filterCutoff * 0.65), now + 0.16);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.26, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.26);
      osc2.stop(now + 0.26);

      // Deep analog sub-bass pulse on beats 0 and 8
      if (stepInBar === 0 || stepInBar === 8) {
        const sub = this.ctx.createOscillator();
        const subFilter = this.ctx.createBiquadFilter();
        const subEnv = this.ctx.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(chord.bass, now);
        subFilter.type = 'lowpass';
        subFilter.frequency.setValueAtTime(220, now);
        subEnv.gain.setValueAtTime(0.0001, now);
        subEnv.gain.linearRampToValueAtTime(stepInBar === 0 ? 0.36 : 0.24, now + 0.04);
        subEnv.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

        sub.connect(subFilter);
        subFilter.connect(subEnv);
        subEnv.connect(this.musicGain);
        sub.start(now);
        sub.stop(now + 1.4);
      }

      // Warm atmospheric retro synth pad on beat 0 of each bar
      if (stepInBar === 0) {
        chord.pad.forEach((pf) => {
          const padOsc = this.ctx.createOscillator();
          const padFilter = this.ctx.createBiquadFilter();
          const padEnv = this.ctx.createGain();
          padOsc.type = 'triangle';
          padOsc.frequency.setValueAtTime(pf, now);
          padFilter.type = 'lowpass';
          padFilter.frequency.setValueAtTime(950, now);
          padEnv.gain.setValueAtTime(0.0001, now);
          padEnv.gain.linearRampToValueAtTime(0.11, now + 0.6);
          padEnv.gain.exponentialRampToValueAtTime(0.001, now + 2.85);

          padOsc.connect(padFilter);
          padFilter.connect(padEnv);
          padEnv.connect(this.musicGain);
          padOsc.start(now);
          padOsc.stop(now + 2.95);
        });
      }

      this.step += 1;
      this.timerId = window.setTimeout(() => this.playArpStep(), this.stepMs);
    }

    start() {
      if (this.isPlaying) return;
      if (!this.ensureContext()) return;
      this.isPlaying = true;
      this.step = 0;
      this.notify();

      this.checkCustomMp3().then((hasMp3) => {
        if (!this.isPlaying) return;
        if (hasMp3) {
          if (!this.customMp3El) {
            this.customMp3El = new Audio('./assets/audio/theme.mp3');
            this.customMp3El.loop = true;
            this.customMp3El.volume = 0.42;
          }
          this.customMp3El.currentTime = 0;
          this.customMp3El.play().catch(() => {
            if (this.isPlaying) this.playArpStep();
          });
        } else {
          this.playArpStep();
        }
      });
    }

    stop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.timerId) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.customMp3El && !this.customMp3El.paused) {
        this.customMp3El.pause();
      }
      this.notify();
    }

    toggle() {
      if (this.isPlaying) this.stop();
      else this.start();
      return this.isPlaying;
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify() {
      this.listeners.forEach((fn) => fn(this.isPlaying));
    }

    /* ------------------------------------------------------------------------
       Cinematic Sound Effects & Authentic Wildlife Acoustics
       ------------------------------------------------------------------------ */
    trackNode(node) {
      this.activeSfxNodes.push(node);
      if (this.activeSfxNodes.length > 90) {
        this.activeSfxNodes.splice(0, 30);
      }
    }

    stopAllSfx() {
      for (const n of this.activeSfxNodes) {
        try { n.stop(); } catch (_err) {}
      }
      this.activeSfxNodes = [];
    }

    playEnvelopeSparkle() {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime + 0.02;
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.075);
        env.gain.setValueAtTime(0.0001, now + idx * 0.075);
        env.gain.linearRampToValueAtTime(0.24, now + idx * 0.075 + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.075 + 0.8);
        osc.connect(env);
        env.connect(this.sfxGain);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 0.85);
        this.trackNode(osc);
      });
    }

    playWaterSplash(volume = 0.34) {
      if (!this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + 0.01;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.55);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.62);

      src.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.65);
      this.trackNode(src);
    }

    playFireworkBurst(intensity = 0.55) {
      if (!this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + 0.01;

      // 1. Deep celebratory shell boom
      const boomOsc = this.ctx.createOscillator();
      const boomEnv = this.ctx.createGain();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(145 + Math.random() * 45, now);
      boomOsc.frequency.exponentialRampToValueAtTime(34, now + 0.38);
      boomEnv.gain.setValueAtTime(0.0001, now);
      boomEnv.gain.linearRampToValueAtTime(intensity * 0.78, now + 0.015);
      boomEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      boomOsc.connect(boomEnv);
      boomEnv.connect(this.sfxGain);
      boomOsc.start(now);
      boomOsc.stop(now + 0.48);
      this.trackNode(boomOsc);

      // 2. Sparkling high-frequency firework crackle cascade
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400 + Math.random() * 1400, now);
      hp.Q.value = 0.9;
      const nEnv = this.ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, now);
      nEnv.gain.linearRampToValueAtTime(intensity * 0.48, now + 0.02);
      nEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
      noise.connect(hp);
      hp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.75);
      this.trackNode(noise);
    }

    /**
     * Authentic Bottlenose Dolphin (Tursiops truncatus) Vocalizations:
     * Narrowband FM signature whistles (3.5 kHz – 9.2 kHz curving contours)
     * paired with rapid broadband echolocation click trains.
     */
    playDolphinChatter() {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime + 0.02;

      const scheduleSignatureWhistle = (offset, dur, points, peak = 0.34) => {
        const start = now + offset;
        const end = start + dur;
        const osc = this.ctx.createOscillator();
        const harm = this.ctx.createOscillator();
        const harmGain = this.ctx.createGain();
        const env = this.ctx.createGain();

        osc.type = 'sine';
        harm.type = 'sine';
        harmGain.gain.value = 0.14;

        osc.frequency.setValueAtTime(points[0][1], start);
        harm.frequency.setValueAtTime(points[0][1] * 1.98, start);
        for (let i = 1; i < points.length; i++) {
          const tP = start + dur * points[i][0];
          osc.frequency.exponentialRampToValueAtTime(points[i][1], tP);
          harm.frequency.exponentialRampToValueAtTime(points[i][1] * 1.98, tP);
        }

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(peak, start + 0.03);
        env.gain.setValueAtTime(peak * 0.85, end - 0.05);
        env.gain.exponentialRampToValueAtTime(0.0001, end);

        osc.connect(env);
        harm.connect(harmGain);
        harmGain.connect(env);
        env.connect(this.sfxGain);

        osc.start(start);
        harm.start(start);
        osc.stop(end + 0.02);
        harm.stop(end + 0.02);
        this.trackNode(osc);
        this.trackNode(harm);
      };

      // Rapid broadband echolocation click burst
      const scheduleClickTrain = (offset, count, intervalSec) => {
        if (!this.noiseBuffer) return;
        for (let i = 0; i < count; i++) {
          const t = now + offset + i * intervalSec;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(4200 + (i % 4) * 650, t);
          bp.Q.value = 2.6;
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.32, t + 0.003);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

          src.connect(bp);
          bp.connect(env);
          env.connect(this.sfxGain);
          src.start(t);
          src.stop(t + 0.022);
          this.trackNode(src);
        }
      };

      // Joyful Dolphin 1 looping FM signature whistle
      scheduleSignatureWhistle(0.0, 0.62, [
        [0.0, 4100], [0.28, 7600], [0.55, 5200], [0.82, 8600], [1.0, 6200]
      ], 0.34);

      // Playful click burst
      scheduleClickTrain(0.45, 9, 0.038);

      // Dolphin 2 answering swooping whistle
      scheduleSignatureWhistle(0.85, 0.56, [
        [0.0, 5400], [0.35, 3800], [0.72, 8900], [1.0, 7100]
      ], 0.32);

      // Dolphin 3 playful rising trill whistle + clicks
      scheduleSignatureWhistle(1.55, 0.48, [
        [0.0, 4600], [0.4, 6800], [0.75, 5100], [1.0, 9100]
      ], 0.30);
      scheduleClickTrain(1.85, 7, 0.032);
    }

    /**
     * Authentic Wandering Albatross (Diomedea exulans) Singing / Courtship Duet:
     * Resonant sky-pointing trumpet/mooing vocalizations with nasal formant warmth
     * combined with percussive rhythmic bill-clapping duets.
     */
    playAlbatrossSongDuet() {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime + 0.02;

      // Rhythmic hollow wooden bill-clapping (signature Wandering Albatross display)
      const scheduleBillClaps = (offset, count, stepSec) => {
        for (let i = 0; i < count; i++) {
          const t = now + offset + i * stepSec;
          const osc = this.ctx.createOscillator();
          const bp = this.ctx.createBiquadFilter();
          const env = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1450 + (i % 2) * 180, t);
          osc.frequency.exponentialRampToValueAtTime(420, t + 0.025);
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1250, t);
          bp.Q.value = 3.0;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.36, t + 0.004);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
          osc.connect(bp);
          bp.connect(env);
          env.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.04);
          this.trackNode(osc);
        }
      };

      // Resonant soaring sky-moo / melodic seabird trumpet call
      const scheduleTrumpetCall = (offset, dur, baseHz, peakHz, endHz, gainPeak = 0.38) => {
        const start = now + offset;
        const end = start + dur;

        const osc = this.ctx.createOscillator();
        const vibrato = this.ctx.createOscillator();
        const vibGain = this.ctx.createGain();
        const formant1 = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(baseHz, start);
        osc.frequency.exponentialRampToValueAtTime(peakHz, start + dur * 0.42);
        osc.frequency.exponentialRampToValueAtTime(endHz, end);

        // Natural organic throat vibrato
        vibrato.type = 'sine';
        vibrato.frequency.value = 14;
        vibGain.gain.value = 18;
        vibrato.connect(vibGain);
        vibGain.connect(osc.frequency);

        // Resonant nasal seabird vocal tract formant
        formant1.type = 'bandpass';
        formant1.frequency.setValueAtTime(980, start);
        formant1.frequency.linearRampToValueAtTime(1480, start + dur * 0.45);
        formant1.frequency.linearRampToValueAtTime(860, end);
        formant1.Q.value = 2.8;

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(gainPeak, start + 0.09);
        env.gain.setValueAtTime(gainPeak * 0.85, end - 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, end);

        osc.connect(formant1);
        formant1.connect(env);
        env.connect(this.sfxGain);

        osc.start(start);
        vibrato.start(start);
        osc.stop(end + 0.03);
        vibrato.stop(end + 0.03);
        this.trackNode(osc);
        this.trackNode(vibrato);
      };

      // Bill-clap greeting + Albatross 1 soaring sky-call
      scheduleBillClaps(0.0, 5, 0.075);
      scheduleTrumpetCall(0.42, 0.85, 430, 740, 520, 0.42);

      // Mate answers in resonant harmony duet + joyful bill-claps!
      scheduleTrumpetCall(1.18, 0.92, 510, 860, 610, 0.40);
      scheduleBillClaps(2.15, 4, 0.07);
      scheduleTrumpetCall(2.48, 0.78, 470, 820, 680, 0.36);
    }
  }

  window.NewYearAudio = new NewYearAudioEngine();
})();
