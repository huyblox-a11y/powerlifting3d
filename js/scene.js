import * as THREE from 'three';

export const RACK_CONFIG = {
  postX: 0.56,
  postZ: -0.32,
  barDockZ: -0.26,
  barDockY: 1.42,
  safetyY: 0.84,
  safetyFrontZ: 0.58,
  standZ: 0.24,
};

export const BENCH_CONFIG = {
  padTopY: 0.44,
  padWidth: 0.3,
  padHeight: 0.06,
  padLength: 1.22,
  padCenterZ: 0.06,
  postX: 0.56,
  postZ: -0.38,
  barDockZ: -0.32,
  barDockY: 0.96,
  barLockoutZ: -0.22,
  barLockoutY: 1.00,
  barChestZ: -0.06,
  barChestY: 0.70,
  safetyY: 0.68,
  safetyFrontZ: 0.24,
  lifterHipZ: 0.25,
};

export const DEADLIFT_CONFIG = {
  standZ: 0.02,
  barFloorY: 0.225,
  barZ: 0.24,
  barLockoutY: 0.91,
  barLockoutZ: 0.16,
};

function createWoodPlatformTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base warm oak color
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(0, 0, 512, 512);

  // Wooden planks
  const plankCount = 12;
  const plankH = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = (i % 3) * 8 - 8;
    ctx.fillStyle = `rgb(${156 + shade}, ${107 + Math.round(shade * 0.7)}, ${63 + Math.round(shade * 0.4)})`;
    ctx.fillRect(0, i * plankH, 512, plankH - 2);

    // Subtle grain lines
    ctx.strokeStyle = 'rgba(65, 38, 16, 0.18)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      const y = i * plankH + 5 + g * (plankH / 7);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (g % 2 === 0 ? 3 : -3), 340, y + (g % 2 === 0 ? -2 : 2), 512, y);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(42, 24, 10, 0.45)';
    ctx.fillRect(0, (i + 1) * plankH - 2, 512, 2);
  }

  // Center emblem line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 476);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawBannerCanvas(canvas, arenaTitle = 'SQUAT ARENA', stageText = 'IRON CHAMPIONSHIP • STAGE 2') {
  const ctx = canvas.getContext('2d');

  // Dark gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 1024, 384);
  grad.addColorStop(0, '#0f1624');
  grad.addColorStop(0.5, '#1b263b');
  grad.addColorStop(1, '#0f1624');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 384);

  // Diagonal low-poly stripes
  ctx.fillStyle = 'rgba(245, 185, 66, 0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(280, 0);
  ctx.lineTo(120, 384);
  ctx.lineTo(0, 384);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(1024, 0);
  ctx.lineTo(744, 0);
  ctx.lineTo(904, 384);
  ctx.lineTo(1024, 384);
  ctx.closePath();
  ctx.fill();

  // Accent bars
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(140, 56, 744, 6);
  ctx.fillRect(140, 322, 744, 6);

  // Typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5b942';
  ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(stageText, 512, 118);

  ctx.fillStyle = '#f4f7fb';
  ctx.font = '900 84px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(arenaTitle, 512, 218);

  ctx.fillStyle = '#98a4b8';
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('POWERLIFTING SIMULATOR 3D', 512, 282);
}

function createBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  drawBannerCanvas(canvas, 'SQUAT ARENA', 'IRON CHAMPIONSHIP • STAGE 2');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, canvas };
}

