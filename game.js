const canvas = document.getElementById("gameCanvas");
const startButton = document.getElementById("startButton");
const startScreen = document.getElementById("startScreen");
const scoreLabel = document.getElementById("score");
const timeLabel = document.getElementById("time");
const ammoLabel = document.getElementById("ammo");
const messageLabel = document.getElementById("message");
const modeButton = document.getElementById("modeButton");
const crosshair = document.querySelector(".crosshair");

const MAGAZINE_SIZE = 20;
const STARTING_RESERVE = 100;
const RELOAD_DURATION = 1800;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc7d7);
scene.fog = new THREE.Fog(0x9bc7d7, 28, 75);

const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 100);
camera.position.set(0, 1.7, 12);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight(0xdff4ff, 0x5d5947, 2.1));
const sunlight = new THREE.DirectionalLight(0xffe6be, 3.2);
sunlight.position.set(-8, 15, 8);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x827c68, roughness: 1 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0xb9b5a8, roughness: 0.9 }),
  darkConcrete: new THREE.MeshStandardMaterial({ color: 0x77786f, roughness: 0.9 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x34434a, metalness: 0.55, roughness: 0.5 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x8c6440, roughness: 0.9 }),
  paint: new THREE.MeshStandardMaterial({ color: 0xd9c899, roughness: 0.8 }),
};

