// ===== INTERACTIONS: Raycasting, Hover, Camera Transitions =====
window.CyberCafe = window.CyberCafe || {};

CyberCafe.Interactions = (function () {
  let camera, scene, renderer;
  let raycaster, mouse;
  let isTransitioning = false;
  let currentSection = null;
  let originalCamPos = { x: 0, y: 2.2, z: 8 };
  let originalCamTarget = { x: 0, y: 1.5, z: 0 };
  let hoveredObject = null;

  // Camera target positions for each section
  const CAM_TARGETS = {
    entrance:   { pos: { x: 0,   y: 2.0, z: 5.5 }, look: { x: 0,   y: 1.8, z: 7.9 } },
    about:      { pos: { x: -3,  y: 1.8, z: -3.5 }, look: { x: -3,  y: 1.4, z: -6 } },
    projects_1: { pos: { x: -7,  y: 1.8, z: -2.5 }, look: { x: -7,  y: 1.4, z: -5 } },
    projects_2: { pos: { x: 3,   y: 1.8, z: -3.5 }, look: { x: 3,   y: 1.4, z: -6 } },
    projects_3: { pos: { x: 7,   y: 1.8, z: -0.5 }, look: { x: 7,   y: 1.4, z: -3 } },
    skills:     { pos: { x: 0,   y: 2.5, z: -4.5 }, look: { x: 0,   y: 2.5, z: -7.6 } },
    contact:    { pos: { x: -7,  y: 1.8, z: 1.5 },  look: { x: -7,  y: 1.4, z: -1 } },
    projects:   { pos: { x: -2,  y: 2.5, z: -2 },   look: { x: 0,   y: 1.5, z: -5 } },
    minigame:   { pos: { x: 0,   y: 1.8, z: 0.5 },  look: { x: 0,   y: 1.4, z: -2 } }
  };

  function init(sceneRef, cameraRef, rendererRef) {
    scene = sceneRef;
    camera = cameraRef;
    renderer = rendererRef;

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onClick);

    // Nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        navigateTo(target);
      });
    });

    // Back button
    document.getElementById('back-btn').addEventListener('click', goBack);

    // Panel close
    document.getElementById('panel-close').addEventListener('click', closePanel);
  }

  function onMouseMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickableObjects);

    if (intersects.length > 0) {
      const obj = intersects[0].object;
      if (obj !== hoveredObject) {
        // Unhover previous
        if (hoveredObject) unhoverObject(hoveredObject);
        hoveredObject = obj;
        hoverObject(obj);
        document.body.style.cursor = 'pointer';
      }
    } else {
      if (hoveredObject) {
        unhoverObject(hoveredObject);
        hoveredObject = null;
      }
      document.body.style.cursor = 'crosshair';
    }
  }

  function hoverObject(obj) {
    const id = obj.userData.id;
    const entry = objectMap[id];
    if (!entry) return;
    entry.hovered = true;
    if (!entry.originalLightIntensity && entry.screenLight) {
      entry.originalLightIntensity = entry.screenLight.intensity;
    }
    gsap.to(entry.screenMat, { emissiveIntensity: entry.baseIntensity * 2.5, duration: 0.3 });
    if (entry.screenLight && entry.originalLightIntensity) {
      gsap.to(entry.screenLight, { intensity: entry.originalLightIntensity * 2, duration: 0.3 });
    }
    gsap.to(obj.scale, { x: 1.03, y: 1.03, z: 1.03, duration: 0.2 });
  }

  function unhoverObject(obj) {
    const id = obj.userData.id;
    const entry = objectMap[id];
    if (!entry) return;
    entry.hovered = false;
    gsap.to(entry.screenMat, { emissiveIntensity: entry.baseIntensity, duration: 0.4 });
    if (entry.screenLight && entry.originalLightIntensity) {
      gsap.to(entry.screenLight, { intensity: entry.originalLightIntensity, duration: 0.4 });
    }
    gsap.to(obj.scale, { x: 1, y: 1, z: 1, duration: 0.3 });
  }

  function onClick(e) {
    if (isTransitioning) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickableObjects);

    if (intersects.length > 0) {
      const obj = intersects[0].object;
      const id = obj.userData.id;
      navigateTo(id);
    }
  }

  function navigateTo(id) {
    if (isTransitioning) return;

    // Check for click override (e.g. mini game)
    const objEntry = window.objectMap && window.objectMap[id];
    if (objEntry && objEntry.mesh && objEntry.mesh.userData.onClickOverride) {
      objEntry.mesh.userData.onClickOverride();
      return;
    }

    // Map nav shortcuts to actual IDs
    const navMap = {
      'projects': 'projects_1',
      'home': 'entrance'
    };
    const resolvedId = navMap[id] || id;

    const target = CAM_TARGETS[resolvedId];
    if (!target) return;

    isTransitioning = true;
    currentSection = resolvedId;

    // Show back button
    document.getElementById('back-btn').classList.remove('hidden');

    // Animate camera
    const lookTarget = new THREE.Vector3(target.look.x, target.look.y, target.look.z);

    gsap.to(camera.position, {
      x: target.pos.x,
      y: target.pos.y,
      z: target.pos.z,
      duration: 1.8,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.lookAt(lookTarget);
      },
      onComplete: () => {
        isTransitioning = false;
        // Show panel after camera arrives
        setTimeout(() => {
          CyberCafe.Panels.show(resolvedId);
        }, 200);
      }
    });
  }

  function goBack() {
    if (isTransitioning) return;
    isTransitioning = true;

    // Close panel
    closePanel();

    // Return camera to overview
    const lookTarget = new THREE.Vector3(originalCamTarget.x, originalCamTarget.y, originalCamTarget.z);

    gsap.to(camera.position, {
      x: originalCamPos.x,
      y: originalCamPos.y,
      z: originalCamPos.z,
      duration: 1.8,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.lookAt(lookTarget);
      },
      onComplete: () => {
        isTransitioning = false;
        currentSection = null;
        document.getElementById('back-btn').classList.add('hidden');
      }
    });
  }

  function closePanel() {
    document.getElementById('panel-overlay').classList.add('hidden');
  }

  return { init, navigateTo, goBack };
})();