const CAMERA_PRESETS = {
  SQUAT: {
    arena: { pos: new THREE.Vector3(2.85, 2.05, 3.65), target: new THREE.Vector3(0, 1.02, 0.05) },
    side: { pos: new THREE.Vector3(3.6, 1.32, 0.25), target: new THREE.Vector3(0, 0.92, 0.12) },
    front: { pos: new THREE.Vector3(0.0, 1.68, 4.15), target: new THREE.Vector3(0, 1.06, -0.05) },
  },
  BENCH: {
    // 45-degree diagonal view clearly showing the bar lowering to the chest and pressing up
    arena: { pos: new THREE.Vector3(2.3, 1.68, 2.25), target: new THREE.Vector3(0, 0.74, -0.08) },
    side: { pos: new THREE.Vector3(3.15, 0.98, -0.05), target: new THREE.Vector3(0, 0.72, -0.05) },
    front: { pos: new THREE.Vector3(0.0, 1.52, 2.85), target: new THREE.Vector3(0, 0.74, -0.08) },
  },
  DEADLIFT: {
    arena: { pos: new THREE.Vector3(2.75, 1.68, 3.35), target: new THREE.Vector3(0, 0.78, 0.12) },
    side: { pos: new THREE.Vector3(3.35, 1.04, 0.18), target: new THREE.Vector3(0, 0.72, 0.16) },
    front: { pos: new THREE.Vector3(0.0, 1.38, 3.65), target: new THREE.Vector3(0, 0.80, 0.12) },
  },
};

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090d14');
  scene.fog = new THREE.FogExp2('#090d14', 0.058);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  let currentLiftType = 'SQUAT';
  let currentCamMode = 'arena';

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
  camera.position.copy(CAMERA_PRESETS.SQUAT.arena.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Camera smoothing & shake state
  const currentCamTarget = CAMERA_PRESETS.SQUAT.arena.target.clone();
  const desiredCamPos = CAMERA_PRESETS.SQUAT.arena.pos.clone();
  const desiredCamTarget = CAMERA_PRESETS.SQUAT.arena.target.clone();
  let shakeAmount = 0;

  // Lighting
  const ambient = new THREE.AmbientLight('#8aa0c2', 0.38);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight('#c8dcff', '#1c1814', 0.36);
  scene.add(hemi);

  // Overhead hero spotlight
  const spotMain = new THREE.SpotLight('#fff4de', 42, 18, Math.PI * 0.24, 0.52, 1.25);
  spotMain.position.set(0.3, 6.2, 1.65);
  spotMain.target.position.set(0, 0.8, 0.1);
  spotMain.castShadow = true;
  spotMain.shadow.mapSize.set(2048, 2048);
  spotMain.shadow.camera.near = 1.5;
  spotMain.shadow.camera.far = 14;
  spotMain.shadow.bias = -0.0004;
  scene.add(spotMain);
  scene.add(spotMain.target);

  // Cool blue rim light from behind-left
  const rimLeft = new THREE.DirectionalLight('#4f9cf9', 1.1);
  rimLeft.position.set(-4.5, 3.6, -2.8);
  scene.add(rimLeft);

  // Warm accent rim light from right
  const rimRight = new THREE.DirectionalLight('#f5b942', 0.72);
  rimRight.position.set(4.2, 2.8, -1.6);
  scene.add(rimRight);

  // Soft volumetric spotlight cone
  const coneGeo = new THREE.ConeGeometry(2.65, 6.1, 24, 1, true);
  const coneMat = new THREE.MeshBasicMaterial({
    color: '#ffeec9',
    transparent: true,
    opacity: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.set(0.12, 3.15, 0.55);
  cone.rotation.x = -0.22;
  scene.add(cone);

  // Arena Floor
  const floorGeo = new THREE.PlaneGeometry(36, 36);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#10151f',
    roughness: 0.82,
    metalness: 0.14,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.08;
  floor.receiveShadow = true;
  scene.add(floor);

  // Competition Platform (Top surface at y = 0)
  const platformGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1e2430', roughness: 0.55, metalness: 0.4, flatShading: true });
  const sideCarpetMat = new THREE.MeshStandardMaterial({ color: '#7a2029', roughness: 0.92, metalness: 0.04, flatShading: true });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlatformTexture(),
    roughness: 0.62,
    metalness: 0.06,
  });

  // Steel outer base
  const outerBase = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.08, 2.72), frameMat);
  outerBase.position.y = -0.04;
  outerBase.receiveShadow = true;
  outerBase.castShadow = true;
  platformGroup.add(outerBase);

  // Center wood deck
  const woodDeck = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.082, 2.52), woodMat);
  woodDeck.position.y = -0.04;
  woodDeck.receiveShadow = true;
  platformGroup.add(woodDeck);

  // Red rubber side mats
  const matGeo = new THREE.BoxGeometry(0.78, 0.082, 2.52);
  const leftMat = new THREE.Mesh(matGeo, sideCarpetMat);
  leftMat.position.set(-1.265, -0.04, 0);
  leftMat.receiveShadow = true;
  platformGroup.add(leftMat);

  const rightMat = new THREE.Mesh(matGeo, sideCarpetMat);
  rightMat.position.set(1.265, -0.04, 0);
  rightMat.receiveShadow = true;
  platformGroup.add(rightMat);

  // Subtle brass corner accents
  const cornerMat = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.35, metalness: 0.7 });
  const stripGeo = new THREE.BoxGeometry(3.54, 0.018, 0.03);
  const frontStrip = new THREE.Mesh(stripGeo, cornerMat);
  frontStrip.position.set(0, -0.004, 1.355);
  platformGroup.add(frontStrip);
  const backStrip = new THREE.Mesh(stripGeo, cornerMat);
  backStrip.position.set(0, -0.004, -1.355);
  platformGroup.add(backStrip);

  scene.add(platformGroup);

  // Squat Rack (IPF Combo-style Low-poly)
  const rackGroup = buildSquatRack();
  scene.add(rackGroup);

  // Bench Press Station (hidden by default until BENCH mode)
  const benchGroup = buildBenchPress();
  benchGroup.visible = false;
  scene.add(benchGroup);

  // Backdrop Wall & Banner + Overhead Truss
  const { stageLights, bannerTex, bannerCanvas } = buildArenaBackdrop(scene);

  // Resize listener
  function handleResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  function applyCameraTarget() {
    const liftPresets = CAMERA_PRESETS[currentLiftType] || CAMERA_PRESETS.SQUAT;
    const preset = liftPresets[currentCamMode] || liftPresets.arena;
    desiredCamPos.copy(preset.pos);
    desiredCamTarget.copy(preset.target);
  }

  function setCameraMode(mode) {
    currentCamMode = mode;
    applyCameraTarget();
  }

  function setLiftMode(liftType) {
    currentLiftType = liftType;
    rackGroup.visible = liftType === 'SQUAT';
    benchGroup.visible = liftType === 'BENCH';

    const titleMap = {
      SQUAT: 'SQUAT ARENA',
      BENCH: 'BENCH ARENA',
      DEADLIFT: 'DEADLIFT ARENA',
    };
    drawBannerCanvas(bannerCanvas, titleMap[liftType] || 'SQUAT ARENA', 'IRON CHAMPIONSHIP • STAGE 2');
    bannerTex.needsUpdate = true;

    applyCameraTarget();
  }

  function addShake(amount) {
    shakeAmount = Math.max(shakeAmount, amount);
  }

  function setStageLights(lights) {
    stageLights.forEach((mesh, i) => {
      const val = lights[i];
      if (val === 'white') {
        mesh.material.color.set('#ffffff');
        mesh.material.emissive.set('#ffffff');
        mesh.material.emissiveIntensity = 1.65;
      } else if (val === 'red') {
        mesh.material.color.set('#ff4757');
        mesh.material.emissive.set('#ff2e43');
        mesh.material.emissiveIntensity = 1.65;
      } else {
        mesh.material.color.set('#2b3342');
        mesh.material.emissive.set('#11151d');
        mesh.material.emissiveIntensity = 0.25;
      }
    });
  }

  function update(dt) {
    const lerpAlpha = 1 - Math.exp(-dt * 5.2);
    camera.position.lerp(desiredCamPos, lerpAlpha);
    currentCamTarget.lerp(desiredCamTarget, lerpAlpha);

    if (shakeAmount > 0.001) {
      const ox = (Math.random() - 0.5) * shakeAmount;
      const oy = (Math.random() - 0.5) * shakeAmount;
      camera.lookAt(currentCamTarget.x + ox, currentCamTarget.y + oy, currentCamTarget.z);
      shakeAmount = Math.max(0, shakeAmount - dt * 0.45);
    } else {
      camera.lookAt(currentCamTarget);
    }

    renderer.render(scene, camera);
  }

  function dispose() {
    window.removeEventListener('resize', handleResize);
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    setCameraMode,
    setLiftMode,
    setStageLights,
    addShake,
    update,
    dispose,
  };
}