const gunMetal = new THREE.MeshStandardMaterial({ color: 0x2b3236, metalness: 0.55, roughness: 0.5 });
const gunDark = new THREE.MeshStandardMaterial({ color: 0x161a1c, metalness: 0.3, roughness: 0.7 });
const gunPolymer = new THREE.MeshStandardMaterial({ color: 0x24282a, roughness: 0.85 });
const gunBlack = new THREE.MeshStandardMaterial({ color: 0x101314, roughness: 0.8 });
const magazinePolymer = new THREE.MeshStandardMaterial({ color: 0x4c584e, roughness: 0.75 });
const opticGlass = new THREE.MeshBasicMaterial({
  color: 0xc8f4ff,
  transparent: true,
  opacity: 0.025,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const opticRim = new THREE.MeshBasicMaterial({
  color: 0xb9efff,
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
  side: THREE.DoubleSide,
});

function buildMagazine() {
  const magazine = new THREE.Group();
  const add = (geometry, material, x, y, z) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    magazine.add(part);
  };

  add(new THREE.BoxGeometry(0.15, 0.34, 0.18), magazinePolymer, 0, 0, 0);
  add(new THREE.BoxGeometry(0.11, 0.27, 0.008), gunDark, 0, -0.005, 0.094);
  for (let index = 0; index < 5; index += 1) {
    add(new THREE.BoxGeometry(0.11, 0.012, 0.01), gunMetal, 0, -0.105 + index * 0.05, 0.101);
  }
  add(new THREE.BoxGeometry(0.18, 0.045, 0.21), gunBlack, 0, -0.18, 0);
  add(new THREE.BoxGeometry(0.045, 0.018, 0.19), gunMetal, -0.03, 0.17, 0);
  add(new THREE.BoxGeometry(0.045, 0.018, 0.19), gunMetal, 0.03, 0.17, 0);

  return magazine;
}

function buildMK14() {
  const gun = new THREE.Group();
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    gun.add(m);
    return m;
  };

  add(new THREE.BoxGeometry(0.26, 0.24, 1.0), gunMetal, 0, 0, 0);
  add(new THREE.BoxGeometry(0.24, 0.18, 0.7), gunMetal, 0, -0.18, 0.05);
  add(new THREE.BoxGeometry(0.14, 0.06, 1.0), gunDark, 0, 0.16, 0);

  add(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 10), gunMetal, 0, 0.02, -1.15, Math.PI / 2);
  add(new THREE.CylinderGeometry(0.062, 0.062, 0.24, 10), gunDark, 0, 0.02, -1.85, Math.PI / 2);
  add(new THREE.BoxGeometry(0.04, 0.1, 0.04), gunBlack, 0, 0.12, -1.5);

  add(new THREE.BoxGeometry(0.26, 0.24, 0.7), gunPolymer, 0, -0.02, -0.55);
  add(new THREE.BoxGeometry(0.03, 0.05, 0.6), gunDark, -0.14, -0.02, -0.55);
  add(new THREE.BoxGeometry(0.03, 0.05, 0.6), gunDark, 0.14, -0.02, -0.55);

  add(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 12, 1, true), opticRim, 0, 0.27, -0.05, Math.PI / 2);
  for (const z of [-0.31, 0.17]) {
    const rim = add(new THREE.TorusGeometry(0.068, 0.003, 8, 24), opticRim, 0, 0.27, z);
    const lens = add(new THREE.CircleGeometry(0.065, 32), opticGlass, 0, 0.27, z);
    lens.renderOrder = 1;
    rim.renderOrder = 2;
  }
  add(new THREE.BoxGeometry(0.1, 0.06, 0.08), gunBlack, 0, 0.19, -0.18);
  add(new THREE.BoxGeometry(0.1, 0.06, 0.08), gunBlack, 0, 0.19, 0.08);

  const magazine = buildMagazine();
  magazine.position.set(0, -0.32, 0.12);
  gun.add(magazine);
  const spareMagazine = magazine.clone(true);
  spareMagazine.visible = false;
  gun.add(spareMagazine);
  gun.userData.magazine = magazine;
  gun.userData.spareMagazine = spareMagazine;
  gun.userData.magazineHome = magazine.position.clone();
  gun.userData.magazineRemoved = magazine.position.clone().add(new THREE.Vector3(0, -0.34, 0.08));
  gun.userData.spareMagazineStart = magazine.position.clone().add(new THREE.Vector3(0, -0.42, 0.14));

  add(new THREE.BoxGeometry(0.1, 0.04, 0.22), gunDark, 0, -0.28, 0.32);
  add(new THREE.BoxGeometry(0.03, 0.12, 0.05), gunBlack, 0, -0.3, 0.32);

  add(new THREE.BoxGeometry(0.15, 0.36, 0.18), gunPolymer, 0, -0.32, 0.4, 0.35);
  add(new THREE.BoxGeometry(0.18, 0.2, 0.5), gunPolymer, 0, -0.02, 0.62);
  add(new THREE.BoxGeometry(0.06, 0.22, 0.12), gunBlack, 0, -0.02, 0.88);
  add(new THREE.BoxGeometry(0.1, 0.04, 0.05), gunDark, 0, 0.05, 0.5);

  const flash = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.3, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9 })
  );
  flash.rotation.x = -Math.PI / 2;
  flash.position.set(0, 0.02, -2.05);
  flash.visible = false;
  gun.add(flash);
  gun.userData.flash = flash;

  gun.traverse((obj) => { obj.castShadow = false; });
  return gun;
}

function box(width, height, depth, material, x, y, z, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), materials.ground);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

box(30, 0.25, 30, materials.concrete, 0, -0.02, -3, false);
box(0.16, 0.02, 30, materials.paint, -3.2, 0.12, -3, false);
box(0.16, 0.02, 30, materials.paint, 3.2, 0.12, -3, false);

for (let index = 0; index < 7; index += 1) {
  const z = 7 - index * 6;
  box(6.7, 0.035, 0.08, materials.paint, 0, 0.15, z, false);
}

box(0.3, 5, 34, materials.darkConcrete, -8, 2.5, -4);
box(0.3, 5, 34, materials.darkConcrete, 8, 2.5, -4);
box(16.3, 0.3, 0.45, materials.steel, 0, 4.9, -4);

for (const side of [-1, 1]) {
  box(1.1, 1.15, 1.5, materials.steel, side * 4.7, 0.58, 8);
  box(0.12, 0.08, 1.3, materials.paint, side * 4.7, 1.18, 8, false);
  for (let post = 0; post < 5; post += 1) {
    box(0.13, 1.2, 0.13, materials.steel, side * 7.65, 0.6, 9 - post * 6);
  }
}

