// ===== MAIN: Boot sequence, init, clock, music =====
(function () {
  'use strict';

  // ---- BOOT SEQUENCE ----
  const bootMessages = window.BOOT_MESSAGES;
  const bootTextEl = document.getElementById('boot-text');
  const bootBarEl = document.getElementById('boot-bar');
  let bootIndex = 0;
  let bootText = '';

  function typeBootMessage(msg, cb) {
    let i = 0;
    const interval = setInterval(() => {
      bootText += msg[i];
      bootTextEl.textContent = bootText + '\n';
      i++;
      if (i >= msg.length) {
        clearInterval(interval);
        bootText += '\n';
        setTimeout(cb, 150);
      }
    }, 18);
  }

  function runBoot() {
    if (bootIndex >= bootMessages.length) {
      // Boot complete
      bootBarEl.style.width = '100%';
      setTimeout(startApp, 600);
      return;
    }

    const progress = ((bootIndex + 1) / bootMessages.length) * 100;
    bootBarEl.style.width = progress + '%';

    typeBootMessage(bootMessages[bootIndex], () => {
      bootIndex++;
      setTimeout(runBoot, 100);
    });
  }

  function startApp() {
    // Fade out loading screen
    const loadingScreen = document.getElementById('loading-screen');
    loadingScreen.style.transition = 'opacity 0.8s ease';
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
      initApp();
    }, 800);
  }

  // ---- APP INIT ----
  function initApp() {
    // Init Three.js scene
    const { scene, camera, renderer, clock } = CyberCafe.Scene.init();

    // Init interactions
    CyberCafe.Interactions.init(scene, camera, renderer);

    // Init mini game
    CyberCafe.MiniGame.init();

    // Show HUD
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('music-btn').classList.remove('hidden');

    // Start render loop
    CyberCafe.Scene.animate(0);

    // Start clock
    startClock();

    // Music button
    initMusic();

    // Add typing PC click (special PC for mini game)
    addTypingPC(scene);
  }

  // ---- CLOCK ----
  function startClock() {
    function updateClock() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      const el = document.getElementById('hud-clock');
      if (el) el.textContent = `${h}:${m}:${s}`;
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  // ---- MUSIC ----
  let audioCtx = null;
  let musicPlaying = false;
  let musicNodes = [];

  function initMusic() {
    document.getElementById('music-btn').addEventListener('click', toggleMusic);
  }

  function toggleMusic() {
    const btn = document.getElementById('music-btn');
    if (musicPlaying) {
      stopMusic();
      btn.classList.remove('active');
      btn.textContent = '♪';
    } else {
      startMusic();
      btn.classList.add('active');
      btn.textContent = '♫';
    }
    musicPlaying = !musicPlaying;
  }

  function startMusic() {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      playAmbientMusic();
    } catch (e) {
      console.log('Audio not available');
    }
  }

  function stopMusic() {
    if (audioCtx) {
      musicNodes.forEach(n => { try { n.stop(); } catch(e) {} });
      musicNodes = [];
    }
  }

  function playAmbientMusic() {
    if (!audioCtx) return;

    // Lo-fi cyber ambient: layered sine waves + noise
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.08;
    masterGain.connect(audioCtx.destination);

    // Bass drone
    const bassFreqs = [55, 82.5, 110];
    bassFreqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.3 - i * 0.08;
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      musicNodes.push(osc);

      // Slow LFO modulation
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.1 + i * 0.05;
      lfoGain.gain.value = freq * 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      musicNodes.push(lfo);
    });

    // Mid pads
    const padFreqs = [220, 277.18, 329.63, 440];
    padFreqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      musicNodes.push(osc);
    });

    // High shimmer
    const shimmerOsc = audioCtx.createOscillator();
    const shimmerGain = audioCtx.createGain();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.value = 880;
    shimmerGain.gain.value = 0.015;
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(masterGain);
    shimmerOsc.start();
    musicNodes.push(shimmerOsc);

    // Noise layer (fan/ambient hum)
    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.3;

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 200;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.02;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();
    musicNodes.push(noiseSource);
  }

  // ---- TYPING PC (Mini Game trigger) ----
  function addTypingPC(threeScene) {
    // Create a special PC at position (0, 0, -2) for the mini game
    const group = new THREE.Group();

    // Desk
    const deskGeo = new THREE.BoxGeometry(1.8, 0.08, 0.9);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.7, metalness: 0.3 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, 0.75, 0);
    group.add(desk);

    // Monitor
    const monGeo = new THREE.BoxGeometry(1.1, 0.7, 0.06);
    const monMat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.5, metalness: 0.7 });
    const mon = new THREE.Mesh(monGeo, monMat);
    mon.position.set(0, 1.39, -0.2);
    group.add(mon);

    // Screen — green for game
    const screenGeo = new THREE.PlaneGeometry(0.95, 0.58);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      emissive: 0x00ff88,
      emissiveIntensity: 0.7,
      roughness: 0.1
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.39, -0.165);
    group.add(screen);

    const screenLight = new THREE.PointLight(0x00ff88, 1.5, 2.5);
    screenLight.position.set(0, 1.39, 0.2);
    group.add(screenLight);

    // Keyboard
    const kbGeo = new THREE.BoxGeometry(0.9, 0.03, 0.3);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x0d0d1a, roughness: 0.8 });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 0.795, 0.2);
    group.add(kb);

    // Stand
    const standGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
    const standMat = new THREE.MeshStandardMaterial({ color: 0x222233, metalness: 0.9 });
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.set(0, 0.94, -0.2);
    group.add(stand);

    // Desk legs
    [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].forEach(([lx, lz]) => {
      const legGeo = new THREE.BoxGeometry(0.06, 0.75, 0.06);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x111122, metalness: 0.8, roughness: 0.2 });
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.375, lz);
      group.add(leg);
    });

    // Make screen clickable for mini game
    screen.userData = { id: 'minigame', label: 'TYPING TEST', type: 'game', onClickOverride: () => CyberCafe.MiniGame.open() };
    clickableObjects.push(screen);
    objectMap['minigame'] = { mesh: screen, group, screenLight, screenMat, baseIntensity: 0.7 };

    group.position.set(0, 0, -2);
    threeScene.add(group);
  }

  // ---- START ----
  runBoot();

})();