function buildSquatRack() {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#2b323f', roughness: 0.45, metalness: 0.65, flatShading: true });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.42, metalness: 0.35, flatShading: true });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#bfc7d5', roughness: 0.25, metalness: 0.85, flatShading: true });

  const { postX, postZ, barDockY, safetyY, safetyFrontZ } = RACK_CONFIG;

  [-1, 1].forEach((side) => {
    const x = side * postX;

    // Base runner
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 1.32), steelMat);
    base.position.set(x, 0.04, 0.08);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Upright post (slightly angled back for authentic combo-rack look)
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.88, 0.085), steelMat);
    post.position.set(x, 0.94, postZ);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    // Rear angled brace
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), steelMat);
    brace.position.set(x, 0.34, postZ - 0.19);
    brace.rotation.x = 0.56;
    brace.castShadow = true;
    group.add(brace);

    // Red top cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.06, 0.098), accentMat);
    cap.position.set(x, 1.9, postZ);
    group.add(cap);

    // J-hook cradle
    const hookBack = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.16, 0.03), accentMat);
    hookBack.position.set(x, barDockY - 0.03, postZ + 0.055);
    group.add(hookBack);

    const hookLip = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.03, 0.11), accentMat);
    hookLip.position.set(x, barDockY - 0.055, postZ + 0.085);
    group.add(hookLip);

    // Safety spotter arm extending forward
    const safetyLen = safetyFrontZ - postZ;
    const safety = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, safetyLen), chromeMat);
    safety.position.set(x, safetyY - 0.03, postZ + safetyLen / 2);
    safety.castShadow = true;
    safety.receiveShadow = true;
    group.add(safety);

    // Safety front lip
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.08, 0.035), accentMat);
    lip.position.set(x, safetyY + 0.01, safetyFrontZ);
    group.add(lip);
  });

  // Low crossbeam connecting the rack uprights
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(postX * 2 + 0.08, 0.08, 0.08), steelMat);
  crossBeam.position.set(0, 0.12, postZ - 0.18);
  crossBeam.castShadow = true;
  crossBeam.receiveShadow = true;
  group.add(crossBeam);

  // Subtle decorative rack jack plates
  const plateGeo = new THREE.BoxGeometry(0.16, 0.16, 0.06);
  const logoPlate = new THREE.Mesh(plateGeo, accentMat);
  logoPlate.position.set(0, 0.12, postZ - 0.14);
  group.add(logoPlate);

  return group;
}