for (let index = 0; index < 4; index += 1) {
  const z = -3 - index * 7;
  box(14, 0.08, 0.08, materials.steel, 0, 3.3, z);
  for (const x of [-6.6, 6.6]) {
    box(0.08, 3.3, 0.08, materials.steel, x, 1.65, z);
  }
}

const targetGroups = [];
const targetMeshes = [];
const ringMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x273b4d, roughness: 0.75 }),
  new THREE.MeshStandardMaterial({ color: 0xf2eee1, roughness: 0.7 }),
  new THREE.MeshStandardMaterial({ color: 0xc84435, roughness: 0.7 }),
  new THREE.MeshStandardMaterial({ color: 0xf2eee1, roughness: 0.7 }),
  new THREE.MeshStandardMaterial({ color: 0xd49b36, roughness: 0.7 }),
  new THREE.MeshStandardMaterial({ color: 0x252a2b, roughness: 0.7 }),
];

const targetPositions = [
  [-5.2, -15], [-1.8, -20], [2, -17], [5.1, -24], [0, -29],
];

targetPositions.forEach(([x, z], targetIndex) => {
  const group = new THREE.Group();
  group.position.set(x, 1.8, z);
  scene.add(group);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.8, 8), materials.steel);
  post.position.y = -1.05;
  post.castShadow = true;
  group.add(post);

  const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.6, 0.16), materials.wood);
  board.position.z = -0.18;
  board.castShadow = true;
  group.add(board);

  const target = new THREE.Group();
  target.position.z = 0.02;
  group.add(target);
  const radii = [0.61, 0.5, 0.39, 0.28, 0.17, 0.075];
  radii.forEach((radius, ringIndex) => {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 48),
      ringMaterials[ringIndex],
    );
    disc.position.z = ringIndex * 0.008;
    disc.userData.targetIndex = targetIndex;
    disc.userData.radius = radius;
    target.add(disc);
    targetMeshes.push(disc);
  });
  targetGroups.push(group);
});

const mk14 = buildMK14();
camera.add(mk14);

function updateMagazineAnimation(progress, reloading) {
  const { magazine, spareMagazine, magazineHome, magazineRemoved, spareMagazineStart } = mk14.userData;
  const motion = reloading ? Math.sin(Math.PI * progress) : 0;

  if (!reloading) {
    magazine.visible = true;
    magazine.position.copy(magazineHome);
    spareMagazine.visible = false;
    spareMagazine.position.copy(magazineHome);
    return motion;
  }

  if (progress < 0.28) {
    const removal = THREE.MathUtils.smoothstep(progress / 0.28, 0, 1);
    magazine.visible = true;
    magazine.position.lerpVectors(magazineHome, magazineRemoved, removal);
    spareMagazine.visible = false;
  } else if (progress < 0.42) {
    magazine.visible = false;
    spareMagazine.visible = false;
  } else {
    const insertion = THREE.MathUtils.smoothstep((progress - 0.42) / 0.4, 0, 1);
    magazine.visible = false;
    spareMagazine.visible = true;
    spareMagazine.position.lerpVectors(spareMagazineStart, magazineHome, insertion);
  }

  return motion;
}

const hipPos = new THREE.Vector3(0.34, -0.30, -0.85);
const aimPos = new THREE.Vector3(0, -0.27, -0.28);
const hipRot = new THREE.Euler(0.04, 0.10, 0);
const aimRot = new THREE.Euler(0, 0, 0);
let aiming = false;
let aimBlend = 0;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(0, 0);
const clock = new THREE.Clock();
let active = false;
let fireHeld = false;
let firingMode = "single";
let score = 0;
let timeLeft = 60;
let magazineAmmo = MAGAZINE_SIZE;
let reserveAmmo = STARTING_RESERVE;
let reloadStartedAt = 0;
let reloadCompleteAt = 0;
let yaw = 0;
let pitch = 0;
let lastShot = 0;
let flashUntil = 0;

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function updateHud() {
  scoreLabel.textContent = String(score).padStart(3, "0");
  timeLabel.textContent = `${Math.ceil(timeLeft)}s`;
  ammoLabel.textContent = `${magazineAmmo} / ${reserveAmmo}`;
  if (modeButton) {
    modeButton.textContent = firingMode === "single" ? "单发 · L" : "全自动 · P";
    modeButton.setAttribute("aria-label", `当前${firingMode === "single" ? "单发" : "全自动"}模式`);
  }
}

