// audio.js - Retro-Analog Web Audio Synthesizer Engine
// Handles tension background loops and physical mechanical sounds client-side.

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmNode = null;
    this.bgmHeartbeat = null;
    this.bgmTicking = null;
    this.isMuted = false;
    this.isPlayingBGM = false;
  }

  init() {
    if (this.ctx) return;
    // Create audio context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();
  }

  // Play a retro mechanical typewriter keypress sound
  playKeypress() {
    this.init();
    if (this.isMuted) return;

    const now = this.ctx.currentTime;
    
    // Key Strike: A brief, high-pass filtered noise burst + low-mid wooden resonance
    const bufferSize = this.ctx.sampleRate * 0.04; // 40ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(1500, now);
    noiseFilter.Q.setValueAtTime(5, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    // Metal/Wood thud
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.03);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    // Connections
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.04);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Play a tiny typewriter character tick
  playTick() {
    this.init();
    if (this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(3000, now);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.01);
  }

  // Play a paper folder slide/rustle sound
  playPaperSlide() {
    this.init();
    if (this.isMuted) return;

    const now = this.ctx.currentTime;
    const duration = 0.25;

    // Rustle: White noise with a bandpass filter sweep
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + duration);
    filter.Q.setValueAtTime(1.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  // Play correct resolution chord (analog music box chime)
  playMusicBox() {
    this.init();
    if (this.isMuted) return;

    const now = this.ctx.currentTime;
    
    // Play a sequence of retro chimes (C major / G major arpeggio)
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C4, E4, G4, C5, E5, G5
    const delays = [0, 0.1, 0.2, 0.3, 0.4, 0.5];

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + delays[idx]);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0, now + delays[idx]);
      gain.gain.linearRampToValueAtTime(0.2, now + delays[idx] + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delays[idx] + 1.2);

      // Add a slight vibrato
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(6, now);
      lfoGain.gain.setValueAtTime(3, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      lfo.start(now + delays[idx]);
      osc.start(now + delays[idx]);
      lfo.stop(now + delays[idx] + 1.5);
      osc.stop(now + delays[idx] + 1.5);
    });
  }

  // Play wrong culprit bell (vintage ringing office phone/jammed alarm)
  playBell() {
    this.init();
    if (this.isMuted) return;

    const now = this.ctx.currentTime;
    
    // Play a dual-tone discordant alarm ring
    const duration = 1.2;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "sine";
    
    osc1.frequency.setValueAtTime(520, now);
    osc2.frequency.setValueAtTime(525, now); // Detuned for beat frequency

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + duration);

    const gain = this.ctx.createGain();
    // Modulate gain to create a rapid ringing effect (12Hz)
    gain.gain.setValueAtTime(0.0, now);
    
    // Setup LFO for ring modulation
    const ringLfo = this.ctx.createOscillator();
    ringLfo.type = "square";
    ringLfo.frequency.setValueAtTime(12, now); // 12 ring strikes per second

    const ringGainNode = this.ctx.createGain();
    ringGainNode.gain.setValueAtTime(0.25, now);

    ringLfo.connect(ringGainNode);
    
    // Overall envelope
    const envelope = this.ctx.createGain();
    envelope.gain.setValueAtTime(0.3, now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    
    // Modulation connect
    ringGainNode.connect(gain.gain);
    
    gain.connect(envelope);
    envelope.connect(this.ctx.destination);

    ringLfo.start(now);
    osc1.start(now);
    osc2.start(now);

    ringLfo.stop(now + duration);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  }

  // Start background ambient sound (low heartbeat + ticking clock)
  startBGM() {
    this.init();
    if (this.isPlayingBGM || this.isMuted) return;

    this.isPlayingBGM = true;
    
    // Heartbeat loop
    const playHeartbeat = () => {
      if (!this.isPlayingBGM) return;
      const now = this.ctx.currentTime;
      
      // Double beat: thud-thud
      [0, 0.3].forEach(delay => {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(55, now + delay);
        osc.frequency.exponentialRampToValueAtTime(10, now + delay + 0.15);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(80, now + delay);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.22);
      });

      // Schedule next beat in 1.4 seconds (approx 43 BPM - slow and tense)
      this.bgmHeartbeat = setTimeout(playHeartbeat, 1400);
    };

    // Ticking Clock loop
    const playTickClock = () => {
      if (!this.isPlayingBGM) return;
      const now = this.ctx.currentTime;

      // High-pitched mechanical wood-tick
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1200, now);
      
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.02);

      // Ticks every 1.0 second
      this.bgmTicking = setTimeout(playTickClock, 1000);
    };

    playHeartbeat();
    playTickClock();
  }

  stopBGM() {
    this.isPlayingBGM = false;
    if (this.bgmHeartbeat) {
      clearTimeout(this.bgmHeartbeat);
      this.bgmHeartbeat = null;
    }
    if (this.bgmTicking) {
      clearTimeout(this.bgmTicking);
      this.bgmTicking = null;
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
    return this.isMuted;
  }
}

// Export for browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RetroAudioEngine };
} else {
  window.RetroAudioEngine = RetroAudioEngine;
}
