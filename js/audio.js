// Procedural Web Audio API synthesizer for "Haunt Your Own House"
window.SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let ambientGain = null;
  let ambientRunning = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function startAmbient() {
    const c = ensureCtx();
    if (!c || ambientRunning) return;
    ambientRunning = true;

    // Soft nocturnal wind / rain bed using filtered noise
    const bufferSize = c.sampleRate * 2;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    ambientGain = c.createGain();
    ambientGain.gain.value = muted ? 0 : 0.045;

    noise.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(c.destination);
    noise.start();
  }

  function toggleMute() {
    muted = !muted;
    if (ambientGain && ctx) {
      ambientGain.gain.setTargetAtTime(muted ? 0 : 0.045, ctx.currentTime, 0.08);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playTone(freq, duration, type = 'sine', vol = 0.12, slideTo = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration, filterFreq = 800, vol = 0.1, filterType = 'bandpass') {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;

    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    startAmbient,
    toggleMute,
    isMuted,
    creak() {
      playTone(135, 0.35, 'sawtooth', 0.06, 82);
    },
    whisper() {
      playNoiseBurst(0.65, 1600, 0.08, 'bandpass');
      playTone(280, 0.5, 'sine', 0.04, 210);
    },
    kettle() {
      playTone(980, 0.45, 'sine', 0.07, 1320);
    },
    staticBurst() {
      playNoiseBurst(0.35, 2400, 0.09, 'highpass');
    },
    chime() {
      playTone(660, 0.55, 'triangle', 0.07, 650);
      setTimeout(() => playTone(880, 0.65, 'triangle', 0.05, 870), 90);
    },
    heartbeat() {
      playTone(68, 0.14, 'sine', 0.16, 42);
      setTimeout(() => playTone(60, 0.18, 'sine', 0.12, 38), 160);
    },
    cameraClick() {
      playNoiseBurst(0.05, 3200, 0.12, 'highpass');
      playTone(1200, 0.06, 'square', 0.04, 600);
    },
    thunder() {
      playNoiseBurst(1.1, 160, 0.18, 'lowpass');
    },
    exorcistBell() {
      playTone(520, 0.9, 'sine', 0.09, 515);
      playTone(1040, 0.8, 'triangle', 0.04, 1030);
    },
    comboUp() {
      playTone(440, 0.18, 'sine', 0.07, 660);
    },
    suspicionSpike() {
      playTone(190, 0.35, 'sawtooth', 0.08, 120);
    }
  };
})();