function setMode(mode) {
  if (firingMode === mode) return;
  firingMode = mode;
  fireHeld = false;
  updateHud();
  messageLabel.textContent = mode === "single" ? "单发模式" : "全自动模式";
}

function reloadMagazine(automatic = false) {
  if (!active || reloadCompleteAt > 0 || magazineAmmo === MAGAZINE_SIZE) return;
  if (reserveAmmo === 0) {
    messageLabel.textContent = "没有备弹";
    return;
  }

  fireHeld = false;
  reloadStartedAt = performance.now();
  reloadCompleteAt = performance.now() + RELOAD_DURATION;
  messageLabel.textContent = automatic ? "弹匣已空 · 正在自动换弹" : "正在换弹";
}

function finishGame() {
  active = false;
  fireHeld = false;
  aiming = false;
  reloadStartedAt = 0;
  reloadCompleteAt = 0;
  updateMagazineAnimation(0, false);
  document.exitPointerLock?.();
  startScreen.classList.remove("hidden");
  document.getElementById("startTitle").textContent = "训练结束";
  startButton.textContent = "再来一局";
  messageLabel.textContent = `本轮得分 ${score} · 点击重新开始`;
}

function shoot() {
  const interval = firingMode === "auto" ? 110 : 180;
  const now = performance.now();
  if (!active || reloadCompleteAt > 0 || now - lastShot < interval) return;
  if (magazineAmmo === 0) {
    reloadMagazine(true);
    return;
  }

  lastShot = now;
  flashUntil = lastShot + 75;
  magazineAmmo -= 1;
  updateHud();
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(targetMeshes, false);
  if (hits.length === 0) {
    messageLabel.textContent = "未命中 — 稳住准星";
  } else {
    const hit = hits[0];
    const localHit = hit.object.worldToLocal(hit.point.clone());
    const ringDistance = Math.hypot(localHit.x, localHit.y);
    const points = ringDistance < 0.075 ? 10
      : ringDistance < 0.17 ? 8
      : ringDistance < 0.28 ? 6
      : ringDistance < 0.39 ? 4
      : ringDistance < 0.5 ? 2 : 1;
    score += points;
    const targetIndex = hit.object.userData.targetIndex;
    targetGroups[targetIndex].visible = false;
    messageLabel.textContent = `命中 +${points}`;
    updateHud();
    window.setTimeout(() => {
      if (active) {
        const target = targetGroups[targetIndex];
        target.position.x = (Math.random() - 0.5) * 11;
        target.position.z = -14 - Math.random() * 18;
        target.visible = true;
      }
    }, 850);
  }

  if (magazineAmmo === 0) reloadMagazine(true);
}

startButton.addEventListener("click", () => {
  score = 0;
  timeLeft = 60;
  magazineAmmo = MAGAZINE_SIZE;
  reserveAmmo = STARTING_RESERVE;
  reloadStartedAt = 0;
  reloadCompleteAt = 0;
  updateMagazineAnimation(0, false);
  yaw = 0;
  pitch = 0;
  aiming = false;
  aimBlend = 0;
  targetGroups.forEach((target) => { target.visible = true; });
  camera.position.set(0, 1.7, 12);
  camera.rotation.set(0, 0, 0);
  active = true;
  document.getElementById("startTitle").textContent = "3D 靶场";
  startScreen.classList.add("hidden");
  messageLabel.textContent = "右键射击 · 按住左键瞄准";
  updateHud();
  canvas.requestPointerLock?.();
});

if (modeButton) {
  modeButton.addEventListener("click", () => {
    setMode(firingMode === "single" ? "auto" : "single");
  });
}

