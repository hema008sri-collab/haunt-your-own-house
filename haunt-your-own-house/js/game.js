// Main Game Engine, Renderer, 7-Day Campaign, 3:00 AM Prep & Endings
(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hud = document.getElementById('hud');
  const screenMenu = document.getElementById('screen-menu');
  const screenHowto = document.getElementById('screen-howto');
  const screenNight = document.getElementById('screen-night');
  const screenEnding = document.getElementById('screen-ending');
  const suspicionVignette = document.getElementById('suspicion-vignette');

  const hudDay = document.getElementById('hud-day');
  const hudTime = document.getElementById('hud-time');
  const hudHouseName = document.getElementById('hud-house-name');
  const hudNervesPct = document.getElementById('hud-nerves-pct');
  const hudNervesFill = document.getElementById('hud-nerves-fill');
  const hudSuspPct = document.getElementById('hud-suspicion-pct');
  const hudSuspFill = document.getElementById('hud-suspicion-fill');
  const hudEcto = document.getElementById('hud-ecto');
  const hudComboPill = document.getElementById('hud-combo-pill');
  const hudComboText = document.getElementById('hud-combo-text');
  const hudPrompt = document.getElementById('hud-prompt');

  let selectedHouseIdx = 0;
  const keys = {};

  const state = {
    mode: 'MENU', // MENU | DAY | NIGHT | EXORCIST_CHASE | WIN | LOSE
    house: null,
    day: 1,
    dayTimer: 0,
    dayDuration: 52, // seconds per night/day shift
    ectoplasm: 0,
    suspicion: 0,
    brokenFurniture: 0,
    viralClips: 0,
    upgrades: {
      longReach: 0,
      silentDrift: 0,
      poltergeistCombo: 0,
      chillMastery: 0
    },
    mischiefUsed: {},
    ghost: null,
    family: [],
    combo: new window.ComboTracker(),
    roomState: {}, // roomId -> { temp: 68, haunted: 0..1, blackout: 0 }
    sageZones: [], // { x, y, roomId, timer }
    particles: [], // dust motes, frost, footprints, floating feedback
    rainDrops: [],
    cameraSurgeTimer: 0,
    thunderTimer: 8,
    thunderFlash: 0,
    nearObj: null
  };

  // Populate House Select Grid
  function renderHouseGrid() {
    const grid = document.getElementById('house-grid');
    grid.innerHTML = '';
    window.HOUSES.forEach((h, idx) => {
      const card = document.createElement('div');
      card.className = `house-card ${idx === selectedHouseIdx ? 'selected' : ''}`;
      card.innerHTML = `
        <span class="house-diff ${h.diffClass}">${h.difficulty}</span>
        <h3>${h.name}</h3>
        <p>${h.description}</p>
      `;
      card.addEventListener('click', () => {
        selectedHouseIdx = idx;
        renderHouseGrid();
      });
      grid.appendChild(card);
    });
  }

  function initRoomStates(house) {
    state.roomState = {};
    for (const r of house.rooms) {
      state.roomState[r.id] = {
        temp: r.isOutdoor ? 54 : 68,
        haunted: 0,
        blackout: 0
      };
    }
  }

  function spawnFamilyForDay(house, day) {
    const members = [
      new window.FamilyMember({ id: 'dad', name: 'Dad (Skeptic)', role: 'dad', color: '#4c7399', startRoomIdx: 3, speed: 56 }, house),
      new window.FamilyMember({ id: 'mom', name: 'Mom (Believer)', role: 'mom', color: '#c47488', startRoomIdx: 4, speed: 54 }, house),
      new window.FamilyMember({ id: 'teen', name: 'Teen (Influencer)', role: 'teen', color: '#8469bd', startRoomIdx: 2, speed: 62 }, house),
      new window.FamilyMember({ id: 'toddler', name: 'Pip (Toddler/Pup)', role: 'toddler', color: '#e5a95c', startRoomIdx: 0, speed: 46, fearless: true }, house)
    ];

    if (day >= 5 && day < 7) {
      members.push(
        new window.FamilyMember({ id: 'hunter', name: 'Ghost Hunter', role: 'ghost_hunter', color: '#538a78', startRoomIdx: 1, speed: 68, fearless: false }, house)
      );
    }
    if (day >= 7) {
      members.push(
        new window.FamilyMember({ id: 'exorcist', name: 'The Exorcist', role: 'exorcist', color: '#7a459c', startRoomIdx: 4, speed: 64, fearless: true }, house)
      );
    }
    return members;
  }

  function startCampaign() {
    window.SoundFX.startAmbient();
    state.house = window.HOUSES[selectedHouseIdx];
    state.day = 1;
    state.ectoplasm = 20;
    state.suspicion = 0;
    state.brokenFurniture = 0;
    state.viralClips = 0;
    state.upgrades = { longReach: 0, silentDrift: 0, poltergeistCombo: 0, chillMastery: 0 };
    state.particles = [];
    state.rainDrops = [];
    for (let i = 0; i < 90; i++) {
      state.rainDrops.push({ x: Math.random() * 1280, y: Math.random() * 760, len: 10 + Math.random() * 14 });
    }

    initRoomStates(state.house);
    state.family = spawnFamilyForDay(state.house, 1);
    startDay(1, 0);
  }

  function startDay(dayNum, bonusStartNerves = 0) {
    state.day = dayNum;
    state.dayTimer = 0;
    state.sageZones = [];
    state.cameraSurgeTimer = 0;
    state.combo.reset();

    // Update family roster for escalating days while preserving nerves
    const prevNerves = {};
    for (const m of state.family) prevNerves[m.id] = m.nerves;
    state.family = spawnFamilyForDay(state.house, dayNum);
    for (const m of state.family) {
      if (!m.fearless) {
        m.nerves = Math.min(100, (prevNerves[m.id] || 0) + bonusStartNerves);
      }
    }

    const b = state.house.bounds;
    state.ghost = new window.GhostPlayer(b.x + b.w * 0.5, b.y + b.h * 0.45);
    state.mode = dayNum === 7 ? 'EXORCIST_CHASE' : 'DAY';

    screenMenu.classList.add('hidden');
    screenNight.classList.add('hidden');
    screenEnding.classList.add('hidden');
    hud.classList.remove('hidden');

    if (dayNum === 7) {
      window.SoundFX.exorcistBell();
      addFloatingText(state.ghost.x, state.ghost.y - 30, 'DAY 7: THE EXORCIST HAS ARRIVED!', '#b86bff');
    } else if (dayNum === 5) {
      addFloatingText(state.ghost.x, state.ghost.y - 30, 'Amateur Ghost Hunter arrived!', '#7cb8ff');
    }
  }

  function getAverageNerves() {
    const targets = state.family.filter((m) => !m.fearless);
    if (targets.length === 0) return 0;
    const sum = targets.reduce((acc, m) => acc + m.nerves, 0);
    return sum / targets.length;
  }

  function addFloatingText(x, y, text, color = '#8fe3c4') {
    state.particles.push({
      kind: 'text',
      x,
      y,
      vy: -26,
      life: 1.8,
      maxLife: 1.8,
      text,
      color
    });
  }

  function spawnSpark(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      state.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.6 + Math.random() * 0.5,
        maxLife: 1.1,
        color,
        r: 2 + Math.random() * 2.5
      });
    }
  }

  function getRoomAt(x, y) {
    for (const r of state.house.rooms) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return state.house.rooms[0];
  }

  function triggerColdDraft() {
    if (state.mode !== 'DAY' && state.mode !== 'EXORCIST_CHASE') return;
    if (state.ghost.draftCooldown > 0 || state.ghost.hiding) return;
    state.ghost.draftCooldown = 2.2;
    window.SoundFX.whisper();

    const room = getRoomAt(state.ghost.x, state.ghost.y);
    const rs = state.roomState[room.id];
    const chillAmt = 14 + state.upgrades.chillMastery * 6;
    rs.temp = Math.max(28, rs.temp - chillAmt);
    rs.haunted = Math.min(1, rs.haunted + 0.25);

    const radius = 135 + state.upgrades.longReach * 25;
    spawnSpark(state.ghost.x, state.ghost.y, '#9be7ff', 14);
    addFloatingText(state.ghost.x, state.ghost.y - 24, '❄️ Cold Draft', '#9be7ff');

    for (const m of state.family) {
      if (Math.hypot(m.x - state.ghost.x, m.y - state.ghost.y) <= radius) {
        m.reactToHaunt(window.HAUNTS.frost_creep, 4.5 + state.upgrades.chillMastery * 1.5, rs.temp);
      }
    }
  }

  function triggerPossessObject(obj) {
    if (!obj || (state.mode !== 'DAY' && state.mode !== 'EXORCIST_CHASE')) return;
    const haunt = window.HAUNTS[obj.haunt] || window.HAUNTS.wrong_room;

    // Gate high-risk haunts warning or allow anytime with high suspicion
    if (obj.disablesCameras) {
      state.cameraSurgeTimer = 10;
      addFloatingText(obj.x + obj.w / 2, obj.y - 18, '⚡ Cameras Surged (10s Blind Spot)!', '#7cb8ff');
    }

    const room = getRoomAt(obj.x + obj.w / 2, obj.y + obj.h / 2);
    const rs = state.roomState[room.id];

    // Check who is in the same room or nearby
    const nearbyTargets = state.family.filter((m) => {
      if (m.fearless) return false;
      const d = Math.hypot(m.x - (obj.x + obj.w / 2), m.y - (obj.y + obj.h / 2));
      return d < 250 + state.upgrades.longReach * 25;
    });

    const targetAlone = nearbyTargets.length === 1;
    const thunderActive = state.thunderFlash > 0.05;
    const evalRes = state.combo.evaluate(haunt.id, targetAlone, state.upgrades.poltergeistCombo, thunderActive);

    // Sound
    if (window.SoundFX[haunt.sound]) window.SoundFX[haunt.sound]();
    if (evalRes.status === 'chain' && evalRes.chainCount >= 2) window.SoundFX.comboUp();
    if (evalRes.status === 'spam') window.SoundFX.suspicionSpike();

    // Update room atmosphere
    rs.haunted = Math.min(1, rs.haunted + 0.35);
    rs.temp = Math.max(26, rs.temp - haunt.chill * 0.65);
    if (haunt.id === 'blackout_pulse') rs.blackout = 4.5;

    // Ghost animation hook
    state.ghost.possessObj = obj;
    state.ghost.possessAnimTimer = 0.9;

    const fearGain = haunt.fear * evalRes.fearMult;
    const suspGain = haunt.suspicion * evalRes.suspMult;
    state.suspicion = Math.min(100, state.suspicion + suspGain);

    // Ectoplasm reward
    const ectoGain = Math.round(4 * evalRes.fearMult);
    state.ectoplasm += ectoGain;

    // Apply fear to nearby family
    if (nearbyTargets.length > 0) {
      for (const m of nearbyTargets) {
        m.reactToHaunt(haunt, fearGain / nearbyTargets.length, rs.temp);
      }
    } else {
      addFloatingText(obj.x + obj.w / 2, obj.y - 16, 'No one saw that...', '#9bb0c1');
    }

    // Feedback text
    const cx = obj.x + obj.w / 2;
    const cy = obj.y - 10;
    if (evalRes.status === 'spam') {
      addFloatingText(cx, cy, `⚠️ SPAM! +${Math.round(suspGain)}% Suspicion`, '#ff6b7a');
    } else if (evalRes.status === 'chain') {
      addFloatingText(cx, cy, `🔗 CHAIN x${evalRes.fearMult.toFixed(1)}! +${ectoGain} Ecto`, '#8fe3c4');
    } else {
      addFloatingText(cx, cy, `${haunt.name} (+${ectoGain} Ecto)`, '#f5b963');
    }

    // Wet footprints visual
    if (haunt.id === 'wet_footprints') {
      for (let i = 0; i < 4; i++) {
        state.particles.push({
          kind: 'footprint',
          x: cx + (i - 1.5) * 22,
          y: room.y + room.h - 14,
          life: 4.5,
          maxLife: 4.5
        });
      }
    }

    spawnSpark(cx, obj.y + obj.h / 2, evalRes.status === 'spam' ? '#b86bff' : '#8fe3c4', 12);
  }

  function findNearestObject() {
    if (!state.house || !state.ghost) return null;
    let best = null;
    let bestDist = 66 + state.upgrades.longReach * 18;
    for (const obj of state.house.objects) {
      const cx = obj.x + obj.w / 2;
      const cy = obj.y + obj.h / 2;
      const d = Math.hypot(cx - state.ghost.x, cy - state.ghost.y);
      if (d < bestDist) {
        bestDist = d;
        best = obj;
      }
    }
    return best;
  }

  // 3:00 AM Midnight Prep Phase
  function openMidnightPrep() {
    state.mode = 'NIGHT';
    hud.classList.add('hidden');
    suspicionVignette.style.opacity = '0';
    screenNight.classList.remove('hidden');

    document.getElementById('night-title').textContent = `Night ${state.day} Complete — Prep for Day ${state.day + 1}`;
    document.getElementById('night-ecto-val').textContent = state.ectoplasm;

    const avgNerves = Math.round(getAverageNerves());
    document.getElementById('night-stats').innerHTML = `
      <span>Avg. Family Nerves: <strong>${avgNerves}%</strong></span>
      <span>•</span>
      <span>Suspicion: <strong>${Math.round(state.suspicion)}%</strong></span>
      <span>•</span>
      <span>House Integrity: <strong>${state.brokenFurniture === 0 ? '★★★ Intact' : '★★☆'}</strong></span>
    `;

    state.mischiefUsed = {};
    renderPrepLists();
  }

  function renderPrepLists() {
    document.getElementById('night-ecto-val').textContent = state.ectoplasm;
    const mischiefList = document.getElementById('mischief-list');
    const upgradeList = document.getElementById('upgrade-list');

    const mischiefs = [
      { id: 'keys', name: 'Hide Car Keys in Freezer', desc: '+4% Starting Nerves tomorrow', bonus: 4 },
      { id: 'paintings', name: 'Tilt Paintings 2 Degrees', desc: '+3% Starting Nerves tomorrow', bonus: 3 },
      { id: 'chairs', name: 'Face Dining Chairs at Basement', desc: '+5% Starting Nerves tomorrow', bonus: 5 }
    ];

    mischiefList.innerHTML = '';
    mischiefs.forEach((m) => {
      const done = Boolean(state.mischiefUsed[m.id]);
      const el = document.createElement('div');
      el.className = 'prep-item';
      el.innerHTML = `
        <div class="prep-info">
          <h4>${m.name}</h4>
          <p>${m.desc}</p>
        </div>
        <button class="prep-btn" ${done ? 'disabled' : ''}>${done ? 'Placed ✓' : 'Nudge'}</button>
      `;
      el.querySelector('button').addEventListener('click', () => {
        state.mischiefUsed[m.id] = m.bonus;
        window.SoundFX.creak();
        renderPrepLists();
      });
      mischiefList.appendChild(el);
    });

    const upgrades = [
      { key: 'longReach', name: 'Long Reach', desc: 'Wider possession & cold draft radius', cost: 18 + state.upgrades.longReach * 14 },
      { key: 'silentDrift', name: 'Silent Drift', desc: 'Faster glide & slower camera detection', cost: 20 + state.upgrades.silentDrift * 15 },
      { key: 'poltergeistCombo', name: 'Poltergeist Combo', desc: 'Longer chain window & higher fear bonus', cost: 24 + state.upgrades.poltergeistCombo * 16 },
      { key: 'chillMastery', name: 'Chill Mastery', desc: 'Stronger Cold Drafts & frost spread', cost: 16 + state.upgrades.chillMastery * 12 }
    ];

    upgradeList.innerHTML = '';
    upgrades.forEach((u) => {
      const lvl = state.upgrades[u.key];
      const maxed = lvl >= 3;
      const canBuy = !maxed && state.ectoplasm >= u.cost;
      const el = document.createElement('div');
      el.className = 'prep-item';
      el.innerHTML = `
        <div class="prep-info">
          <h4>${u.name} (Lv.${lvl}/3)</h4>
          <p>${u.desc}</p>
        </div>
        <button class="prep-btn" ${canBuy ? '' : 'disabled'}>${maxed ? 'MAX' : `${u.cost} Ecto`}</button>
      `;
      el.querySelector('button').addEventListener('click', () => {
        if (!canBuy) return;
        state.ectoplasm -= u.cost;
        state.upgrades[u.key] += 1;
        window.SoundFX.comboUp();
        renderPrepLists();
      });
      upgradeList.appendChild(el);
    });
  }

  function showEnding(type) {
    state.mode = type === 'lose' ? 'LOSE' : 'WIN';
    hud.classList.add('hidden');
    suspicionVignette.style.opacity = '0';
    screenEnding.classList.remove('hidden');

    const icon = document.getElementById('ending-icon');
    const title = document.getElementById('ending-title');
    const desc = document.getElementById('ending-desc');

    if (type === 'peaceful') {
      icon.textContent = '📦';
      title.textContent = 'Peaceful Eviction (Best Ending)';
      desc.textContent = 'With zero broken furniture and minimal suspicion, the family calmly decides this charming house just has "too many drafts." They pack up the moving truck by dawn. Your home is yours again!';
    } else if (type === 'viral') {
      icon.textContent = '📱';
      title.textContent = 'Viral Sensation (Comedic Ending)';
      desc.textContent = 'The Teen\'s eerie hallway vlogs racked up 12 million views overnight! Flush with sponsorship cash, the family happily moves into a bigger mansion—leaving you in peace.';
    } else {
      icon.textContent = '🏺';
      title.textContent = 'Exorcism Fail';
      desc.textContent = 'Suspicion hit 100% (or the Exorcist finished the ritual). With a solemn ring of a brass bell, you are politely sealed inside an antique porcelain vase.';
    }

    document.getElementById('ending-stats').innerHTML = `
      <div class="stat-box"><div class="val">${state.day} / 7</div><div class="lbl">Days Survived</div></div>
      <div class="stat-box"><div class="val">${Math.round(getAverageNerves())}%</div><div class="lbl">Final Nerves</div></div>
      <div class="stat-box"><div class="val">${state.brokenFurniture === 0 ? '★★★' : '★★☆'}</div><div class="lbl">House Integrity</div></div>
    `;
  }

  // Update Loop
  function update(dt) {
    if (state.mode !== 'DAY' && state.mode !== 'EXORCIST_CHASE') return;

    state.dayTimer += dt;
    state.combo.tick(dt);
    if (state.cameraSurgeTimer > 0) state.cameraSurgeTimer -= dt;

    // Thunder in Bungalow
    if (state.house.theme.hasThunder) {
      state.thunderTimer -= dt;
      if (state.thunderTimer <= 0) {
        state.thunderTimer = 11 + Math.random() * 9;
        state.thunderFlash = 1.0;
        window.SoundFX.thunder();
      }
      if (state.thunderFlash > 0) state.thunderFlash = Math.max(0, state.thunderFlash - dt * 1.4);
    }

    // Rain animation
    if (state.house.theme.hasRain) {
      for (const r of state.rainDrops) {
        r.y += 420 * dt;
        r.x -= 60 * dt;
        if (r.y > 760) {
          r.y = -20;
          r.x = Math.random() * 1280;
        }
      }
    }

    // Ghost update
    state.ghost.update(dt, keys, state.house, state.upgrades);
    state.nearObj = findNearestObject();

    // Room ambient recovery
    for (const r of state.house.rooms) {
      const rs = state.roomState[r.id];
      const baseTemp = r.isOutdoor ? 54 : 68;
      rs.temp += (baseTemp - rs.temp) * dt * 0.04;
      if (rs.blackout > 0) rs.blackout = Math.max(0, rs.blackout - dt);
    }

    // Sage safe zones
    for (let i = state.sageZones.length - 1; i >= 0; i--) {
      const sz = state.sageZones[i];
      sz.timer -= dt;
      if (Math.hypot(state.ghost.x - sz.x, state.ghost.y - sz.y) < 62 && !state.ghost.hiding) {
        state.suspicion = Math.min(100, state.suspicion + 10 * dt);
      }
      if (sz.timer <= 0) state.sageZones.splice(i, 1);
    }

    // Family AI & Detection
    const ghostRoom = getRoomAt(state.ghost.x, state.ghost.y);
    const roomDark = state.roomState[ghostRoom.id].blackout > 0;
    let spotted = false;

    for (const m of state.family) {
      m.update(dt, {
        day: state.day,
        ghost: state.ghost,
        spawnSageZone: (x, y, roomId) => {
          state.sageZones.push({ x, y, roomId, timer: 11 });
        }
      });

      if (m.canSeeGhost(state.ghost, roomDark)) {
        spotted = true;
        const detectMult = Math.max(0.45, 1 - state.upgrades.silentDrift * 0.16);
        if (m.role === 'teen' && m.filming && state.ghost.isMoving()) {
          state.suspicion = Math.min(100, state.suspicion + 26 * detectMult * dt);
          state.viralClips += dt * 0.6;
        } else {
          state.suspicion = Math.min(100, state.suspicion + 14 * detectMult * dt);
        }
      }

      // Day 7 Exorcist ritual win-condition for family
      if (m.role === 'exorcist' && m.ritualTimer >= 55) {
        showEnding('lose');
        return;
      }
    }

    // Penthouse security cameras
    if (state.house.cameras && state.cameraSurgeTimer <= 0 && !state.ghost.hiding) {
      for (const cam of state.house.cameras) {
        const dx = state.ghost.x - cam.x;
        const dy = state.ghost.y - cam.y;
        if (Math.abs(dy) < 120 && ((cam.dir > 0 && dx > 0 && dx < cam.range) || (cam.dir < 0 && dx < 0 && dx > -cam.range))) {
          spotted = true;
          state.suspicion = Math.min(100, state.suspicion + 16 * dt);
        }
      }
    }

    // Gentle suspicion decay when unseen
    if (!spotted && state.suspicion > 0) {
      state.suspicion = Math.max(0, state.suspicion - 1.2 * dt);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.vx) p.x += p.vx * dt;
      if (p.vy) p.y += p.vy * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Win / Lose / Day Transition Checks
    if (state.suspicion >= 100) {
      showEnding('lose');
      return;
    }

    const avgNerves = getAverageNerves();
    if (avgNerves >= 100) {
      if (state.viralClips >= 3.2) {
        showEnding('viral');
      } else {
        showEnding('peaceful');
      }
      return;
    }

    if (state.dayTimer >= state.dayDuration) {
      if (state.day < 7) {
        openMidnightPrep();
      } else {
        showEnding('lose');
      }
    }

    updateHUD(avgNerves);
  }

  function updateHUD(avgNerves) {
    hudDay.textContent = `${state.day} / 7`;
    hudHouseName.textContent = state.house.name;

    // 8:00 PM -> 3:00 AM clock
    const pct = Math.min(1, state.dayTimer / state.dayDuration);
    const totalMins = Math.floor(pct * 420); // 7 hours
    const hour24 = (20 + Math.floor(totalMins / 60)) % 24;
    const min = totalMins % 60;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    hudTime.textContent = `${hour12}:${String(min).padStart(2, '0')} ${ampm}`;

    hudNervesPct.textContent = `${Math.round(avgNerves)}%`;
    hudNervesFill.style.width = `${Math.min(100, avgNerves)}%`;
    hudSuspPct.textContent = `${Math.round(state.suspicion)}%`;
    hudSuspFill.style.width = `${Math.min(100, state.suspicion)}%`;
    hudEcto.textContent = state.ectoplasm;

    // Purple incense/smoke vignette
    const vigOpacity = Math.max(0, (state.suspicion - 12) / 88);
    suspicionVignette.style.opacity = vigOpacity.toFixed(2);
    suspicionVignette.classList.toggle('pulsing', state.suspicion >= 45);

    // Combo pill
    if (state.combo.chainCount >= 2 && state.combo.timer > 0) {
      hudComboPill.style.display = 'flex';
      hudComboText.textContent = `CHAIN x${state.combo.chainCount}`;
    } else {
      hudComboPill.style.display = 'none';
    }

    // Contextual prompt
    if (state.nearObj && !state.ghost.hiding) {
      const h = window.HAUNTS[state.nearObj.haunt];
      hudPrompt.textContent = `[E / Click] Possess ${state.nearObj.name} — ${h.name}${state.nearObj.highRisk ? ' (High Risk)' : ''}`;
      hudPrompt.classList.remove('hidden');
    } else {
      hudPrompt.classList.add('hidden');
    }
  }

  // 2D Cutaway Dollhouse Renderer
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const house = state.house || window.HOUSES[selectedHouseIdx];
    const theme = house.theme;

    // Sky Backdrop
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Crescent Moon
    ctx.fillStyle = 'rgba(235, 245, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(1090, 86, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.skyTop;
    ctx.beginPath();
    ctx.arc(1100, 80, 24, 0, Math.PI * 2);
    ctx.fill();

    // Thunder Flash
    if (state.thunderFlash > 0) {
      ctx.fillStyle = `rgba(220, 238, 255, ${state.thunderFlash * 0.25})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Roof silhouette
    const b = house.bounds;
    ctx.fillStyle = theme.wallOuter;
    ctx.beginPath();
    ctx.moveTo(b.x - 24, b.y + 4);
    ctx.lineTo(b.x + b.w / 2, b.y - 68);
    ctx.lineTo(b.x + b.w + 24, b.y + 4);
    ctx.closePath();
    ctx.fill();

    // Outer house frame
    ctx.fillStyle = theme.wallOuter;
    ctx.fillRect(b.x - 8, b.y - 6, b.w + 16, b.h + 16);

    // Rooms with Dynamic Two-Tone Lighting
    for (const r of house.rooms) {
      const rs = state.roomState[r.id] || { temp: 68, haunted: 0, blackout: 0 };

      // Base wallpaper
      ctx.fillStyle = r.wallpaper;
      ctx.fillRect(r.x, r.y, r.w, r.h);

      // Floorboards
      ctx.fillStyle = theme.floorWood;
      ctx.fillRect(r.x, r.y + r.h - 14, r.w, 14);

      // Two-tone lighting overlay: warm amber -> cool moonlight blue as haunted/chilled
      const chillFactor = Math.max(0, Math.min(1, (68 - rs.temp) / 30));
      const coolMix = Math.max(rs.haunted, chillFactor);

      if (rs.blackout > 0) {
        ctx.fillStyle = 'rgba(6, 10, 20, 0.72)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
      } else if (coolMix > 0.25) {
        ctx.fillStyle = theme.coldTint;
        ctx.fillRect(r.x, r.y, r.w, r.h);
      } else if (!r.isOutdoor) {
        ctx.fillStyle = theme.warmTint;
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }

      // Room divider wall
      ctx.strokeStyle = theme.wallOuter;
      ctx.lineWidth = 4;
      ctx.strokeRect(r.x, r.y, r.w, r.h);

      // Subtle room label
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = '600 11px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.name.toUpperCase(), r.x + 12, r.y + 18);
    }

    // Windows (with frost ferns when room is cold!)
    if (house.windows) {
      for (const w of house.windows) {
        const rs = state.roomState[w.room] || { temp: 68 };
        ctx.fillStyle = '#1b2c47';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#7e6655';
        ctx.lineWidth = 3;
        ctx.strokeRect(w.x, w.y, w.w, w.h);

        if (rs.temp < 52) {
          ctx.strokeStyle = 'rgba(195, 238, 255, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(w.x + 4, w.y + 4);
          ctx.lineTo(w.x + 20, w.y + 18);
          ctx.moveTo(w.x + w.w - 4, w.y + w.h - 4);
          ctx.lineTo(w.x + w.w - 22, w.y + w.h - 18);
          ctx.stroke();
        }
      }
    }

    // Stairs
    for (const s of house.stairs) {
      ctx.strokeStyle = 'rgba(245, 185, 99, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x - 16, s.y1);
      ctx.lineTo(s.x + 16, s.y2);
      ctx.stroke();
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const sx = s.x - 14 + t * 28;
        const sy = s.y1 + t * (s.y2 - s.y1);
        ctx.fillStyle = 'rgba(245, 185, 99, 0.45)';
        ctx.fillRect(sx - 8, sy, 16, 3);
      }
    }

    // Security Cameras (Penthouse)
    if (house.cameras) {
      for (const cam of house.cameras) {
        ctx.fillStyle = '#dce6f2';
        ctx.fillRect(cam.x - 6, cam.y - 4, 12, 8);
        if (state.cameraSurgeTimer <= 0) {
          const g = ctx.createLinearGradient(cam.x, cam.y, cam.x + cam.dir * cam.range, cam.y + 100);
          g.addColorStop(0, 'rgba(255, 92, 138, 0.24)');
          g.addColorStop(1, 'rgba(255, 92, 138, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(cam.x, cam.y);
          ctx.lineTo(cam.x + cam.dir * cam.range, cam.y + 30);
          ctx.lineTo(cam.x + cam.dir * cam.range, cam.y + 145);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Sage Safe Zones
    for (const sz of state.sageZones) {
      const grad = ctx.createRadialGradient(sz.x, sz.y, 6, sz.x, sz.y, 62);
      grad.addColorStop(0, 'rgba(184, 107, 255, 0.35)');
      grad.addColorStop(1, 'rgba(184, 107, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sz.x, sz.y, 62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Possessable Objects
    for (const obj of house.objects) {
      const isNear = state.nearObj === obj;
      const isPossessed = state.ghost && state.ghost.possessObj === obj;
      const isHidingInside = state.ghost && state.ghost.hidingInObj === obj;
      const jiggle = (isPossessed || isHidingInside) ? Math.sin(performance.now() * 0.04) * 2.5 : 0;

      ctx.save();
      ctx.translate(obj.x + jiggle, obj.y);

      ctx.fillStyle = isNear ? 'rgba(143, 227, 196, 0.22)' : 'rgba(255, 255, 255, 0.07)';
      ctx.strokeStyle = isNear ? '#8fe3c4' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = isNear ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(0, 0, obj.w, obj.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = '20px Segoe UI Emoji, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(obj.icon, obj.w / 2, obj.h / 2);

      // Tiny glowing eyes peeking out when possessing or hiding inside!
      if (isPossessed || isHidingInside) {
        ctx.fillStyle = '#8fe3c4';
        ctx.beginPath();
        ctx.arc(obj.w / 2 - 4, obj.h / 2 - 2, 2.2, 0, Math.PI * 2);
        ctx.arc(obj.w / 2 + 4, obj.h / 2 - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Family Members
    for (const m of state.family) {
      const room = m.getCurrentRoom();
      const rs = state.roomState[room.id] || { temp: 68 };
      m.draw(ctx, rs.temp);
    }

    // Ghost Player
    if (state.ghost) {
      state.ghost.draw(ctx);
    }

    // Particles (footprints, sparks, floating text)
    for (const p of state.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.kind === 'footprint') {
        ctx.fillStyle = `rgba(145, 220, 255, ${alpha * 0.65})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (p.kind === 'text') {
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        ctx.font = '700 13px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090d16';
        ctx.fillText(p.text, p.x + 1, p.y + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }
    }

    // Rain overlay
    if (theme.hasRain) {
      ctx.strokeStyle = 'rgba(170, 210, 255, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const r of state.rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 4, r.y + r.len);
      }
      ctx.stroke();
    }
  }

  // Input Listeners
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      triggerColdDraft();
    }
    if (e.code === 'KeyE') {
      if (state.nearObj) triggerPossessObject(state.nearObj);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('click', (e) => {
    if (state.mode !== 'DAY' && state.mode !== 'EXORCIST_CHASE') return;
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * canvas.height;

    // Click directly on a nearby object to possess it
    for (const obj of state.house.objects) {
      if (mx >= obj.x - 10 && mx <= obj.x + obj.w + 10 && my >= obj.y - 10 && my <= obj.y + obj.h + 10) {
        const d = Math.hypot(obj.x + obj.w / 2 - state.ghost.x, obj.y + obj.h / 2 - state.ghost.y);
        if (d <= 95 + state.upgrades.longReach * 20) {
          triggerPossessObject(obj);
          return;
        }
      }
    }
    if (state.nearObj) triggerPossessObject(state.nearObj);
  });

  // Buttons
  document.getElementById('btn-start-game').addEventListener('click', startCampaign);
  document.getElementById('btn-how-to').addEventListener('click', () => {
    screenHowto.classList.remove('hidden');
  });
  document.getElementById('btn-close-howto').addEventListener('click', () => {
    screenHowto.classList.add('hidden');
  });
  document.getElementById('btn-next-day').addEventListener('click', () => {
    const bonus = Object.values(state.mischiefUsed).reduce((a, b) => a + b, 0);
    startDay(state.day + 1, bonus);
  });
  document.getElementById('btn-back-menu').addEventListener('click', () => {
    screenEnding.classList.add('hidden');
    screenMenu.classList.remove('hidden');
    state.mode = 'MENU';
  });
  document.getElementById('btn-mute').addEventListener('click', (e) => {
    const m = window.SoundFX.toggleMute();
    e.target.textContent = m ? '🔇' : '🔊';
  });
  document.getElementById('btn-pause').addEventListener('click', () => {
    hud.classList.add('hidden');
    suspicionVignette.style.opacity = '0';
    screenMenu.classList.remove('hidden');
    state.mode = 'MENU';
  });

  // Main Animation Loop
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  renderHouseGrid();
  requestAnimationFrame(loop);
})();