function buildBenchPress() {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#2b323f', roughness: 0.45, metalness: 0.65, flatShading: true });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.42, metalness: 0.35, flatShading: true });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#bfc7d5', roughness: 0.25, metalness: 0.85, flatShading: true });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#1b2028', roughness: 0.72, metalness: 0.08, flatShading: true });

  const { padTopY, padWidth, padHeight, padLength, padCenterZ, postX, postZ, barDockY, safetyY, safetyFrontZ } = BENCH_CONFIG;

  // Leather bench pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(padWidth, padHeight, padLength), leatherMat);
  pad.position.set(0, padTopY - padHeight / 2, padCenterZ);
  pad.castShadow = true;
  pad.receiveShadow = true;
  group.add(pad);

  // Subtle red competition side trim on pad
  [-1, 1].forEach((side) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, padLength - 0.04), accentMat);
    trim.position.set(side * (padWidth / 2 + 0.002), padTopY - padHeight + 0.018, padCenterZ);
    group.add(trim);
  });

  // Central spine beam under the pad
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.065, padLength - 0.14), steelMat);
  spine.position.set(0, padTopY - padHeight - 0.032, padCenterZ);
  spine.castShadow = true;
  group.add(spine);

  // Front pedestal leg (T-foot)
  const frontLegH = padTopY - padHeight - 0.065;
  const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.085, frontLegH, 0.085), steelMat);
  frontLeg.position.set(0, frontLegH / 2 + 0.04, padCenterZ + padLength * 0.36);
  frontLeg.castShadow = true;
  group.add(frontLeg);

  const frontFoot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.1), steelMat);
  frontFoot.position.set(0, 0.0225, padCenterZ + padLength * 0.36);
  frontFoot.receiveShadow = true;
  group.add(frontFoot);

  // Rear pedestal connecting bench spine to rack crossbeam
  const rearLeg = new THREE.Mesh(new THREE.BoxGeometry(0.09, frontLegH, 0.09), steelMat);
  rearLeg.position.set(0, frontLegH / 2 + 0.04, postZ + 0.02);
  rearLeg.castShadow = true;
  group.add(rearLeg);

  // Spotter platform at rear behind uprights (for authentic IPF look)
  const spotterDeck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.34), steelMat);
  spotterDeck.position.set(0, 0.02, postZ - 0.24);
  spotterDeck.receiveShadow = true;
  group.add(spotterDeck);

  // Side uprights + base runners + J-hooks + safety spotter bars
  [-1, 1].forEach((side) => {
    const x = side * postX;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 1.02), steelMat);
    base.position.set(x, 0.0375, postZ + 0.26);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.08), steelMat);
    post.position.set(x, 0.59, postZ);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.05, 0.092), accentMat);
    cap.position.set(x, 1.19, postZ);
    group.add(cap);

    // Bench J-hook cradle
    const hookBack = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.03), accentMat);
    hookBack.position.set(x, barDockY - 0.02, postZ + 0.052);
    group.add(hookBack);

    const hookLip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.105), accentMat);
    hookLip.position.set(x, barDockY - 0.048, postZ + 0.082);
    group.add(hookLip);

    // Safety spotter arm
    const safetyLen = safetyFrontZ - postZ;
    const safety = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, safetyLen), chromeMat);
    safety.position.set(x, safetyY - 0.03, postZ + safetyLen / 2);
    safety.castShadow = true;
    safety.receiveShadow = true;
    group.add(safety);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.07, 0.03), accentMat);
    lip.position.set(x, safetyY + 0.005, safetyFrontZ);
    group.add(lip);
  });

  // Low crossbeam connecting the bench uprights
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(postX * 2 + 0.08, 0.075, 0.075), steelMat);
  crossBeam.position.set(0, 0.075, postZ);
  crossBeam.castShadow = true;
  crossBeam.receiveShadow = true;
  group.add(crossBeam);

  return group;
}