canvas.addEventListener("pointerdown", (event) => {
  if (!active) return;
  if (event.button === 0) {
    aiming = true;
    return;
  }
  if (event.button !== 2) return;
  fireHeld = true;
  if (firingMode === "single") shoot();
});

canvas.addEventListener("contextmenu", (event) => { event.preventDefault(); });
window.addEventListener("pointerup", (event) => {
  if (event.button === 0) aiming = false;
  if (event.button === 2) fireHeld = false;
});
window.addEventListener("blur", () => { fireHeld = false; aiming = false; });

document.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (event.code === "KeyP") setMode("auto");
  if (event.code === "KeyL") setMode("single");
  if (event.code === "KeyR") reloadMagazine();
});

document.addEventListener("mousemove", (event) => {
  if (!active || document.pointerLockElement !== canvas) return;
  yaw -= event.movementX * 0.002;
  pitch -= event.movementY * 0.002;
  pitch = Math.max(-0.45, Math.min(0.45, pitch));
  camera.rotation.set(pitch, yaw, 0, "YXZ");
});

window.addEventListener("resize", resize);
resize();
updateHud();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (active) {
    if (reloadCompleteAt > 0 && performance.now() >= reloadCompleteAt) {
      const roundsToLoad = Math.min(MAGAZINE_SIZE - magazineAmmo, reserveAmmo);
      magazineAmmo += roundsToLoad;
      reserveAmmo -= roundsToLoad;
      reloadStartedAt = 0;
      reloadCompleteAt = 0;
      updateMagazineAnimation(0, false);
      messageLabel.textContent = "换弹完成";
      updateHud();
    }

    timeLeft -= delta;
    if (fireHeld && firingMode === "auto") shoot();
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHud();
      finishGame();
    } else {
      updateHud();
      targetGroups.forEach((target, index) => {
        if (target.visible) target.position.y = 1.8 + Math.sin(clock.getElapsedTime() * 1.2 + index) * 0.08;
      });
    }
  }

  aimBlend += ((aiming ? 1 : 0) - aimBlend) * 0.15;
  crosshair.classList.toggle("aiming", aiming);
  mk14.position.lerpVectors(hipPos, aimPos, aimBlend);
  mk14.rotation.set(
    hipRot.x + (aimRot.x - hipRot.x) * aimBlend,
    hipRot.y + (aimRot.y - hipRot.y) * aimBlend,
    hipRot.z + (aimRot.z - hipRot.z) * aimBlend
  );
  const reloadProgress = reloadStartedAt > 0
    ? Math.min(1, (performance.now() - reloadStartedAt) / RELOAD_DURATION)
    : 0;
  const reloadMotion = updateMagazineAnimation(reloadProgress, reloadStartedAt > 0);
  mk14.position.x -= reloadMotion * 0.34;
  mk14.position.y += reloadMotion * 0.75;
  mk14.position.z -= reloadMotion * 0.45;
  mk14.rotation.x += reloadMotion * 0.12;
  mk14.rotation.z += reloadMotion * 0.1;
  const baseFov = THREE.MathUtils.degToRad(68);
  const twoXZoomFov = 2 * Math.atan(Math.tan(baseFov / 2) / 2);
  camera.fov = THREE.MathUtils.radToDeg(
    THREE.MathUtils.lerp(baseFov, twoXZoomFov, aimBlend),
  );
  camera.updateProjectionMatrix();

  const firing = performance.now() < flashUntil;
  const flash = mk14.userData.flash;
  flash.visible = firing;

  mk14.position.z += firing ? 0.03 : 0;
  mk14.position.y += firing ? 0.015 : Math.sin(clock.getElapsedTime() * 2.2) * 0.008;
  mk14.rotation.x += firing ? -0.04 : 0;

  renderer.render(scene, camera);
}

animate();


document.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === "Digit1" || event.code === "Numpad1") window.location.assign("/");
  if (event.code === "Digit2" || event.code === "Numpad2") window.location.assign("/game/");
});
