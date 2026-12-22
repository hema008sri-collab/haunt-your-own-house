// Full Arsenal of Scares & Golden Rule (Chain, Don't Spam) System
window.HAUNTS = {
  // A. Psychological Mind-Games (High Fear, Very Low Suspicion)
  uncanny_mirror: {
    id: 'uncanny_mirror',
    name: 'Uncanny Mirror',
    category: 'Psychological',
    fear: 11,
    suspicion: 2,
    chill: 16,
    duration: 2.2,
    sound: 'whisper',
    desc: 'Reflection lingers and stares back for 2 seconds before snapping back.'
  },
  shadow_delay: {
    id: 'shadow_delay',
    name: 'Shadow Delay',
    category: 'Psychological',
    fear: 10,
    suspicion: 2,
    chill: 14,
    duration: 2.0,
    sound: 'creak',
    desc: 'Their shadow lags behind and stretches taller before flattening.'
  },
  voice_mimicry: {
    id: 'voice_mimicry',
    name: 'Voice Mimicry',
    category: 'Psychological',
    fear: 12,
    suspicion: 3,
    chill: 15,
    duration: 2.0,
    sound: 'whisper',
    desc: 'Whispers "Dinner\'s ready..." from an empty room.'
  },
  wrong_room: {
    id: 'wrong_room',
    name: 'Wrong Room Illusion',
    category: 'Psychological',
    fear: 11,
    suspicion: 3,
    chill: 18,
    duration: 2.2,
    sound: 'creak',
    desc: 'Subtly turns chairs or tilts frames while they blink.'
  },

  // B. Atmospheric & Sensory Haunts (High Fear, Low Suspicion)
  wet_footprints: {
    id: 'wet_footprints',
    name: 'Wet Footprints',
    category: 'Atmospheric',
    fear: 13,
    suspicion: 4,
    chill: 22,
    duration: 3.0,
    sound: 'creak',
    desc: 'Faint cold footprints appear leading right behind them.'
  },
  dead_air: {
    id: 'dead_air',
    name: 'Dead-Air Static',
    category: 'Atmospheric',
    fear: 13,
    suspicion: 4,
    chill: 20,
    duration: 2.5,
    sound: 'staticBurst',
    desc: 'Cuts all ambient sound, then fades in rhythmic wall tapping.'
  },
  blackout_pulse: {
    id: 'blackout_pulse',
    name: 'Blackout Pulse',
    category: 'Atmospheric',
    fear: 14,
    suspicion: 5,
    chill: 24,
    duration: 2.4,
    sound: 'staticBurst',
    desc: 'Flickers lights to a single bulb, flashing a stretched silhouette.'
  },
  frost_creep: {
    id: 'frost_creep',
    name: 'Frost Creep',
    category: 'Atmospheric',
    fear: 12,
    suspicion: 3,
    chill: 38,
    duration: 3.0,
    sound: 'chime',
    desc: 'Drops room temperature until ice ferns spread across windows.'
  },

  // C. High-Risk "Desperation" Haunts (Massive Fear, Very High Suspicion - Days 5-7 or High Risk)
  ceiling_crawl: {
    id: 'ceiling_crawl',
    name: 'Ceiling Crawl',
    category: 'Desperation',
    fear: 24,
    suspicion: 14,
    chill: 28,
    duration: 2.8,
    sound: 'heartbeat',
    highRisk: true,
    desc: 'Heavy slow footsteps walking directly across the ceiling above.'
  },
  portrait_turn: {
    id: 'portrait_turn',
    name: 'Portrait Head-Turn',
    category: 'Desperation',
    fear: 22,
    suspicion: 13,
    chill: 25,
    duration: 2.5,
    sound: 'creak',
    highRisk: true,
    desc: 'Painted eyes slowly rotate to follow them the moment they look away.'
  },
  phone_hijack: {
    id: 'phone_hijack',
    name: 'Phone Screen Hijack',
    category: 'Desperation',
    fear: 23,
    suspicion: 15,
    chill: 20,
    duration: 1.8,
    sound: 'cameraClick',
    highRisk: true,
    desc: 'Flashes a pale hand on the edge of the Teen\'s live camera preview.'
  },
  doorway_lean: {
    id: 'doorway_lean',
    name: 'The Doorway Lean',
    category: 'Desperation',
    fear: 25,
    suspicion: 16,
    chill: 30,
    duration: 2.0,
    sound: 'heartbeat',
    highRisk: true,
    desc: 'Glowing eyes peek around the doorframe, vanishing before the light turns on.'
  }
};

window.ComboTracker = class ComboTracker {
  constructor() {
    this.lastHauntId = null;
    this.recentIds = [];
    this.chainCount = 0;
    this.timer = 0;
    this.maxWindow = 10; // seconds
  }

  reset() {
    this.lastHauntId = null;
    this.recentIds = [];
    this.chainCount = 0;
    this.timer = 0;
  }

  tick(dt) {
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.chainCount = 0;
        this.recentIds = [];
      }
    }
  }

  evaluate(hauntId, targetAlone, comboUpgradeLevel, thunderActive) {
    const isRepeat = this.lastHauntId === hauntId;
    const inRecent = this.recentIds.includes(hauntId);
    const windowLimit = this.maxWindow + comboUpgradeLevel * 2.5;

    let fearMult = 1.0;
    let suspMult = 1.0;
    let status = 'normal';

    if (isRepeat && this.timer > 0) {
      // Spamming the same haunt looks fake and spikes suspicion!
      this.chainCount = 0;
      fearMult = 0.45;
      suspMult = 2.6;
      status = 'spam';
    } else if (this.timer > 0 && !inRecent) {
      // Chaining DIFFERENT haunts back-to-back!
      this.chainCount += 1;
      const bonusPerStep = 0.45 + comboUpgradeLevel * 0.15;
      fearMult = 1.0 + Math.min(2.5, this.chainCount * bonusPerStep);
      if (targetAlone) fearMult *= 1.25;
      suspMult = 0.65;
      status = 'chain';
    } else {
      this.chainCount = 1;
      if (targetAlone) fearMult = 1.15;
      status = 'fresh';
    }

    if (thunderActive) {
      suspMult *= 0.45; // Thunder masks haunt noise!
    }

    this.lastHauntId = hauntId;
    this.recentIds.push(hauntId);
    if (this.recentIds.length > 4) this.recentIds.shift();
    this.timer = windowLimit;

    return {
      fearMult,
      suspMult,
      chainCount: this.chainCount,
      status
    };
  }
};
