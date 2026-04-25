// ===== SCENE SETUP =====
window.CyberCafe = window.CyberCafe || {};

CyberCafe.Scene = (function () {
  let scene, camera, renderer, clock;
  let animationMixers = [];
  let frameCount = 0, lastFpsTime = 0;

  // Clickable objects registry
  window.clickableObjects = [];
  window.objectMap = {};

  function init() {
    const canvas = document.getElementById('three-canvas');

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020208);
    scene.fog = new THREE.FogExp2(0x020208, 0.045);

    // Camera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.2, 8);
    camera.lookAt(0, 1.5, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    clock = new THREE.Clock();

    buildEnvironment();
    buildLighting();
    buildNeonSigns();
    buildPCSetups();
    buildDecorations();

    window.addEventListener('resize', onResize);

    return { scene, camera, renderer, clock };
  }

  function buildEnvironment() {
    // Floor
    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a18,
      roughness: 0.3,
      metalness: 0.6
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Floor grid lines
    const gridHelper = new THREE.GridHelper(20, 20, 0x001133, 0x001133);
    gridHelper.position.y = 0.001;
    scene.add(gridHelper);

    // Ceiling
    const ceilGeo = new THREE.PlaneGeometry(20, 20);
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x050510, roughness: 1 });
    const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 5;
    scene.add(ceiling);

    // Back wall
    addWall(0, 2.5, -8, 20, 5, 0.2, 0x080818);
    // Left wall
    addWall(-10, 2.5, 0, 0.2, 5, 20, 0x060614);
    // Right wall
    addWall(10, 2.5, 0, 0.2, 5, 20, 0x060614);
    // Front wall (partial — entrance gap)
    addWall(-5, 2.5, 8, 8, 5, 0.2, 0x080818);
    addWall(5, 2.5, 8, 8, 5, 0.2, 0x080818);
  }

  function addWall(x, y, z, w, h, d, color) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  function buildLighting() {
    // Ambient
    const ambient = new THREE.AmbientLight(0x0a0a20, 0.4);
    scene.add(ambient);

    // Main overhead — cool blue
    const overhead = new THREE.PointLight(0x0044ff, 1.5, 15);
    overhead.position.set(0, 4.5, 0);
    overhead.castShadow = true;
    scene.add(overhead);

    // Neon accent lights
    const neonBlue = new THREE.PointLight(0x00f5ff, 2, 8);
    neonBlue.position.set(-6, 3, -6);
    scene.add(neonBlue);

    const neonPink = new THREE.PointLight(0xff00ff, 1.8, 8);
    neonPink.position.set(6, 3, -6);
    scene.add(neonPink);

    const neonPurple = new THREE.PointLight(0x9d00ff, 1.5, 6);
    neonPurple.position.set(0, 3, 4);
    scene.add(neonPurple);

    // Entrance light
    const entranceLight = new THREE.SpotLight(0x00ff88, 2, 10, Math.PI / 6, 0.3);
    entranceLight.position.set(0, 4.5, 6);
    entranceLight.target.position.set(0, 0, 6);
    scene.add(entranceLight);
    scene.add(entranceLight.target);

    // Store refs for animation
    window.sceneLights = { neonBlue, neonPink, neonPurple, overhead };
  }

  function buildNeonSigns() {
    // "CYBER CAFE" sign on back wall
    createNeonText("CYBER CAFE", 0, 4.2, -7.7, 0x00f5ff, 0.5);

    // "OPEN" sign near entrance
    createNeonBox(0, 2.8, 7.5, 1.4, 0.5, 0.08, 0x00ff88, "OPEN");

    // "WIFI: FREE" sign
    createNeonBox(-8.5, 2.5, 2, 1.8, 0.4, 0.05, 0xff00ff, "WIFI: FREE");

    // "24/7" sign
    createNeonBox(8.5, 2.5, -2, 1.0, 0.4, 0.05, 0xff6600, "24/7");
  }

  function createNeonText(text, x, y, z, color, scale) {
    // Neon sign as glowing box with label
    const group = new THREE.Group();
    const len = text.length * 0.28 * (scale || 0.4);
    const boxGeo = new THREE.BoxGeometry(len + 0.4, 0.5, 0.05);
    const boxMat = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const box = new THREE.Mesh(boxGeo, boxMat);
    group.add(box);

    // Glow light
    const light = new THREE.PointLight(color, 2, 4);
    light.position.set(0, 0, 0.5);
    group.add(light);

    group.position.set(x, y, z);
    scene.add(group);
    return group;
  }

  function createNeonBox(x, y, z, w, h, d, color, label) {
    const group = new THREE.Group();
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 1.2,
      roughness: 0.3
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    const light = new THREE.PointLight(color, 1.5, 3);
    light.position.set(0, 0, 0.3);
    group.add(light);

    group.position.set(x, y, z);
    scene.add(group);

    // Store for flicker animation
    if (!window.neonSigns) window.neonSigns = [];
    window.neonSigns.push({ mesh, light, mat, baseIntensity: 1.2 });

    return group;
  }

  function buildPCSetups() {
    // PC 1 — About (center-back)
    createPCSetup(-3, 0, -6, 0x00f5ff, "about", "ABOUT ME");
    // PC 2 — Project 1 (left-back)
    createPCSetup(-7, 0, -5, 0xff00ff, "projects_1", "INNOCELERATE");
    // PC 3 — Project 2 (right-back)
    createPCSetup(3, 0, -6, 0x9d00ff, "projects_2", "CURRICULUM");
    // PC 4 — Project 3 (right-mid)
    createPCSetup(7, 0, -3, 0x00ff88, "projects_3", "AI LAB");
    // PC 5 — Contact terminal (left-mid)
    createPCSetup(-7, 0, -1, 0xff6600, "contact", "CONTACT");
    // PC 6 — Skills wall screen (center)
    createWallScreen(0, 2.5, -7.6, 3, 1.8, 0x00f5ff, "skills");
  }

  function createPCSetup(x, y, z, screenColor, id, label) {
    const group = new THREE.Group();

    // Desk
    const deskGeo = new THREE.BoxGeometry(1.8, 0.08, 0.9);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.7, metalness: 0.3 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, 0.75, 0);
    desk.castShadow = true;
    desk.receiveShadow = true;
    group.add(desk);

    // Desk legs
    [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].forEach(([lx, lz]) => {
      const legGeo = new THREE.BoxGeometry(0.06, 0.75, 0.06);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x111122, metalness: 0.8, roughness: 0.2 });
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.375, lz);
      group.add(leg);
    });

    // Monitor stand
    const standGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
    const standMat = new THREE.MeshStandardMaterial({ color: 0x222233, metalness: 0.9 });
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.set(0, 0.94, -0.2);
    group.add(stand);

    // Monitor body
    const monBodyGeo = new THREE.BoxGeometry(1.1, 0.7, 0.06);
    const monBodyMat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.5, metalness: 0.7 });
    const monBody = new THREE.Mesh(monBodyGeo, monBodyMat);
    monBody.position.set(0, 1.39, -0.2);
    group.add(monBody);

    // Screen (emissive)
    const screenGeo = new THREE.PlaneGeometry(0.95, 0.58);
    const screenMat = new THREE.MeshStandardMaterial({
      color: screenColor,
      emissive: screenColor,
      emissiveIntensity: 0.6,
      roughness: 0.1
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.39, -0.165);
    group.add(screen);

    // Screen glow light
    const screenLight = new THREE.PointLight(screenColor, 1.2, 2.5);
    screenLight.position.set(0, 1.39, 0.2);
    group.add(screenLight);

    // Keyboard
    const kbGeo = new THREE.BoxGeometry(0.9, 0.03, 0.3);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x0d0d1a, roughness: 0.8 });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 0.795, 0.2);
    group.add(kb);

    // RGB keyboard glow
    const kbLight = new THREE.PointLight(screenColor, 0.5, 0.8);
    kbLight.position.set(0, 0.82, 0.2);
    group.add(kbLight);

    // Chair
    const chairSeatGeo = new THREE.BoxGeometry(0.7, 0.06, 0.7);
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x0a0a18, roughness: 0.9 });
    const chairSeat = new THREE.Mesh(chairSeatGeo, chairMat);
    chairSeat.position.set(0, 0.5, 0.6);
    group.add(chairSeat);

    const chairBackGeo = new THREE.BoxGeometry(0.7, 0.8, 0.06);
    const chairBack = new THREE.Mesh(chairBackGeo, chairMat);
    chairBack.position.set(0, 0.9, 0.25);
    group.add(chairBack);

    // Make screen clickable
    screen.userData = { id, label, type: 'pc' };
    clickableObjects.push(screen);
    objectMap[id] = { mesh: screen, group, screenLight, screenMat, baseIntensity: 0.6 };

    group.position.set(x, y, z);
    scene.add(group);
    return group;
  }

  function createWallScreen(x, y, z, w, h, color, id) {
    const group = new THREE.Group();

    // Frame
    const frameGeo = new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.05);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111122, metalness: 0.9, roughness: 0.2 });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    // Screen
    const screenGeo = new THREE.PlaneGeometry(w, h);
    const screenMat = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.5,
      roughness: 0.1
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.04;
    group.add(screen);

    const light = new THREE.PointLight(color, 1.5, 4);
    light.position.set(0, 0, 0.5);
    group.add(light);

    screen.userData = { id, label: "SKILLS", type: 'screen' };
    clickableObjects.push(screen);
    objectMap[id] = { mesh: screen, group, screenLight: light, screenMat, baseIntensity: 0.5 };

    group.position.set(x, y, z);
    scene.add(group);
    return group;
  }

  function buildDecorations() {
    // Vending machine (right wall)
    createVendingMachine(8.5, 0, -5);

    // Router/modem on desk
    createRouter(-8.5, 0.8, -3);

    // Cable bundles on floor
    createCables();

    // Posters on walls
    createPoster(-9.8, 2.5, -4, 1.2, 1.8, 0x9d00ff, "DESIGN\nTHINK");
    createPoster(-9.8, 2.5, 0, 1.2, 1.8, 0xff00ff, "INNOVATE\nCREATE");
    createPoster(-9.8, 2.5, 4, 1.2, 1.8, 0x00f5ff, "EMPATHY\nFIRST");

    // Entrance door
    createEntranceDoor();

    // Ceiling cables/pipes
    createCeilingPipes();

    // Coffee cups on desks
    createCoffeeCup(-3.5, 0.8, -5.7);
    createCoffeeCup(3.5, 0.8, -5.7);
  }

  function createVendingMachine(x, y, z) {
    const group = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(1, 2.2, 0.7);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0d0d22, roughness: 0.5, metalness: 0.6 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.1;
    group.add(body);

    // Screen panel
    const panelGeo = new THREE.PlaneGeometry(0.7, 1.2);
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x00f5ff,
      emissive: 0x00f5ff,
      emissiveIntensity: 0.4
    });
    const panel = new THREE.Mesh(panelGeo, panelMat);
    panel.position.set(0, 1.4, 0.36);
    group.add(panel);

    const light = new THREE.PointLight(0x00f5ff, 0.8, 2);
    light.position.set(0, 1.4, 0.8);
    group.add(light);

    group.position.set(x, y, z);
    scene.add(group);
  }

  function createRouter(x, y, z) {
    const group = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(0.4, 0.08, 0.25);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.6, metalness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // Antenna
    const antGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.25, 6);
    const antMat = new THREE.MeshStandardMaterial({ color: 0x222233, metalness: 0.9 });
    [-0.15, 0, 0.15].forEach((ax) => {
      const ant = new THREE.Mesh(antGeo, antMat);
      ant.position.set(ax, 0.165, -0.08);
      group.add(ant);
    });

    // LED lights
    [0x00ff00, 0x00f5ff, 0xff6600].forEach((c, i) => {
      const ledGeo = new THREE.SphereGeometry(0.012, 6, 6);
      const ledMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(-0.1 + i * 0.1, 0.05, 0.13);
      group.add(led);
    });

    group.position.set(x, y, z);
    scene.add(group);
  }

  function createCables() {
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 1 });
    for (let i = 0; i < 8; i++) {
      const points = [];
      const sx = (Math.random() - 0.5) * 14;
      const sz = (Math.random() - 0.5) * 12;
      for (let j = 0; j < 5; j++) {
        points.push(new THREE.Vector3(
          sx + (Math.random() - 0.5) * 2,
          0.01 + Math.random() * 0.02,
          sz + (Math.random() - 0.5) * 2
        ));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.015, 4, false);
      const cable = new THREE.Mesh(tubeGeo, cableMat);
      scene.add(cable);
    }
  }

  function createPoster(x, y, z, w, h, color, text) {
    const group = new THREE.Group();

    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x050510,
      roughness: 0.9
    });
    const poster = new THREE.Mesh(geo, mat);
    group.add(poster);

    // Border glow
    const borderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h));
    const borderMat = new THREE.LineBasicMaterial({ color: color });
    const border = new THREE.LineSegments(borderGeo, borderMat);
    group.add(border);

    const light = new THREE.PointLight(color, 0.6, 1.5);
    light.position.set(0.2, 0, 0.3);
    group.add(light);

    group.position.set(x, y, z);
    group.rotation.y = Math.PI / 2;
    scene.add(group);
  }

  function createEntranceDoor() {
    const group = new THREE.Group();

    // Door frame
    const frameGeo = new THREE.BoxGeometry(2.2, 3.2, 0.15);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0d0d22, metalness: 0.8, roughness: 0.3 });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.y = 1.6;
    group.add(frame);

    // Door panel
    const doorGeo = new THREE.BoxGeometry(1.9, 2.9, 0.08);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x050518, roughness: 0.5, metalness: 0.4 });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.y = 1.6;
    door.position.z = 0.04;
    group.add(door);

    // Door handle
    const handleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.1 });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0.7, 1.5, 0.1);
    group.add(handle);

    // OPEN sign above door
    const signGeo = new THREE.BoxGeometry(1.4, 0.4, 0.05);
    const signMat = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      emissive: 0x00ff88,
      emissiveIntensity: 1.5
    });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(0, 3.4, 0.05);
    group.add(sign);

    const signLight = new THREE.PointLight(0x00ff88, 2, 3);
    signLight.position.set(0, 3.4, 0.5);
    group.add(signLight);

    // Make door clickable for "entrance/home"
    door.userData = { id: 'entrance', label: 'HOME', type: 'door' };
    clickableObjects.push(door);
    objectMap['entrance'] = { mesh: door, group, screenLight: signLight, screenMat: signMat, baseIntensity: 1.5 };

    group.position.set(0, 0, 7.9);
    scene.add(group);
  }

  function createCeilingPipes() {
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x0a0a1a, metalness: 0.8, roughness: 0.3 });
    const positions = [[-4, 5, 0], [4, 5, 0], [0, 5, -4], [0, 5, 4]];
    positions.forEach(([x, y, z]) => {
      const geo = new THREE.CylinderGeometry(0.04, 0.04, 18, 8);
      const pipe = new THREE.Mesh(geo, pipeMat);
      pipe.position.set(x, y, z);
      pipe.rotation.z = Math.PI / 2;
      scene.add(pipe);
    });
  }

  function createCoffeeCup(x, y, z) {
    const group = new THREE.Group();
    const cupGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const cup = new THREE.Mesh(cupGeo, cupMat);
    group.add(cup);

    // Steam particles (simple spheres)
    for (let i = 0; i < 3; i++) {
      const steamGeo = new THREE.SphereGeometry(0.015, 6, 6);
      const steamMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3
      });
      const steam = new THREE.Mesh(steamGeo, steamMat);
      steam.position.set((Math.random() - 0.5) * 0.04, 0.1 + i * 0.06, 0);
      steam.userData.steamIndex = i;
      group.add(steam);
    }

    group.position.set(x, y, z);
    scene.add(group);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate(time) {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // FPS counter
    frameCount++;
    if (time - lastFpsTime >= 1000) {
      const fps = Math.round(frameCount * 1000 / (time - lastFpsTime));
      const fpsEl = document.getElementById('hud-fps');
      if (fpsEl) fpsEl.textContent = fps + ' FPS';
      frameCount = 0;
      lastFpsTime = time;
    }

    // Animate neon flicker
    if (window.neonSigns) {
      window.neonSigns.forEach((sign, i) => {
        const flicker = 1 + 0.05 * Math.sin(elapsed * 8 + i * 2.3);
        sign.mat.emissiveIntensity = sign.baseIntensity * flicker;
        sign.light.intensity = 1.5 * flicker;
      });
    }

    // Animate scene lights pulse
    if (window.sceneLights) {
      window.sceneLights.neonBlue.intensity = 2 + 0.3 * Math.sin(elapsed * 1.5);
      window.sceneLights.neonPink.intensity = 1.8 + 0.3 * Math.sin(elapsed * 1.2 + 1);
      window.sceneLights.neonPurple.intensity = 1.5 + 0.2 * Math.sin(elapsed * 0.9 + 2);
    }

    // Animate PC screen flicker
    Object.values(window.objectMap).forEach((obj, i) => {
      if (obj.screenMat && !obj.hovered) {
        const flicker = 1 + 0.04 * Math.sin(elapsed * 6 + i * 1.7);
        obj.screenMat.emissiveIntensity = obj.baseIntensity * flicker;
      }
    });

    renderer.render(scene, camera);
  }

  return { init, animate };
})();
