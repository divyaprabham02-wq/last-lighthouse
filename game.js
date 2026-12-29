(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const startScreen = document.getElementById('start-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const gameoverScreen = document.getElementById('gameover-screen');
  const startButton = document.getElementById('start-button');
  const restartButton = document.getElementById('restart-button');
  const victoryRestart = document.getElementById('victory-restart');
  const victoryMenu = document.getElementById('victory-menu');
  const gameoverMenu = document.getElementById('gameover-menu');
  const instructionsButton = document.getElementById('instructions-button');
  const levelsButton = document.getElementById('levels-button');
  const exitButton = document.getElementById('exit-button');
  const returnButton = document.getElementById('return-button');
  const mainMenu = document.getElementById('main-menu');
  const instructionsPanel = document.getElementById('instructions-panel');
  const levelsPanel = document.getElementById('levels-panel');
  const exitPanel = document.getElementById('exit-panel');
  const menuPanels = [instructionsPanel, levelsPanel, exitPanel];
  const messageEl = document.getElementById('message');
  const healthFill = document.getElementById('health-fill');
  const lightFill = document.getElementById('light-fill');
  const fuelCount = document.getElementById('fuel-count');
  const fuelIcons = [...document.querySelectorAll('#fuel-icons i')];
  const objective = document.getElementById('objective');
  const phaseLabel = document.getElementById('phase-label');
  const crosshair = document.getElementById('crosshair');
  const hudLevel = document.getElementById('hud-level');
  const hudTime = document.getElementById('hud-time');
  const hudScore = document.getElementById('hud-score');
  const hudHealthValue = document.getElementById('hud-health-value');
  const hudEnergyValue = document.getElementById('hud-energy-value');

  let w = 0, h = 0, dpr = 1, running = false, lastTime = 0;
  let keys = {}, mouse = { x: 0, y: 0, down: false };
  let player, enemies = [], pickups = [], particles = [], ripples = [];
  let shadowFigures = [];
  let fuel = 0, health = 100, beamCharge = 100, elapsed = 0, messageTimer = 0;
  let lighthouse = { x: 0, y: 0 };
  const switchObject = { x: 78, y: 112, radius: 48 };
  const rechargeStation = { x: -95, y: 145, radius: 52 };
  const repairSwitches = [
    { x: -220, y: -35, radius: 42, repaired: false },
    { x: 245, y: 95, radius: 42, repaired: false }
  ];
  const emergencySwitches = [
    { x: 165, y: -190, radius: 44, activated: false, cooldown: 0 },
    { x: -180, y: 190, radius: 44, activated: false, cooldown: 0 }
  ];
  let rechargeActive = false;
  let switchState = false;
  let beamKeyboardAngle = 0;
  let interactionCooldown = 0;
  let beamOverheated = false;
  let beamSurvivalTime = 0;
  let repairCompleted = false;
  const FIRST_LEVEL_DURATION = 90;
  const STORM_CHALLENGE_DURATION = 120;
  const SUNRISE_DURATION = 75;
  let powerInterruption = { active: false, remaining: 0, nextAt: 24 };
  let emergencyPowerRemaining = 0;
  let camera = { x: 0, y: 0 };
  let spawnTimer = 0, nextPickupId = 0;
  let worldSeed = 1;
  let selectedLevel = 'easy';
  let unlockedLevel = 1;
  let storm = { flash: 0, nextFlash: 7, rainSeed: 0 };
  let combinedThreatLevel = 0;
  let hazardsActive = true;
  let sunrisePhase = false;
  let sunriseProgress = 0;
  let playerScore = 0;
  const controlSwitches = [
    { x: 110, y: -145, radius: 38, label: 'A', active: false },
    { x: -135, y: -120, radius: 38, label: 'B', active: false },
    { x: 195, y: 155, radius: 38, label: 'C', active: false }
  ];
  let controlSequence = [];
  const requiredControlSequence = ['A', 'C', 'B'];
  let levelConfig = {
    easy: { label: 'FIRST WATCH', spawnDelay: 6.2, enemySpeed: .78, damage: 12, stormDuration: 90, sunriseDuration: 45 },
    normal: { label: 'BLACK SEA', spawnDelay: 5.2, enemySpeed: 1, damage: 16, stormDuration: 120, sunriseDuration: 75 },
    hard: { label: 'NO LIGHT', spawnDelay: 3.4, enemySpeed: 1.28, damage: 22, stormDuration: 135, sunriseDuration: 90 },
    nightmare: { label: 'DEEP CURRENT', spawnDelay: 2.6, enemySpeed: 1.55, damage: 26, stormDuration: 150, sunriseDuration: 105 },
    final: { label: 'THE LAST DAWN', spawnDelay: 1.9, enemySpeed: 1.82, damage: 30, stormDuration: 165, sunriseDuration: 120 }
  };

  const levelOrder = ['easy', 'normal', 'hard', 'nightmare', 'final'];
  try {
    unlockedLevel = Math.max(1, Math.min(5, Number(localStorage.getItem('last-lighthouse-unlocked')) || 1));
  } catch (_) {}

  document.body.classList.add('menu-open');

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function reset() {
    lighthouse = { x: 0, y: 0 };
    player = {
      x: 180, y: 70, radius: 13, angle: 0, speed: 155, invincible: 0,
      moving: false, facing: 1, walkTime: 0, bob: 0, lean: 0
    };
    enemies = [];
    shadowFigures = [];
    pickups = [];
    particles = [];
    ripples = [];
    fuel = 0;
    health = 100;
    beamCharge = 100;
    elapsed = 0;
    spawnTimer = 4;
    nextPickupId = 0;
    worldSeed = Math.random() * 100;
    switchState = false;
    rechargeActive = false;
    beamKeyboardAngle = 0;
    interactionCooldown = 0;
    beamOverheated = false;
    beamSurvivalTime = 0;
    repairCompleted = false;
    powerInterruption = { active: false, remaining: 0, nextAt: 24 + Math.random() * 18 };
    emergencyPowerRemaining = 0;
    emergencySwitches.forEach(item => { item.activated = false; item.cooldown = 0; });
    storm = { flash: 0, nextFlash: 7 + Math.random() * 9, rainSeed: Math.random() * 1000 };
    combinedThreatLevel = 0;
    hazardsActive = true;
    sunrisePhase = false;
    sunriseProgress = 0;
    playerScore = 0;
    controlSequence = [];
    controlSwitches.forEach(item => item.active = false);
    repairSwitches.forEach(repair => repair.repaired = false);
    const spots = [
      { x: -360, y: -210 }, { x: 330, y: -250 }, { x: 390, y: 260 },
      { x: -250, y: 330 }
    ];
    spots.forEach((p, i) => pickups.push({ ...p, id: i, phase: i * 1.7 }));
    camera.x = player.x;
    camera.y = player.y;
    updateHud();
  }

  function start() {
    reset();
    running = true;
    document.body.classList.remove('menu-open');
    document.getElementById('game-shell').classList.add('playing');
    startScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    crosshair.style.display = 'block';
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function end(win) {
    running = false;
    document.body.classList.remove('menu-open');
    document.getElementById('game-shell').classList.remove('playing');
    crosshair.style.display = 'none';
    if (win) {
      const levelIndex = levelOrder.indexOf(selectedLevel);
      if (levelIndex + 1 < levelOrder.length) {
        unlockedLevel = Math.max(unlockedLevel, levelIndex + 2);
        try { localStorage.setItem('last-lighthouse-unlocked', String(unlockedLevel)); } catch (_) {}
      }
    }
    if (win) {
      victoryScreen.classList.remove('hidden');
      gameoverScreen.classList.add('hidden');
    } else {
      gameoverScreen.classList.remove('hidden');
      victoryScreen.classList.add('hidden');
      document.getElementById('end-copy').textContent =
        'The beam went dark. The lighthouse continues to turn, alone, while the sea waits beneath the storm.';
    }
  }

  function showMessage(text, duration = 2.2) {
    messageEl.textContent = text;
    messageEl.classList.add('show');
    messageTimer = duration;
  }

  let audioContext = null;
  let audioMaster = null;
  let ambientGain = null;
  let ambientNodes = [];

  function ensureAudio() {
    if (audioContext) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext = new AudioCtx();
    audioMaster = audioContext.createGain();
    audioMaster.gain.value = .28;
    audioMaster.connect(audioContext.destination);
    ambientGain = audioContext.createGain();
    ambientGain.gain.value = .16;
    ambientGain.connect(audioMaster);

    const oceanBuffer = createNoiseBuffer(3);
    const oceanSource = audioContext.createBufferSource();
    oceanSource.buffer = oceanBuffer;
    oceanSource.loop = true;
    const oceanFilter = audioContext.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 420;
    const oceanGain = audioContext.createGain();
    oceanGain.gain.value = .75;
    oceanSource.connect(oceanFilter).connect(oceanGain).connect(ambientGain);
    oceanSource.start();

    const windSource = audioContext.createBufferSource();
    windSource.buffer = createNoiseBuffer(2);
    windSource.loop = true;
    const windFilter = audioContext.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 780;
    windFilter.Q.value = .55;
    const windGain = audioContext.createGain();
    windGain.gain.value = .16;
    windSource.connect(windFilter).connect(windGain).connect(ambientGain);
    windSource.start();
    ambientNodes.push(oceanSource, windSource);
  }

  function createNoiseBuffer(seconds) {
    const length = audioContext.sampleRate * seconds;
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + .02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  function playTone(frequency, duration, type = 'sine', volume = .12, slideTo = frequency) {
    ensureAudio();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), audioContext.currentTime + duration);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioMaster);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function playLightningSound() {
    ensureAudio();
    if (!audioContext) return;
    const source = audioContext.createBufferSource();
    source.buffer = createNoiseBuffer(.8);
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(.32, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .8);
    source.connect(filter).connect(gain).connect(audioMaster);
    source.start();
  }

  function playInteractionSound(success = true) {
    playTone(success ? 520 : 170, .16, 'square', .07, success ? 760 : 90);
  }

  function updateHud() {
    healthFill.style.width = `${Math.max(0, health)}%`;
    lightFill.style.width = `${Math.max(0, beamCharge)}%`;
    lightFill.style.background = beamOverheated ? '#bd3d35' : '';
    hudHealthValue.textContent = String(Math.max(0, Math.ceil(health)));
    hudEnergyValue.textContent = String(Math.max(0, Math.ceil(beamCharge)));
    hudLevel.textContent = String(levelOrder.indexOf(selectedLevel) + 1).padStart(2, '0');
    hudTime.textContent = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}`;
    hudScore.textContent = String(Math.floor(playerScore)).padStart(6, '0');
    fuelCount.textContent = `${fuel} / 3 FUEL CELLS`;
    fuelIcons.forEach((el, i) => el.classList.toggle('filled', i < fuel));
    objective.textContent = sunrisePhase
      ? `HOLD THE BEAM UNTIL SUNRISE — ${Math.max(0, Math.ceil(levelConfig[selectedLevel].sunriseDuration - sunriseProgress))}s`
      : controlSequence.length < requiredControlSequence.length
      ? `CONTROL SEQUENCE ${controlSequence.length + 1}/3 — NEXT: ${requiredControlSequence[controlSequence.length]}`
      : powerInterruption.active
      ? `REPAIR REQUIRED — ${Math.max(0, Math.ceil(powerInterruption.remaining))}s`
      : switchState
      ? `${repairCompleted ? 'POWER STABLE' : 'REPAIR REQUIRED'} · STORM ${Math.max(0, Math.ceil(levelConfig[selectedLevel].stormDuration - beamSurvivalTime))}s`
      : 'ACTIVATE THE LIGHTHOUSE SWITCH';
  }

  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function spawnEnemy() {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.max(w, h) * .55 + 80;
    enemies.push({
      x: player.x + Math.cos(angle) * radius,
      y: player.y + Math.sin(angle) * radius,
      radius: 18,
      speed: (38 + Math.random() * 24) * levelConfig[selectedLevel].enemySpeed,
      phase: Math.random() * 10,
      health: 2
    });
  }

  function spawnShadowFigure(index) {
    if (shadowFigures[index]) return;
    const radius = Math.max(w, h) * .72;
    const directions = [-Math.PI * .22, Math.PI * .78, Math.PI * .08, -Math.PI * .72, Math.PI * 1.25];
    const direction = directions[index % directions.length] + (Math.random() - .5) * .28;
    const speedValues = [17, 29, 24, 34, 39];
    const pulseSpeeds = [1.2, 2.1, 1.55, 2.8, 3.2];
    shadowFigures[index] = {
      x: lighthouse.x + Math.cos(direction) * radius,
      y: lighthouse.y + Math.sin(direction) * radius,
      radius: 24,
      speed: speedValues[index % speedValues.length] * (.88 + Math.random() * .24),
      phase: index * 2.4,
      health: 99,
      type: 'shadow',
      visible: false,
      label: ['NORTHWEST', 'SOUTHEAST', 'NORTH', 'WEST', 'EAST'][index % 5],
      difficulty: index >= 2 ? 'FAST' : 'ADVANCED',
      swayAmount: 12 + Math.random() * 18,
      swaySpeed: pulseSpeeds[index % pulseSpeeds.length],
      directionChange: 1.5 + Math.random() * 3,
      nextDirectionChange: 2 + Math.random() * 4
    };
  }

  function update(dt) {
    elapsed += dt;
    playerScore += dt * (sunrisePhase ? 18 : 10);
    combinedThreatLevel = Math.min(1, elapsed / FIRST_LEVEL_DURATION);
    storm.flash = Math.max(0, storm.flash - dt);
    storm.nextFlash -= dt;
    if (storm.nextFlash <= 0) {
      storm.flash = .16 + Math.random() * .12;
      storm.nextFlash = 8 + Math.random() * 16;
      playLightningSound();
    }
    player.invincible = Math.max(0, player.invincible - dt);
    interactionCooldown = Math.max(0, interactionCooldown - dt);
    if (switchState && elapsed >= powerInterruption.nextAt && !powerInterruption.active) {
      powerInterruption.active = true;
      powerInterruption.remaining = 4 + combinedThreatLevel * 3 + Math.random() * 3;
      powerInterruption.nextAt = elapsed + 22 + Math.random() * 25;
      showMessage('POWER INTERRUPTION — LIGHTHOUSE DIMMING', 2.4);
    }
    if (powerInterruption.active) {
      powerInterruption.remaining -= dt;
      if (powerInterruption.remaining <= 0) {
        powerInterruption.active = false;
        showMessage('POWER RESTORED — BEAM STABILIZED', 2);
      }

      if (switchState && !repairCompleted && powerInterruption.active) {
        showMessage('REPAIR THE LIGHTHOUSE BEFORE THE BEAM FAILS', .55);
      }
    }

    repairSwitches.forEach(repair => {
      if (repair.repaired) repair.repaired = Math.max(0, repair.repaired - dt);
    });
    emergencySwitches.forEach(item => {
      item.cooldown = Math.max(0, item.cooldown - dt);
      if (item.activated) item.activated = Math.max(0, item.activated - dt);
    });
    emergencyPowerRemaining = Math.max(0, emergencyPowerRemaining - dt);
    if (messageTimer > 0) {
      messageTimer -= dt;
      if (messageTimer <= 0) messageEl.classList.remove('show');
    }

    let dx = 0, dy = 0;
    if (keys.w || keys.arrowup) dy -= 1;
    if (keys.s || keys.arrowdown) dy += 1;
    if (keys.a || keys.arrowleft) dx -= 1;
    if (keys.d || keys.arrowright) dx += 1;
    player.moving = Boolean(dx || dy);
    if (player.moving) {
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
      player.x += dx * player.speed * dt;
      player.y += dy * player.speed * dt;

      const worldLimit = 430;
      player.x = Math.max(-worldLimit, Math.min(worldLimit, player.x));
      player.y = Math.max(-worldLimit, Math.min(worldLimit, player.y));
      const lighthouseDistance = distance(player, lighthouse);
      if (lighthouseDistance < 55) {
        const pushAngle = lighthouseDistance > 0
          ? Math.atan2(player.y - lighthouse.y, player.x - lighthouse.x)
          : 0;
        player.x = lighthouse.x + Math.cos(pushAngle) * 55;
        player.y = lighthouse.y + Math.sin(pushAngle) * 55;
      }
      player.walkTime += dt * 11;
      player.lean += (dx * .12 - player.lean) * Math.min(1, dt * 9);
      player.bob += dt * 15;
      if (Math.abs(dx) > .05) player.facing = dx > 0 ? 1 : -1;
    } else {
      player.walkTime += dt * 2;
      player.lean += (0 - player.lean) * Math.min(1, dt * 10);
      player.bob += dt * 2;
    }

    const worldMouseX = mouse.x + camera.x - w / 2;
    const worldMouseY = mouse.y + camera.y - h / 2;
    const mouseIsActive = Math.abs(mouse.x - w / 2) > 8 || Math.abs(mouse.y - h / 2) > 8;
    if (mouseIsActive) {
      player.angle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
      beamKeyboardAngle = player.angle;
    }
    const rotation = (keys.e ? 1 : 0) - (keys.q ? 1 : 0);
    if (rotation) {
      beamKeyboardAngle += rotation * dt * 2.7;
      player.angle = beamKeyboardAngle;
    }
    const beamRequested = mouse.down || keys[' '];
    if (switchState && !beamRequested && beamSurvivalTime > 0) {
      showMessage('BEAM IS OFF — SURVIVAL TIMER PAUSED', .6);
    }
    if (switchState && powerInterruption.active && beamSurvivalTime > 0) {
      showMessage('POWER LOST — STORM TIMER PAUSED', .6);
    }
    if (beamCharge <= 0) beamOverheated = true;
    if (beamCharge >= 35) beamOverheated = false;
    const emergencyActive = emergencyPowerRemaining > 0;
    const flashlight = beamRequested && (beamCharge > 0 || emergencyActive) && !beamOverheated;
    if (powerInterruption.active && !repairCompleted) {
      health = Math.max(0, health - dt * 1.5);
      updateHud();
    }
    if (flashlight) beamCharge = Math.max(0, beamCharge - dt * 7);
    else beamCharge = Math.min(100, beamCharge + dt * (beamOverheated ? 5 : 2));
    if (beamOverheated && beamRequested && messageTimer <= 0) showMessage('BEAM COOLING — RELEASE THE LIGHT', .45);

    const controlSequenceComplete = controlSequence.length === requiredControlSequence.length;
    const lighthousePowerStable = switchState && !powerInterruption.active && repairCompleted
      && controlSequenceComplete && beamCharge > 0;
    const stormDuration = levelConfig[selectedLevel].stormDuration;
    const sunriseDuration = levelConfig[selectedLevel].sunriseDuration;
    if (hazardsActive && lighthousePowerStable && flashlight) {
      beamSurvivalTime += dt;
      if (beamSurvivalTime >= stormDuration && !sunrisePhase) {
        sunrisePhase = true;
        sunriseProgress = 0;
        showMessage('STORM ENDED — HOLD THE RESTORED BEAM UNTIL SUNRISE', 3);
        playerScore += 500;
      }
    }

    if (sunrisePhase) {
      const sunrisePowerStable = switchState && repairCompleted && controlSequenceComplete
        && !powerInterruption.active && beamCharge > 0 && flashlight;
      if (sunrisePowerStable) {
        sunriseProgress += dt;
        if (sunriseProgress >= sunriseDuration) {
          playerScore += 1000;
          end(true);
        }
      } else if (sunriseProgress > 0) {
        showMessage('SUNRISE HOLD BROKEN — KEEP THE BEAM POWERED', .6);
      }
    }

    updateHud();

    if (keys.f && interactionCooldown <= 0 && distance(player, switchObject) < switchObject.radius) {
      interactionCooldown = .45;
      toggleSwitch();
    } else if (keys.f && interactionCooldown <= 0 && distance(player, rechargeStation) < rechargeStation.radius) {
      interactionCooldown = .45;
      activateRechargeStation();
    } else if (keys.f && interactionCooldown <= 0) {
      const control = controlSwitches.find(item => distance(player, item) < item.radius);
      if (control) {
        interactionCooldown = .45;
        activateControlSwitch(control);
      }
    } else if (keys.f && interactionCooldown <= 0) {
      const emergency = emergencySwitches.find(item => distance(player, item) < item.radius && item.cooldown <= 0);
      if (emergency) {
        interactionCooldown = .45;
        emergency.activated = 6;
        emergency.cooldown = 18;
        emergencyPowerRemaining = 6;
        beamCharge = Math.max(beamCharge, 35);
        beamOverheated = false;
        showMessage('EMERGENCY POWER — BEAM BOOST ACTIVE FOR 6s');
        for (let i = 0; i < 30; i++) {
          const angle = (i / 30) * Math.PI * 2;
          particles.push({
            x: emergency.x, y: emergency.y,
            vx: Math.cos(angle) * 85,
            vy: Math.sin(angle) * 85,
            life: 1,
            color: '#ffcf73'
          });
        }
      }
    } else if (keys.f && interactionCooldown <= 0) {
      const repair = repairSwitches.find(item => distance(player, item) < item.radius);
      if (repair) {
        interactionCooldown = .45;
        repair.repaired = 1.8;
        repairCompleted = true;
        powerInterruption.active = false;
        powerInterruption.remaining = 0;
        powerInterruption.nextAt = elapsed + 28 + Math.random() * 30;
        showMessage('REPAIR SWITCH ENGAGED — POWER RESTORED');
        for (let i = 0; i < 22; i++) {
          particles.push({
            x: repair.x, y: repair.y,
            vx: (Math.random() - .5) * 90,
            vy: (Math.random() - .5) * 90,
            life: .85,
            color: '#67d7dc'
          });
        }
      } else {
        interactionCooldown = .45;
        showMessage('NO SWITCH WITHIN REACH');
      }
    }

    const targetCameraX = player.x;
    const targetCameraY = player.y;
    camera.x += (targetCameraX - camera.x) * Math.min(1, dt * 5);
    camera.y += (targetCameraY - camera.y) * Math.min(1, dt * 5);

    spawnTimer -= dt;
    if (spawnTimer <= 0 && elapsed > 8) {
      spawnEnemy();
    spawnTimer = Math.max(1.2, levelConfig[selectedLevel].spawnDelay - elapsed * .025);
    }

    if (elapsed > 12) {
      spawnShadowFigure(0);
      if (elapsed > 18) spawnShadowFigure(1);
      if (elapsed > 28) spawnShadowFigure(2);
      if (elapsed > 38) spawnShadowFigure(3);
      if (elapsed > 52) spawnShadowFigure(4);
    }

    pickups.forEach(p => p.phase += dt);
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      if (distance(player, p) < 32) {
        fuel++;
        pickups.splice(i, 1);
        showMessage(fuel === 3 ? 'ALL CELLS RECOVERED — RETURN TO THE BEAM' : `FUEL CELL RECOVERED  ${fuel} / 3`);
        updateHud();
        for (let n = 0; n < 18; n++) particles.push({
          x: p.x, y: p.y, vx: (Math.random()-.5)*90, vy:(Math.random()-.5)*90,
          life:.8, color:'#e7a83f'
        });
      }
    }

    enemies.forEach(e => {
      const a = Math.atan2(player.y - e.y, player.x - e.x);
      e.phase += dt;
      e.x += Math.cos(a) * e.speed * dt;
      e.y += Math.sin(a) * e.speed * dt;
      const d = distance(e, player);
      if (d < e.radius + player.radius) {
        if (player.invincible <= 0) {
          health -= levelConfig[selectedLevel].damage;
          player.invincible = .65;
          showMessage('THE DARK TOUCHES YOU');
          updateHud();
          if (health <= 0) end(false);
        }
      }
      if (flashlight) {
        const rel = Math.atan2(e.y - player.y, e.x - player.x);
        let diff = Math.abs(Math.atan2(Math.sin(rel - player.angle), Math.cos(rel - player.angle)));
        if (diff < .38 && d < 340) {
          e.health -= dt * 3;
          if (e.health <= 0) {
            for (let n = 0; n < 12; n++) particles.push({
              x:e.x,y:e.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.7,color:'#6d7c82'
            });
          }
        }
      }
    });
    enemies = enemies.filter(e => e.health > 0);

    shadowFigures.forEach((shadowFigure, index) => {
      if (!shadowFigure) return;
      shadowFigure.phase += dt;
      const survivalPressure = 1 + Math.min(.55, elapsed / 180) + combinedThreatLevel * .22;
      const movingSpeed = shadowFigure.speed * survivalPressure;
      shadowFigure.nextDirectionChange -= dt;
      if (shadowFigure.nextDirectionChange <= 0) {
        shadowFigure.directionChange = (Math.random() - .5) * 1.5;
        shadowFigure.nextDirectionChange = 1.8 + Math.random() * 4.2;
      }
      const angle = Math.atan2(lighthouse.y - shadowFigure.y, lighthouse.x - shadowFigure.x)
        + shadowFigure.directionChange
        + Math.sin(shadowFigure.phase * shadowFigure.swaySpeed) * .16;
      const sway = Math.sin(shadowFigure.phase * shadowFigure.swaySpeed) * shadowFigure.swayAmount;
      shadowFigure.x += (Math.cos(angle) * movingSpeed + -Math.sin(angle) * sway * .12) * dt;
      shadowFigure.y += (Math.sin(angle) * movingSpeed + Math.cos(angle) * sway * .12) * dt;
      shadowFigure.visible = distance(shadowFigure, player) < 520;

      const fogPenalty = combinedThreatLevel * .18;
      shadowFigure.health += dt * fogPenalty * (shadowFigure.health < 99 ? 1 : 0);

      if (flashlight) {
        const beamAngleToShadow = Math.atan2(shadowFigure.y - player.y, shadowFigure.x - player.x);
        const beamDifference = Math.abs(Math.atan2(
          Math.sin(beamAngleToShadow - player.angle),
          Math.cos(beamAngleToShadow - player.angle)
        ));
        const shadowDistance = distance(shadowFigure, player);
        if (beamDifference < .34 && shadowDistance < 360) {
          shadowFigure.health -= dt * 8;
          shadowFigure.x += Math.cos(beamAngleToShadow) * dt * 9;
          shadowFigure.y += Math.sin(beamAngleToShadow) * dt * 9;
        }
      }

      if (distance(shadowFigure, lighthouse) < 48) {
        health = Math.max(0, health - dt * (index === 0 ? 5 : 7));
        updateHud();
        showMessage(`${shadowFigure.difficulty} SHADOW REACHES THE LIGHT`, .8);
        if (health <= 0) end(false);
      }
    });
    shadowFigures = shadowFigures.filter(shadowFigure => shadowFigure && shadowFigure.health > 0);

    particles.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    });
    particles = particles.filter(p => p.life > 0);
  }

  function toggleSwitch() {
    switchState = !switchState;
    showMessage(switchState ? 'SWITCH ACTIVATED — BEAM RESTORED' : 'SWITCH DEACTIVATED');
    playInteractionSound(switchState);
    if (!switchState) beamSurvivalTime = 0;
    for (let i = 0; i < 18; i++) {
      particles.push({
        x: switchObject.x, y: switchObject.y,
        vx: (Math.random() - .5) * 70, vy: (Math.random() - .5) * 70,
        life: .7, color: switchState ? '#e7a83f' : '#bd3d35'
      });
    }
  }

  function activateRechargeStation() {
    rechargeActive = true;
    beamCharge = 100;
    beamOverheated = false;
    showMessage('RECHARGE COMPLETE — LIGHTHOUSE ENERGY RESTORED');
    playInteractionSound(true);
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      particles.push({
        x: rechargeStation.x + Math.cos(angle) * 18,
        y: rechargeStation.y + Math.sin(angle) * 18,
        vx: Math.cos(angle) * 55,
        vy: Math.sin(angle) * 55,
        life: .9,
        color: '#67d7dc'
      });
    }

    function activateControlSwitch(control) {
      const expected = requiredControlSequence[controlSequence.length];
      if (control.label === expected) {
        control.active = true;
        controlSequence.push(control.label);
        playInteractionSound(true);
        showMessage(controlSequence.length === 3
          ? 'CONTROL SEQUENCE COMPLETE — FINAL SYSTEMS ONLINE'
          : `CONTROL ${control.label} ACCEPTED — NEXT ${requiredControlSequence[controlSequence.length]}`);
      } else {
        controlSequence = [];
        controlSwitches.forEach(item => item.active = false);
        showMessage(`SEQUENCE RESET — BEGIN WITH ${requiredControlSequence[0]}`);
        playInteractionSound(false);
      }
    }
  }

  function worldToScreen(x, y) {
    return { x: x - camera.x + w / 2, y: y - camera.y + h / 2 };
  }

  function drawOcean(time) {
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#02050a');
    ocean.addColorStop(.55, combinedThreatLevel > .5 ? '#031016' : '#061219');
    ocean.addColorStop(1, '#010407');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(92,128,139,.09)';
    ctx.lineWidth = 1;
    const t = time * .00035;
    for (let row = 0; row < 18; row++) {
      const y = h * .08 + row * h * .054;
      ctx.beginPath();
      for (let x = -40; x <= w + 40; x += 24) {
        const swell = Math.sin(x * .011 + row * .72 + t * 1.7) * (5 + row * .26);
        const chop = Math.sin(x * .043 - t * 2.4 + row) * (2 + row * .08);
        const wave = swell + chop;
        if (x === -40) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(133,163,170,.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const y = h * .18 + i * h * .082;
      const offset = (time * (.018 + i % 3 * .004) + i * 91) % 420;
      ctx.beginPath();
      ctx.moveTo(-100 + offset, y);
      ctx.bezierCurveTo(w * .18 + offset, y - 18, w * .55 + offset, y + 16, w + 180 + offset, y - 8);
      ctx.stroke();
    }

    const islandX = w / 2 + lighthouse.x - camera.x;
    const islandY = h / 2 + lighthouse.y - camera.y;
    const glow = ctx.createRadialGradient(islandX, islandY, 120, islandX, islandY, 470);
    glow.addColorStop(0, 'rgba(231,168,63,.045)');
    glow.addColorStop(1, 'rgba(231,168,63,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(islandX, islandY, 470, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAtmosphericScene(time) {
    const t = time * 0.001;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#010205');
    sky.addColorStop(.44, '#060c12');
    sky.addColorStop(.68, '#0b141a');
    sky.addColorStop(1, '#020406');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const moonX = w * .78;
    const moonY = h * .18;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, h * .22);
    moonGlow.addColorStop(0, 'rgba(218,226,222,.12)');
    moonGlow.addColorStop(.35, 'rgba(147,168,173,.035)');
    moonGlow.addColorStop(1, 'rgba(147,168,173,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = .16;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 193 + t * (4 + i % 3)) % (w + 360)) - 180;
      const y = h * (.10 + (i % 4) * .085);
      ctx.fillStyle = i % 2 ? '#6f7d83' : '#39474f';
      ctx.beginPath();
      ctx.ellipse(x, y, 150 + i * 9, 26 + i % 3 * 11, -.08, 0, Math.PI * 2);
      ctx.ellipse(x + 95, y + 8, 120, 20, .05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const horizon = h * .57;
    const ocean = ctx.createLinearGradient(0, horizon, 0, h);
    ocean.addColorStop(0, '#071018');
    ocean.addColorStop(.35, '#030a10');
    ocean.addColorStop(1, '#010306');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, horizon, w, h - horizon);

    ctx.strokeStyle = 'rgba(105,131,139,.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      const y = horizon + i * i * .65 + 8;
      const offset = (t * (8 + i % 5) + i * 47) % 180;
      ctx.beginPath();
      for (let x = -180; x < w + 180; x += 42) {
        const wave = Math.sin((x + offset) * .018 + i * .7) * (2 + i * .12);
        if (x === -180) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    drawRockyCoast(horizon);
    drawLighthouseInterior(horizon, t);
    drawAtmosphericFog(horizon, t);
  }

  function drawRockyCoast(horizon) {
    const coastX = w * .68;
    ctx.fillStyle = '#080d11';
    ctx.beginPath();
    ctx.moveTo(coastX - 220, h);
    ctx.lineTo(coastX - 190, horizon + 38);
    ctx.lineTo(coastX - 110, horizon + 12);
    ctx.lineTo(coastX - 58, horizon - 8);
    ctx.lineTo(coastX - 12, horizon + 24);
    ctx.lineTo(coastX + 70, horizon + 18);
    ctx.lineTo(coastX + 145, horizon + 54);
    ctx.lineTo(coastX + 250, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#26343b';
    ctx.lineWidth = 2;
    ctx.stroke();

    const rocks = [
      [coastX - 170, horizon + 82, 56, 30],
      [coastX - 92, horizon + 58, 68, 38],
      [coastX + 5, horizon + 72, 48, 28],
      [coastX + 95, horizon + 88, 74, 34],
      [coastX + 168, horizon + 112, 58, 26]
    ];
    rocks.forEach((r, i) => {
      ctx.fillStyle = i % 2 ? '#10171c' : '#151d22';
      ctx.beginPath();
      ctx.moveTo(r[0] - r[2] / 2, r[1] + r[3]);
      ctx.lineTo(r[0] - r[2] * .36, r[1] - r[3] * .25);
      ctx.lineTo(r[0] + r[2] * .12, r[1] - r[3] * .55);
      ctx.lineTo(r[0] + r[2] * .48, r[1] - r[3] * .05);
      ctx.lineTo(r[0] + r[2] / 2, r[1] + r[3]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(81,99,106,.24)';
      ctx.stroke();
    });
  }

  function drawLighthouseInterior(horizon, t) {
    const cx = w * .74;
    const base = horizon + h * .16;
    const towerW = Math.min(190, w * .18);
    const towerH = h * .47;
    const top = base - towerH;

    ctx.save();
    ctx.translate(cx, base);
    ctx.fillStyle = '#090d12';
    ctx.beginPath();
    ctx.moveTo(-towerW * .5, 0);
    ctx.lineTo(-towerW * .34, -towerH);
    ctx.lineTo(towerW * .34, -towerH);
    ctx.lineTo(towerW * .5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#39464d';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#111820';
    ctx.fillRect(-towerW * .29, -towerH + 38, towerW * .58, towerH - 38);

    ctx.fillStyle = '#d8c18b';
    ctx.shadowColor = '#e7a83f';
    ctx.shadowBlur = 25;
    ctx.fillRect(-towerW * .22, -towerH + 52, towerW * .44, 22);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#46545b';
    ctx.lineWidth = 2;
    for (let y = -towerH + 86; y < -24; y += 48) {
      ctx.beginPath();
      ctx.moveTo(-towerW * .28, y);
      ctx.lineTo(towerW * .28, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#05080d';
    ctx.beginPath();
    ctx.ellipse(0, -towerH * .42, towerW * .18, towerH * .1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#59666c';
    ctx.stroke();

    ctx.strokeStyle = '#7d6b43';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const radius = towerW * (.17 - i * .025);
      ctx.beginPath();
      ctx.arc(0, -towerH * .34 + i * 28, radius, Math.PI * .1, Math.PI * 1.85);
      ctx.stroke();
    }

    ctx.fillStyle = '#080b0f';
    ctx.fillRect(-towerW * .48, -towerH - 18, towerW * .96, 18);
    ctx.fillStyle = '#202b31';
    ctx.beginPath();
    ctx.moveTo(-towerW * .58, -towerH - 18);
    ctx.lineTo(0, -towerH - 58);
    ctx.lineTo(towerW * .58, -towerH - 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(231,168,63,.22)';
    ctx.beginPath();
    ctx.moveTo(0, -towerH - 24);
    ctx.lineTo(-towerW * 1.9, -towerH - 118);
    ctx.lineTo(-towerW * 1.9, -towerH + 118);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawAtmosphericFog(horizon, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) {
      const span = w + 700;
      const x = ((i * 211 - t * (18 + i % 4 * 7) + span) % span) - 350;
      const y = horizon - 20 + i * 31 + Math.sin(t * .45 + i) * 18;
      const fog = ctx.createRadialGradient(x, y, 12, x, y, 210 + i % 3 * 38);
      fog.addColorStop(0, 'rgba(181,198,201,.18)');
      fog.addColorStop(.34, 'rgba(139,158,163,.13)');
      fog.addColorStop(.72, 'rgba(92,111,117,.07)');
      fog.addColorStop(1, 'rgba(92,111,117,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(x - 260, y - 130, 520, 260);
    }

    function drawStormWeather(time) {
      const t = time * .001;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(196,211,214,${.26 + combinedThreatLevel * .18})`;
      for (let i = 0; i < 150; i++) {
        const seed = i * 91.73 + storm.rainSeed;
        const x = ((seed - t * 420) % (w + 160) + w + 160) % (w + 160) - 80;
        const y = ((seed * 1.37 + t * (720 + i % 7 * 38) * (1 + combinedThreatLevel * .35)) % (h + 120)) - 60;
        const slant = 18 + i % 5 * 4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - slant, y + 24 + i % 9 * 3);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(211,224,226,.14)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 26; i++) {
        const x = ((i * 83 - t * 95) % (w + 300) + w + 300) % (w + 300) - 150;
        const y = (i * 47 + t * 210) % (h + 80) - 40;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 75, y + 14);
        ctx.stroke();
      }

      if (storm.flash > 0) {
        ctx.fillStyle = `rgba(220,234,238,${storm.flash * .68})`;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(245,250,251,${storm.flash * 1.25})`;
        ctx.lineWidth = 3;
        const lx = w * (.56 + Math.random() * .28);
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx - 34, h * .13);
        ctx.lineTo(lx + 8, h * .14);
        ctx.lineTo(lx - 52, h * .31);
        ctx.lineTo(lx - 12, h * .32);
        ctx.lineTo(lx - 84, h * .53);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGameplayFog(time) {
    const t = time * .001;
    const lighthouseX = w / 2 + lighthouse.x - camera.x;
    const lighthouseY = h / 2 + lighthouse.y - camera.y;
    const stormDensity = Math.min(.24, combinedThreatLevel * .24);
    const density = (switchState ? .28 : .42) + stormDensity;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 7; i++) {
      const span = w + 640;
      const x = ((i * 277 - t * (13 + i % 4 * 5) + span) % span) - 320;
      const y = h * (.28 + i * .075) + Math.sin(t * .32 + i * 1.7) * 26;
      const radius = Math.max(170, Math.min(w, h) * (.28 + i % 3 * .06));
      const fog = ctx.createRadialGradient(x, y, 10, x, y, radius);
      fog.addColorStop(0, `rgba(151,169,174,${density})`);
      fog.addColorStop(.38, `rgba(108,128,134,${density * .68})`);
      fog.addColorStop(1, 'rgba(62,79,85,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(x - radius, y - radius * .55, radius * 2, radius * 1.1);
    }

    const localFog = ctx.createRadialGradient(lighthouseX, lighthouseY, 70, lighthouseX, lighthouseY, 390);
    localFog.addColorStop(0, 'rgba(102,123,128,.04)');
    localFog.addColorStop(.55, `rgba(83,105,111,${density * .55})`);
    localFog.addColorStop(1, 'rgba(102,123,128,0)');
    ctx.fillStyle = localFog;
    ctx.beginPath();
    ctx.arc(lighthouseX, lighthouseY, 390, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawIsland(time) {
    const p = worldToScreen(lighthouse.x, lighthouse.y);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#253036';
    ctx.strokeStyle = '#647178';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 18, 285, 190, -.08, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#303a40';
    ctx.beginPath();
    ctx.ellipse(-15, 8, 250, 158, -.08, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = '#3b454a';
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.lineTo(-34, -78);
    ctx.lineTo(34, -78);
    ctx.lineTo(42, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0d1318';
    ctx.fillRect(-34, -78, 68, 74);
    ctx.fillStyle = '#252e34';
    ctx.beginPath(); ctx.moveTo(-46,-78); ctx.lineTo(46,-78); ctx.lineTo(34,-96); ctx.lineTo(-34,-96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e7a83f';
    ctx.shadowColor = '#e7a83f';
    ctx.shadowBlur = 18;
    ctx.fillRect(-20,-84,40,14);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#59666c';
    ctx.fillRect(-12,-104,24,8);
    ctx.fillRect(-4,-122,8,18);

    ctx.fillStyle = '#2b353b';
    ctx.fillRect(-24, -52, 48, 3);
    ctx.fillRect(-24, -28, 48, 3);
    ctx.fillStyle = '#10171c';
    ctx.fillRect(-9, -42, 18, 38);
    ctx.fillStyle = switchState ? '#e7a83f' : '#8a3c35';
    ctx.shadowColor = switchState && !powerInterruption.active ? '#e7a83f' : 'transparent';
    ctx.shadowBlur = switchState && !powerInterruption.active ? 14 : 0;
    ctx.fillRect(-16, -66, 32, 7);
    ctx.shadowBlur = 0;
    ctx.restore();

    const switchScreen = worldToScreen(switchObject.x, switchObject.y);
    ctx.save();
    ctx.translate(switchScreen.x, switchScreen.y);
    ctx.strokeStyle = switchState ? '#e7a83f' : '#bd3d35';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24 + Math.sin(time * .004) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = switchState ? '#e7a83f' : '#3a2524';
    ctx.fillRect(-5, -10, 10, 20);
    ctx.restore();

    const rechargeScreen = worldToScreen(rechargeStation.x, rechargeStation.y);
    ctx.save();
    ctx.translate(rechargeScreen.x, rechargeScreen.y);
    ctx.strokeStyle = rechargeActive ? '#67d7dc' : '#3b7e84';
    ctx.fillStyle = rechargeActive ? 'rgba(103,215,220,.18)' : 'rgba(59,126,132,.12)';
    ctx.lineWidth = 2;
    ctx.shadowColor = rechargeActive ? '#67d7dc' : 'transparent';
    ctx.shadowBlur = rechargeActive ? 18 : 0;
    ctx.beginPath();
    ctx.arc(0, 0, 30 + Math.sin(time * .004) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rechargeActive ? '#67d7dc' : '#244c50';
    ctx.fillRect(-10, -16, 20, 32);
    ctx.fillStyle = '#091116';
    ctx.fillRect(-6, -10, 12, 20);
    ctx.restore();

    repairSwitches.forEach(repair => {
      const repairScreen = worldToScreen(repair.x, repair.y);
      ctx.save();
      ctx.translate(repairScreen.x, repairScreen.y);
      const active = repair.repaired > 0;
      ctx.strokeStyle = active ? '#67d7dc' : '#bd3d35';
      ctx.fillStyle = active ? 'rgba(103,215,220,.22)' : 'rgba(189,61,53,.16)';
      ctx.lineWidth = 2;
      ctx.shadowColor = active ? '#67d7dc' : '#bd3d35';
      ctx.shadowBlur = active ? 16 : 6;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + Math.sin(time * .005) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#67d7dc' : '#752f2b';
      ctx.fillRect(-7, -12, 14, 24);
      ctx.restore();
    });

    controlSwitches.forEach(control => {
      const controlScreen = worldToScreen(control.x, control.y);
      ctx.save();
      ctx.translate(controlScreen.x, controlScreen.y);
      ctx.strokeStyle = control.active ? '#67d7dc' : '#d5aa55';
      ctx.fillStyle = control.active ? 'rgba(103,215,220,.22)' : 'rgba(213,170,85,.12)';
      ctx.lineWidth = 2;
      ctx.shadowColor = control.active ? '#67d7dc' : '#d5aa55';
      ctx.shadowBlur = control.active ? 18 : 8;
      ctx.beginPath();
      ctx.rect(-26, -26, 52, 52);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = control.active ? '#67d7dc' : '#d5aa55';
      ctx.font = '700 18px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(control.label, 0, 1);
      ctx.restore();
    });

    emergencySwitches.forEach(emergency => {
      const emergencyScreen = worldToScreen(emergency.x, emergency.y);
      ctx.save();
      ctx.translate(emergencyScreen.x, emergencyScreen.y);
      const active = emergency.activated > 0;
      const ready = emergency.cooldown <= 0;
      ctx.strokeStyle = active ? '#ffcf73' : ready ? '#bd3d35' : '#46515a';
      ctx.fillStyle = active ? 'rgba(255,207,115,.28)' : 'rgba(189,61,53,.12)';
      ctx.lineWidth = 2;
      ctx.shadowColor = active ? '#ffcf73' : '#bd3d35';
      ctx.shadowBlur = active ? 22 : 7;
      ctx.beginPath();
      ctx.rect(-22, -22, 44, 44);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#ffcf73' : ready ? '#bd3d35' : '#46515a';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.restore();
    });

    const beamAngle = time * .00028;
    const interruptionMultiplier = powerInterruption.active
      ? (emergencyPowerRemaining > 0 ? .82 : .32)
      : 1;
    const beamStrength = (switchState ? 1 : .18) * interruptionMultiplier;
    const beamOriginX = p.x;
    const beamOriginY = p.y - 82;

    ctx.save();
    ctx.translate(beamOriginX, beamOriginY);
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 110);
    halo.addColorStop(0, `rgba(255,226,157,${.42 * beamStrength})`);
    halo.addColorStop(.18, `rgba(231,168,63,${.22 * beamStrength})`);
    halo.addColorStop(1, 'rgba(231,168,63,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(beamOriginX, beamOriginY);
    ctx.rotate(beamAngle);
    ctx.globalCompositeOperation = 'screen';
    const beamWidth = 180;
    const beamLength = Math.max(w, h) * .95;
    const beam = ctx.createLinearGradient(0, 0, beamLength, 0);
    beam.addColorStop(0, `rgba(255,232,177,${.32 * beamStrength})`);
    beam.addColorStop(.16, `rgba(231,168,63,${.16 * beamStrength})`);
    beam.addColorStop(.58, `rgba(204,154,72,${.075 * beamStrength})`);
    beam.addColorStop(1, 'rgba(231,168,63,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -beamWidth * .11);
    ctx.bezierCurveTo(beamLength * .28, -beamWidth * .34, beamLength * .72, -beamWidth * .52, beamLength, -beamWidth * .72);
    ctx.bezierCurveTo(beamLength * .76, beamWidth * .05, beamLength * .35, beamWidth * .28, 0, beamWidth * .11);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(255,225,157,${.12 * beamStrength})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(beamLength, 0);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(beamOriginX, beamOriginY);
    ctx.rotate(beamAngle);
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = 'blur(16px)';
    const bloom = ctx.createLinearGradient(0, 0, beamLength, 0);
    bloom.addColorStop(0, `rgba(255,203,103,${.16 * beamStrength})`);
    bloom.addColorStop(.5, `rgba(231,168,63,${.05 * beamStrength})`);
    bloom.addColorStop(1, 'rgba(231,168,63,0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.moveTo(0, -beamWidth * .18);
    ctx.lineTo(beamLength, -beamWidth * .8);
    ctx.lineTo(beamLength, beamWidth * .8);
    ctx.lineTo(0, beamWidth * .18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(beamOriginX, beamOriginY);
    ctx.rotate(beamAngle);
    ctx.globalCompositeOperation = 'screen';
    const refraction = ctx.createLinearGradient(0, 0, beamLength * .7, 0);
    refraction.addColorStop(0, `rgba(255,244,212,${.16 * beamStrength})`);
    refraction.addColorStop(.6, `rgba(231,168,63,${.035 * beamStrength})`);
    refraction.addColorStop(1, 'rgba(231,168,63,0)');
    ctx.fillStyle = refraction;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(beamLength * .7, -26);
    ctx.lineTo(beamLength * .7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(beamOriginX, beamOriginY);
    ctx.rotate(beamAngle);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255,236,185,${.52 * beamStrength})`;
    ctx.shadowColor = '#ffdda0';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

  }

  function drawPickups(time) {
    pickups.forEach(p => {
      const s = worldToScreen(p.x,p.y);
      const pulse = 1 + Math.sin(p.phase * 3) * .12;
      ctx.save();
      ctx.translate(s.x,s.y);
      ctx.rotate(time*.0005);
      ctx.scale(pulse,pulse);
      ctx.fillStyle='rgba(231,168,63,.12)';
      ctx.fillRect(-16,-16,32,32);
      ctx.strokeStyle='#e7a83f';
      ctx.shadowColor='#e7a83f';
      ctx.shadowBlur=12;
      ctx.strokeRect(-8,-8,16,16);
      ctx.restore();
    });
  }

  function drawPlayer(time) {
    const s = worldToScreen(player.x, player.y);
    const stride = player.moving ? Math.sin(player.walkTime) : Math.sin(player.walkTime) * .08;
    const bob = player.moving ? Math.abs(Math.sin(player.walkTime * 2)) * 2.2 : Math.sin(player.walkTime) * .45;
    const idleSway = Math.sin(time * .0017) * .025;
    const angle = player.angle;

    ctx.save();
    ctx.translate(s.x, s.y + bob);
    ctx.rotate(Math.sin(angle) * .025 + idleSway);

    ctx.save();
    ctx.rotate(player.lean);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#171b1d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-5, 9);
    ctx.lineTo(-6 + stride * 5, 22);
    ctx.moveTo(5, 9);
    ctx.lineTo(6 - stride * 5, 22);
    ctx.stroke();

    ctx.fillStyle = '#242c30';
    ctx.beginPath();
    ctx.ellipse(-6 + stride * 5, 23, 7, 3.5, stride * .18, 0, Math.PI * 2);
    ctx.ellipse(6 - stride * 5, 23, 7, 3.5, -stride * .18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d0a85d';
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.lineTo(-8, 13);
    ctx.lineTo(8, 13);
    ctx.lineTo(10, -7);
    ctx.lineTo(5, -12);
    ctx.lineTo(-5, -12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#3d4649';
    ctx.fillRect(-9, 1, 18, 6);
    ctx.fillStyle = '#e7a83f';
    ctx.fillRect(-7, 2, 14, 2);

    ctx.strokeStyle = '#d0a85d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(-15 - stride * 2, 5);
    ctx.moveTo(8, -3);
    ctx.lineTo(15 + stride * 2, 5);
    ctx.stroke();

    ctx.strokeStyle = '#5f6b6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15 - stride * 2, 5);
    ctx.lineTo(-19 - stride * 2, 10);
    ctx.moveTo(15 + stride * 2, 5);
    ctx.lineTo(19 + stride * 2, 10);
    ctx.stroke();

    ctx.fillStyle = '#d8dfdc';
    ctx.beginPath();
    ctx.arc(0, -18, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#20272b';
    ctx.beginPath();
    ctx.arc(0, -21, 10.5, Math.PI, Math.PI * 2);
    ctx.lineTo(10, -17);
    ctx.lineTo(-10, -17);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e7a83f';
    ctx.shadowColor = '#e7a83f';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(0, -18, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#151a1d';
    ctx.fillRect(-8, -27, 16, 4);
    ctx.restore();

    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = '#b89a68';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(13, 2);
    ctx.lineTo(27, 2);
    ctx.stroke();
    ctx.fillStyle = '#e7a83f';
    ctx.fillRect(24, -3, 11, 6);
    ctx.fillStyle = '#090d10';
    ctx.fillRect(33, -2, 3, 4);
    ctx.restore();

    ctx.fillStyle = player.invincible > 0 ? 'rgba(189,61,53,.25)' : 'rgba(231,168,63,.06)';
    ctx.beginPath();
    ctx.ellipse(0, 25, player.invincible > 0 ? 17 : 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEnemies(time) {
    enemies.forEach(e => {
      const s = worldToScreen(e.x,e.y);
      const pulse = 1 + Math.sin(e.phase*5)*.08;
      ctx.save();
      ctx.translate(s.x,s.y);
      ctx.scale(pulse,pulse);
      ctx.fillStyle='rgba(10,14,18,.88)';
      ctx.strokeStyle='rgba(101,122,128,.55)';
      ctx.shadowColor='#000';
      ctx.shadowBlur=18;
      ctx.beginPath();
      ctx.ellipse(0,0,e.radius,e.radius*.72,0,0,Math.PI*2);
      ctx.fill();ctx.stroke();
      ctx.fillStyle='#bd3d35';
      ctx.fillRect(-7,-3,3,3);ctx.fillRect(4,-3,3,3);
      ctx.restore();
    });

    shadowFigures.forEach(shadowFigure => {
      if (!shadowFigure || !shadowFigure.visible) return;
      const s = worldToScreen(shadowFigure.x, shadowFigure.y);
      const pulse = 1 + Math.sin(shadowFigure.phase * 1.6) * .07;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(pulse, pulse);
      const haze = ctx.createRadialGradient(0, 0, 3, 0, 0, 58);
      haze.addColorStop(0, 'rgba(1,2,4,.96)');
      haze.addColorStop(.46, 'rgba(8,10,13,.72)');
      haze.addColorStop(1, 'rgba(8,10,13,0)');
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#030406';
      ctx.beginPath();
      ctx.ellipse(0, 4, 13, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(105,117,122,.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-7, -3);
      ctx.lineTo(-18, 20);
      ctx.moveTo(7, -3);
      ctx.lineTo(18, 20);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawFlashlight() {
    if (!mouse.down || beamCharge <= 0) return;
    const s = worldToScreen(player.x,player.y);
    ctx.save();
    ctx.translate(s.x,s.y);
    ctx.rotate(player.angle);
    const g = ctx.createRadialGradient(0,0,15,0,0,350);
    g.addColorStop(0,'rgba(231,168,63,.22)');
    g.addColorStop(.55,'rgba(231,168,63,.10)');
    g.addColorStop(1,'rgba(231,168,63,0)');
    ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(0,-45);ctx.lineTo(350,-170);ctx.lineTo(350,170);ctx.lineTo(0,45);ctx.closePath();ctx.fill();
    ctx.restore();
  }

  function drawParticles() {
    particles.forEach(p => {
      const s=worldToScreen(p.x,p.y);
      ctx.globalAlpha=Math.max(0,p.life);
      ctx.fillStyle=p.color;
      ctx.fillRect(s.x,s.y,3,3);
    });
    ctx.globalAlpha=1;
  }

  function drawVignette(time) {
    const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.16,w/2,h/2,Math.max(w,h)*.66);
    g.addColorStop(0,'rgba(5,8,13,0)');
    g.addColorStop(.58,'rgba(5,8,13,.18)');
    g.addColorStop(1,'rgba(0,0,0,.82)');
    ctx.fillStyle=g;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle=`rgba(70,88,96,${.026+Math.sin(time*.001)*.012})`;
    ctx.fillRect(0,0,w,h);
  }

  function draw(time) {
    if (!running) {
      drawAtmosphericScene(time);
    } else {
      drawOcean(time);
      drawIsland(time);
      drawPickups(time);
      drawEnemies(time);
      drawFlashlight();
      drawPlayer(time);
      drawParticles();
      drawGameplayFog(time);
      drawStormWeather(time);
      drawVignette(time);
    }
  }

  function loop(time) {
    if (!running) return;
    const dt = Math.min(.033, (time-lastTime)/1000 || 0);
    lastTime=time;
    update(dt);
    draw(time);
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
    if (['arrowup','arrowdown','arrowleft','arrowright',' ','f','q','e'].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  window.addEventListener('mousemove', e => { mouse.x=e.clientX;mouse.y=e.clientY;crosshair.style.left=`${e.clientX}px`;crosshair.style.top=`${e.clientY}px`; });
  window.addEventListener('mousedown', () => mouse.down=true);
  window.addEventListener('mouseup', () => mouse.down=false);
  window.addEventListener('blur', () => { keys={};mouse.down=false; });
  startButton.addEventListener('click', start);
  startButton.addEventListener('click', () => {
    ensureAudio();
    if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  });
  restartButton.addEventListener('click', start);
  victoryRestart.addEventListener('click', start);
  victoryMenu.addEventListener('click', showMainMenu);
  gameoverMenu.addEventListener('click', showMainMenu);
  instructionsButton.addEventListener('click', () => showMenuPanel(instructionsPanel));
  levelsButton.addEventListener('click', () => showMenuPanel(levelsPanel));
  exitButton.addEventListener('click', () => showMenuPanel(exitPanel));
  returnButton.addEventListener('click', showMainMenu);
  document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', showMainMenu));
  document.querySelectorAll('[data-level]').forEach(button => {
    button.addEventListener('click', () => {
      const levelIndex = levelOrder.indexOf(button.dataset.level);
      if (levelIndex + 1 > unlockedLevel) {
        showMessage('COMPLETE THE PREVIOUS LEVEL TO UNLOCK');
        return;
      }
      selectedLevel = button.dataset.level;
      document.querySelectorAll('[data-level]').forEach(card => card.classList.toggle('selected', card === button));
      phaseLabel.textContent = `NIGHT ${String(levelIndex + 1).padStart(2, '0')} — ${levelConfig[selectedLevel].label}`;
    });
  });

  document.querySelectorAll('[data-level]').forEach((button, index) => {
    const locked = index + 1 > unlockedLevel;
    button.classList.toggle('locked', locked);
    button.setAttribute('aria-disabled', String(locked));
  });

  function showMenuPanel(panel) {
    mainMenu.classList.add('hidden');
    menuPanels.forEach(item => item.classList.add('hidden'));
    panel.classList.remove('hidden');
  }

  function showMainMenu() {
    menuPanels.forEach(item => item.classList.add('hidden'));
    mainMenu.classList.remove('hidden');
    startScreen.classList.remove('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    document.body.classList.add('menu-open');
  }

  resize();
  reset();
  draw(0);
})();
