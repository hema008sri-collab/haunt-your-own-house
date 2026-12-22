// Ghost Player & Family AI Archetypes
window.GhostPlayer = class GhostPlayer {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.hiding = false;
    this.hidingInObj = null;
    this.possessAnimTimer = 0;
    this.possessObj = null;
    this.draftCooldown = 0;
    this.bobPhase = 0;
  }

  update(dt, keys, house, upgrades) {
    const baseSpeed = 215 + upgrades.silentDrift * 35;
    let dx = 0;
    let dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
    }

    const wantHide = Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
    this.hiding = wantHide;
    this.hidingInObj = null;

    if (this.hiding) {
      // Slip into nearest hideSpot furniture if close, otherwise flatten into shadow
      let best = null;
      let bestDist = 52 + upgrades.longReach * 14;
      for (const obj of house.objects) {
        if (!obj.hideSpot) continue;
        const cx = obj.x + obj.w / 2;
        const cy = obj.y + obj.h / 2;
        const d = Math.hypot(cx - this.x, cy - this.y);
        if (d < bestDist) {
          bestDist = d;
          best = obj;
        }
      }
      if (best) {
        this.hidingInObj = best;
        // Gently pull toward furniture center
        this.x += ((best.x + best.w / 2) - this.x) * Math.min(1, dt * 10);
        this.y += ((best.y + best.h / 2) - this.y) * Math.min(1, dt * 10);
      }
      this.vx = 0;
      this.vy = 0;
    } else {
      this.vx = dx * baseSpeed;
      this.vy = dy * baseSpeed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }

    // Clamp to house bounds with slight margin
    const b = house.bounds;
    this.x = Math.max(b.x + 18, Math.min(b.x + b.w - 18, this.x));
    this.y = Math.max(b.y + 24, Math.min(b.y + b.h - 18, this.y));

    if (this.draftCooldown > 0) this.draftCooldown -= dt;
    if (this.possessAnimTimer > 0) {
      this.possessAnimTimer -= dt;
      if (this.possessAnimTimer <= 0) this.possessObj = null;
    }
    this.bobPhase += dt * 3.4;
  }

  isMoving() {
    return !this.hiding && (Math.abs(this.vx) > 8 || Math.abs(this.vy) > 8);
  }

  draw(ctx) {
    if (this.hidingInObj) {
      // Glowing eyes peeking out of the furniture are drawn on the object itself
      return;
    }

    const bob = Math.sin(this.bobPhase) * 4;
    ctx.save();
    ctx.translate(this.x, this.y + (this.hiding ? 10 : bob));

    if (this.hiding) {
      // Flattened into a soft shadow on the floor
      ctx.fillStyle = 'rgba(12, 22, 34, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle half-closed eyes
      ctx.fillStyle = 'rgba(143, 227, 196, 0.55)';
      ctx.fillRect(-6, 6, 4, 2);
      ctx.fillRect(2, 6, 4, 2);
      ctx.restore();
      return;
    }

    // Soft outer spectral glow
    const grad = ctx.createRadialGradient(0, -4, 4, 0, -4, 34);
    grad.addColorStop(0, 'rgba(165, 243, 215, 0.55)');
    grad.addColorStop(0.6, 'rgba(143, 227, 196, 0.18)');
    grad.addColorStop(1, 'rgba(143, 227, 196, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -4, 34, 0, Math.PI * 2);
    ctx.fill();

    // Translucent sage-green/white silhouette
    ctx.fillStyle = 'rgba(205, 250, 232, 0.78)';
    ctx.beginPath();
    ctx.arc(0, -10, 14, Math.PI, 0);
    ctx.lineTo(15, 14);
    // Wavy ghost hem
    ctx.quadraticCurveTo(9, 19, 4, 14);
    ctx.quadraticCurveTo(0, 19, -5, 14);
    ctx.quadraticCurveTo(-10, 19, -15, 14);
    ctx.closePath();
    ctx.fill();

    // Expressive floating eyes
    const eyeOffsetX = this.facing * 3;
    ctx.fillStyle = '#183036';
    ctx.beginPath();
    ctx.ellipse(-4 + eyeOffsetX, -10, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(4 + eyeOffsetX, -10, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny grumpy-polite brow line
    ctx.strokeStyle = '#183036';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7 + eyeOffsetX, -15);
    ctx.lineTo(-2 + eyeOffsetX, -13.5);
    ctx.moveTo(7 + eyeOffsetX, -15);
    ctx.lineTo(2 + eyeOffsetX, -13.5);
    ctx.stroke();

    ctx.restore();
  }
};

window.FamilyMember = class FamilyMember {
  constructor(config, house) {
    this.id = config.id;
    this.name = config.name;
    this.role = config.role; // 'dad' | 'mom' | 'teen' | 'toddler' | 'ghost_hunter' | 'exorcist'
    this.color = config.color;
    this.fearless = Boolean(config.fearless);
    this.nerves = 0; // 0..100
    this.house = house;

    // Start in a valid room on floor 0 or 1
    const startRoom = house.rooms[config.startRoomIdx % house.rooms.length];
    this.floor = startRoom.floor;
    this.x = startRoom.x + startRoom.w * 0.5;
    this.y = this.getFloorStandY(this.floor);
    this.dir = Math.random() < 0.5 ? 1 : -1;

    this.targetX = this.x;
    this.targetFloor = this.floor;
    this.waitTimer = 1 + Math.random() * 2;
    this.baseSpeed = config.speed || 58;
    this.alertTimer = 0;
    this.glanceTimer = 0;
    this.breathTimer = 0;
    this.filming = false; // Teen vlog camera active
    this.filmTimer = 0;
    this.spookText = '';
    this.spookTextTimer = 0;
    this.pointingAtGhost = false;
    this.ritualTimer = 0; // For Exorcist on Day 7
    this.sageCooldown = 4 + Math.random() * 5;
    this.fuseCooldown = 8 + Math.random() * 6;
  }

  getFloorStandY(floorLevel) {
    const fl = this.house.floors.find((f) => f.level === floorLevel) || this.house.floors[0];
    return fl.y + fl.h - 26;
  }

  getCurrentRoom() {
    for (const r of this.house.rooms) {
      if (this.x >= r.x && this.x <= r.x + r.w && this.y >= r.y && this.y <= r.y + r.h) {
        return r;
      }
    }
    return this.house.rooms[0];
  }

  pickNewTarget() {
    const r = this.house.rooms[Math.floor(Math.random() * this.house.rooms.length)];
    this.targetFloor = r.floor;
    this.targetX = r.x + 40 + Math.random() * Math.max(40, r.w - 80);
    this.waitTimer = 1.6 + Math.random() * 2.8;
  }

  reactToHaunt(haunt, fearGain, roomTemp) {
    if (this.fearless) {
      // Toddler/Dog is fearless—giggles!
      this.spookText = Math.random() < 0.5 ? 'Giggle! 🐾' : 'Ooh! *wags*';
      this.spookTextTimer = 2.0;
      return;
    }

    this.nerves = Math.min(100, this.nerves + fearGain);
    this.alertTimer = 2.6;
    this.glanceTimer = 1.6;

    // Role-specific triggers
    if (this.role === 'teen') {
      this.filming = true;
      this.filmTimer = 4.5;
      this.spookText = 'Wait—is that on camera?! 📱';
    } else if (this.role === 'mom') {
      this.spookText = roomTemp < 45 ? 'Brrr... so cold!' : 'Did you hear that?';
    } else if (this.role === 'dad') {
      this.spookText = 'Must be the wiring...';
    } else {
      this.spookText = 'Whoa! EMF spike!';
    }
    this.spookTextTimer = 2.4;
  }

  update(dt, game) {
    if (this.spookTextTimer > 0) this.spookTextTimer -= dt;
    if (this.alertTimer > 0) this.alertTimer -= dt;
    if (this.glanceTimer > 0) this.glanceTimer -= dt;
    this.breathTimer += dt;

    // Teen filming timer
    if (this.role === 'teen') {
      if (this.filmTimer > 0) {
        this.filmTimer -= dt;
        if (this.filmTimer <= 0) this.filming = false;
      } else if (Math.random() < dt * 0.08 && game.day >= 2) {
        this.filming = true;
        this.filmTimer = 3.5;
      }
    }

    // Mom lights scented sage safe zones (Days 2+)
    if (this.role === 'mom' && game.day >= 2) {
      this.sageCooldown -= dt;
      if (this.sageCooldown <= 0 && (this.nerves > 18 || this.alertTimer > 0)) {
        this.sageCooldown = 14 + Math.random() * 6;
        const room = this.getCurrentRoom();
        game.spawnSageZone(this.x, this.y - 16, room.id);
        this.spookText = 'Lighting sage for peace... 🌿';
        this.spookTextTimer = 2.0;
      }
    }

    // Dad checks fuses / calls electrician (Days 3+)
    if (this.role === 'dad' && game.day >= 3) {
      this.fuseCooldown -= dt;
      if (this.fuseCooldown <= 0 && this.alertTimer > 0) {
        this.fuseCooldown = 18;
        this.spookText = 'Checking the fuses! 🔧';
        this.spookTextTimer = 2.0;
      }
    }

    // Toddler/Dog points at hiding ghost if nearby!
    this.pointingAtGhost = false;
    if (this.fearless) {
      const d = Math.hypot(game.ghost.x - this.x, game.ghost.y - this.y);
      if (d < 130 && game.ghost.hiding) {
        this.pointingAtGhost = true;
        this.dir = game.ghost.x >= this.x ? 1 : -1;
        this.spookText = 'Look! Right there! 👉';
        this.spookTextTimer = 1.0;
      }
    }

    // Exorcist ritual timer on Day 7
    if (this.role === 'exorcist') {
      this.ritualTimer += dt;
    }

    // Movement & Floor navigation via stairs
    const speedMult = this.nerves > 60 ? 1.42 : this.nerves > 30 ? 1.18 : 1.0;
    const speed = this.baseSpeed * speedMult;

    if (this.floor !== this.targetFloor && this.house.stairs.length > 0) {
      // Find nearest stair connecting current floor
      let stair = this.house.stairs[0];
      let bestDist = Infinity;
      for (const s of this.house.stairs) {
        const d = Math.abs(this.x - s.x);
        if (d < bestDist) {
          bestDist = d;
          stair = s;
        }
      }
      if (Math.abs(this.x - stair.x) > 8) {
        this.dir = stair.x > this.x ? 1 : -1;
        this.x += this.dir * speed * dt;
      } else {
        this.floor = this.targetFloor;
        this.y = this.getFloorStandY(this.floor);
      }
    } else if (Math.abs(this.x - this.targetX) > 8) {
      this.dir = this.targetX > this.x ? 1 : -1;
      this.x += this.dir * speed * dt;
    } else {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        this.pickNewTarget();
      }
    }

    // Keep Y snapped to floor
    this.y = this.getFloorStandY(this.floor);
  }

  getVisionRange() {
    if (this.fearless) return 120;
    if (this.role === 'teen' && this.filming) return 220;
    if (this.role === 'exorcist' || this.role === 'ghost_hunter') return 210;
    return 165;
  }

  canSeeGhost(ghost, roomDark) {
    if (ghost.hiding && !this.pointingAtGhost) return false;
    const dx = ghost.x - this.x;
    const dy = ghost.y - (this.y - 26);
    if (Math.abs(dy) > 90) return false;
    const facingMatch = (this.dir > 0 && dx > -15) || (this.dir < 0 && dx < 15);
    if (!facingMatch) return false;
    const range = roomDark ? this.getVisionRange() * 0.6 : this.getVisionRange();
    return Math.abs(dx) <= range;
  }

  draw(ctx, roomTemp) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Nervous shiver when Nerves high or room is cold
    const shiver = (this.nerves > 50 || roomTemp < 42) ? Math.sin(this.breathTimer * 28) * 1.4 : 0;
    ctx.translate(shiver, 0);

    // Vision / Phone Camera Cone
    const range = this.getVisionRange();
    const coneGrad = ctx.createLinearGradient(0, -28, this.dir * range, -28);
    if (this.role === 'teen' && this.filming) {
      coneGrad.addColorStop(0, 'rgba(255, 85, 115, 0.30)');
      coneGrad.addColorStop(1, 'rgba(255, 85, 115, 0.0)');
    } else if (this.role === 'exorcist') {
      coneGrad.addColorStop(0, 'rgba(184, 107, 255, 0.30)');
      coneGrad.addColorStop(1, 'rgba(184, 107, 255, 0.0)');
    } else {
      coneGrad.addColorStop(0, 'rgba(255, 224, 150, 0.16)');
      coneGrad.addColorStop(1, 'rgba(255, 224, 150, 0.0)');
    }
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(this.dir * range, -62);
    ctx.lineTo(this.dir * range, 6);
    ctx.closePath();
    ctx.fill();

    // Body (stylized illustrated dollhouse silhouette)
    const h = this.role === 'toddler' ? 28 : 44;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(-10, -h, 20, h, 7);
    ctx.fill();

    // Head
    const headY = -h - 9;
    ctx.fillStyle = '#f2cfb6';
    ctx.beginPath();
    ctx.arc(0, headY, this.role === 'toddler' ? 8 : 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (glancing nervously if alert)
    const lookDir = this.glanceTimer > 0 && Math.floor(this.breathTimer * 4) % 2 === 0 ? -this.dir : this.dir;
    ctx.fillStyle = '#1b2230';
    ctx.beginPath();
    ctx.arc(lookDir * 3.5, headY - 1, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Role prop (mug / sage / phone / EMF / bell)
    if (this.role === 'teen' && this.filming) {
      ctx.fillStyle = '#222a38';
      ctx.fillRect(this.dir * 9, -34, 6, 10);
      // Red recording dot
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(this.dir * 12, -32, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.role === 'dad') {
      // Tea mug clutched tighter when nervous
      ctx.fillStyle = '#e7edf2';
      ctx.fillRect(this.dir * 8, -28, 6, 7);
    } else if (this.role === 'exorcist') {
      // Brass bell
      ctx.fillStyle = '#f5b963';
      ctx.beginPath();
      ctx.arc(this.dir * 11, -28, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diegetic visible breath fog when room temperature drops
    if (roomTemp < 50) {
      const puff = (this.breathTimer * 1.4) % 1;
      ctx.fillStyle = `rgba(215, 240, 255, ${(1 - puff) * 0.55})`;
      ctx.beginPath();
      ctx.arc(this.dir * (10 + puff * 18), headY + 2 - puff * 6, 3 + puff * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diegetic speech / reaction bubble
    if (this.spookTextTimer > 0 && this.spookText) {
      ctx.font = '600 11px Segoe UI, sans-serif';
      const w = ctx.measureText(this.spookText).width + 14;
      ctx.fillStyle = 'rgba(13, 20, 34, 0.88)';
      ctx.beginPath();
      ctx.roundRect(-w / 2, headY - 34, w, 20, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 210, 220, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#edf4f7';
      ctx.textAlign = 'center';
      ctx.fillText(this.spookText, 0, headY - 20);
    }

    // Subtle Nerves indicator dot above head if > 0
    if (!this.fearless && this.nerves > 0) {
      ctx.fillStyle = 'rgba(11, 16, 27, 0.75)';
      ctx.fillRect(-14, headY - 17, 28, 4);
      ctx.fillStyle = this.nerves >= 80 ? '#7cb8ff' : '#8fe3c4';
      ctx.fillRect(-14, headY - 17, 28 * (this.nerves / 100), 4);
    }

    ctx.restore();
  }
};
