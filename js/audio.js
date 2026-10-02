/* ==========================================================================
   PROJECT ZARA: ZERO-DEPENDENCY PROCEDURAL AUDIO & AMBIENT ENGINE
   Synthesizes ambient music and sound effects on the fly via Web Audio API.
   ========================================================================== */

class CosmicAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isPlayingAmbient = false;
    this.currentPreset = 'deep-space';
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.analyser = null;

    // Generators & state
    this.ambientNodes = [];
    this.melodyTimer = null;
    this.rainTimer = null;

    // Pentatonic & Lydian scales for peaceful generative harmonies (frequencies in Hz)
    this.scales = {
      celestial: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // C Major Pentatonic / Octaves
      nostalgia: [220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37], // A Lydian / warm
      zen:       [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 493.88]  // G Major Pentatonic
    };
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);

      // Analyser for visualizer
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Sub gains
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      console.log('🌌 Zara Audio Engine initialized.');
    } catch (e) {
      console.warn('Web Audio not supported or blocked:', e);
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.ensureContext();
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  /* ==========================================
     SOUND EFFECTS
     ========================================== */
  playClick(pitch = 800) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.4, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  playTypewriter() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    // Soft mechanical click using white noise burst + resonant filter
    const bufferSize = this.ctx.sampleRate * 0.03;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800 + Math.random() * 600;
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start();
  }

  playChime(noteFreq = null) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const scale = this.scales.celestial;
    const freq = noteFreq || scale[Math.floor(Math.random() * scale.length)];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    // Warm decay
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 1.8);
  }

  playWarp() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + 0.6);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(4000, this.ctx.currentTime + 0.6);

    gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.7);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.7);
  }

  playSuccess() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    // Harmonic triad arpeggio: C5 - E5 - G5 - C6
    const chord = [523.25, 659.25, 783.99, 1046.50];
    chord.forEach((freq, idx) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start();
        osc.stop(this.ctx.currentTime + 1.2);
      }, idx * 90);
    });
  }

  /* ==========================================
     PROCEDURAL AMBIENT SOUNDSCAPES
     ========================================== */
  toggleAmbient(preset = null) {
    this.ensureContext();
    if (preset) this.currentPreset = preset;

    if (this.isPlayingAmbient && (!preset || preset === this.currentPreset)) {
      this.stopAmbient();
      return false;
    } else {
      this.stopAmbient();
      this.startAmbient(this.currentPreset);
      return true;
    }
  }

  setPreset(preset) {
    this.currentPreset = preset;
    if (this.isPlayingAmbient) {
      this.stopAmbient();
      this.startAmbient(preset);
    }
  }

  startAmbient(preset = 'deep-space') {
    this.ensureContext();
    if (!this.ctx) return;

    this.isPlayingAmbient = true;
    this.currentPreset = preset;

    if (preset === 'deep-space') {
      this.createDeepSpaceAmbient();
    } else if (preset === 'midnight-rain') {
      this.createMidnightRainAmbient();
    } else if (preset === 'warm-nostalgia') {
      this.createWarmNostalgiaAmbient();
    } else if (preset === 'zen-starlight') {
      this.createZenStarlightAmbient();
    }
  }

  stopAmbient() {
    this.isPlayingAmbient = false;

    // Stop timers
    if (this.melodyTimer) clearInterval(this.melodyTimer);
    if (this.rainTimer) clearInterval(this.rainTimer);
    this.melodyTimer = null;
    this.rainTimer = null;

    // Fade out and disconnect all running nodes
    if (this.ctx) {
      this.ambientNodes.forEach(node => {
        try {
          if (node.stop) node.stop(this.ctx.currentTime + 0.5);
          if (node.gain) {
            node.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
          }
          setTimeout(() => { node.disconnect(); }, 600);
        } catch (e) {}
      });
    }
    this.ambientNodes = [];
  }

  createDeepSpaceAmbient() {
    // 1. Warm sub-drone (65 Hz + 98 Hz detuned)
    const freqs = [65.41, 65.8, 98.00, 130.81];
    freqs.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);

      osc.start();
      this.ambientNodes.push(osc, gain, filter);
    });

    // 2. Slow breathing LFO on filter
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // 12-second cycle
    lfoGain.gain.setValueAtTime(100, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfo.start();
    this.ambientNodes.push(lfo, lfoGain);

    // 3. Generative starry chimes
    this.melodyTimer = setInterval(() => {
      if (!this.isPlayingAmbient) return;
      if (Math.random() > 0.3) {
        this.playChime();
      }
    }, 2800);
  }

  createMidnightRainAmbient() {
    // 1. Procedural rain noise
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Pink noise smoothing
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }

    const rain = this.ctx.createBufferSource();
    rain.buffer = buffer;
    rain.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.6, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    rain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    rain.start();
    this.ambientNodes.push(rain, filter, gain);

    // 2. Occasional distant thunder & soft nostalgic notes
    this.melodyTimer = setInterval(() => {
      if (!this.isPlayingAmbient) return;
      const scale = this.scales.nostalgia;
      const note = scale[Math.floor(Math.random() * scale.length)];
      this.playChime(note);
    }, 3500);
  }

  createWarmNostalgiaAmbient() {
    // Warm vintage Rhodes-like electric piano chords
    const baseFreqs = [174.61, 220.00, 261.63, 329.63]; // Fmaj7
    baseFreqs.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);

      osc.connect(gain);
      gain.connect(this.ambientGain);

      osc.start();
      this.ambientNodes.push(osc, gain);
    });

    this.melodyTimer = setInterval(() => {
      if (!this.isPlayingAmbient) return;
      const scale = this.scales.nostalgia;
      const note = scale[Math.floor(Math.random() * scale.length)];
      this.playChime(note);
    }, 2200);
  }

  createZenStarlightAmbient() {
    // Soft high harmonic resonance
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(432.00, this.ctx.currentTime); // 432 Hz healing tone
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);

    osc.connect(gain);
    gain.connect(this.ambientGain);

    osc.start();
    this.ambientNodes.push(osc, gain);

    this.melodyTimer = setInterval(() => {
      if (!this.isPlayingAmbient) return;
      const scale = this.scales.zen;
      const note = scale[Math.floor(Math.random() * scale.length)];
      this.playChime(note);
    }, 2000);
  }
}

// Global Singleton
window.CosmicAudio = new CosmicAudioEngine();