function buildArenaBackdrop(scene) {
  const wallMat = new THREE.MeshStandardMaterial({ color: '#111826', roughness: 0.9, metalness: 0.1 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#1b2434', roughness: 0.65, metalness: 0.35, flatShading: true });

  // Main back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 5.2, 0.2), wallMat);
  backWall.position.set(0, 2.52, -3.1);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Competition Banner
  const { tex: bannerTex, canvas: bannerCanvas } = createBannerTexture();
  const bannerMat = new THREE.MeshStandardMaterial({
    map: bannerTex,
    roughness: 0.55,
    metalness: 0.08,
    emissive: '#101828',
    emissiveIntensity: 0.35,
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), bannerMat);
  banner.position.set(0, 2.15, -2.98);
  scene.add(banner);

  // Side architectural pillars
  [-3.25, 3.25].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), pillarMat);
    pillar.position.set(x, 2.52, -2.92);
    pillar.castShadow = true;
    scene.add(pillar);
  });

  // Overhead lighting truss
  const trussMat = new THREE.MeshStandardMaterial({ color: '#222b3a', roughness: 0.5, metalness: 0.7 });
  const trussBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.18), trussMat);
  trussBar.position.set(0, 4.45, 0.15);
  scene.add(trussBar);

  // Lamp housing under truss
  const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.22, 8), trussMat);
  lampHousing.position.set(0.12, 4.3, 0.55);
  lampHousing.rotation.x = -0.22;
  scene.add(lampHousing);

  // Stage 3D Referee Lights bar (above banner)
  const lightBox = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 0.22), pillarMat);
  lightBox.position.set(0, 3.55, -2.88);
  scene.add(lightBox);

  const stageLights = [];
  [-0.5, 0, 0.5].forEach((x) => {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#2b3342',
      emissive: '#11151d',
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), bulbMat);
    bulb.position.set(x, 3.55, -2.76);
    scene.add(bulb);
    stageLights.push(bulb);
  });

  return { stageLights, bannerTex, bannerCanvas };
}
