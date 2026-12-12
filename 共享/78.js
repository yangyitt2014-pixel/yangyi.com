import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const style = document.createElement("style");
style.textContent = `
  :root { color-scheme: dark; font-family: "PingFang SC","Microsoft YaHei",system-ui,sans-serif; --paper:#f0e5d1; --muted:#c3b9a7; --accent:#c79a5b; }
  * { box-sizing:border-box; }
  html,body { width:100%;height:100%;margin:0;overflow:hidden;background:#111a1b;color:var(--paper); }
  #scene { position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none; }
  .vignette { position:fixed;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(8,13,14,.58),transparent 43%,transparent 76%,rgba(8,13,14,.28)),linear-gradient(0deg,rgba(8,13,14,.48),transparent 33%,rgba(8,13,14,.12)); }
  .topbar { position:fixed;inset:0 0 auto;display:flex;align-items:flex-start;justify-content:space-between;padding:28px 34px;pointer-events:none; }
  .brand { display:flex;gap:14px;align-items:center; }
  .seal { width:44px;height:44px;display:grid;place-items:center;border:1px solid rgba(222,181,117,.75);color:#e8c58f;font:19px serif;transform:rotate(-8deg);background:rgba(97,48,36,.48); }
  .eyebrow { color:#d7b681;letter-spacing:.24em;font-size:10px; }
  h1 { margin:4px 0 0;font-size:clamp(20px,2.1vw,29px);font-weight:500;letter-spacing:.12em; }
  .chapter { text-align:right;color:var(--muted);font-size:12px;line-height:1.8;letter-spacing:.1em; }
  .chapter strong { display:block;color:var(--paper);font-size:14px;font-weight:500; }
  .left-panel { position:fixed;left:34px;top:31%;width:min(310px,38vw);padding:18px 20px;border-left:2px solid var(--accent);background:linear-gradient(90deg,rgba(15,22,22,.77),rgba(15,22,22,.24)); }
  .section-label { color:#dfb879;font-size:10px;letter-spacing:.24em; }
  .left-panel h2 { margin:9px 0 7px;font-size:clamp(22px,2.7vw,34px);font-weight:400;letter-spacing:.09em; }
  .left-panel p { margin:0;color:#d0c7b8;font-size:13px;line-height:1.85; }
  .objective { display:flex;gap:11px;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid rgba(236,223,198,.17);color:#e8d7b9;font-size:12px; }
  .objective i { width:7px;height:7px;border-radius:50%;background:#d39b51;box-shadow:0 0 12px #d39b51; }
  .right-note { position:fixed;right:34px;top:31%;width:180px;padding:13px 15px;border:1px solid rgba(236,223,198,.17);background:rgba(15,22,22,.76);color:var(--muted);font-size:11px;line-height:1.8; }
  .right-note strong { display:block;color:var(--paper);font-size:13px;font-weight:500; }
  .bottom { position:fixed;left:34px;right:34px;bottom:25px;display:flex;align-items:flex-end;justify-content:space-between;gap:18px;pointer-events:none; }
  .controls { display:flex;align-items:center;gap:8px;color:#ded5c5;font-size:11px; }
  .key { min-width:29px;height:28px;padding:0 7px;display:inline-grid;place-items:center;border:1px solid rgba(240,229,209,.35);background:rgba(15,22,22,.68);color:var(--paper);font:inherit;border-radius:3px; }
  .control-group { display:flex;align-items:center;gap:5px;margin-right:14px; }
  .status { color:#bfb6a6;font-size:10px;text-align:right;letter-spacing:.13em; }
  .status span { color:#d9b677; }
  #loading { position:fixed;inset:0;display:grid;place-items:center;background:#111a1b;z-index:4;transition:opacity .6s;color:#e6d5b8;letter-spacing:.2em;font-size:13px; }
  #loading.hide { opacity:0;pointer-events:none; }
  #error { display:none;position:fixed;left:50%;top:50%;z-index:5;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 36px));padding:20px 24px;background:#201d19;border:1px solid #9a6d44;color:#f0e5d1;font-size:13px;line-height:1.7; }
  .crosshair { position:fixed;left:50%;top:50%;width:7px;height:7px;border:1px solid rgba(238,232,214,.8);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 5px rgba(0,0,0,.7); }
  .subtitle { position:fixed;left:50%;bottom:18%;transform:translateX(-50%);color:#fff2d6;font-size:clamp(25px,4vw,42px);font-weight:600;letter-spacing:.18em;text-shadow:0 2px 12px #111,0 0 22px #111;opacity:0;transition:opacity .2s;pointer-events:none; }
  .subtitle.show { opacity:1; }
  .ammo { position:fixed;right:34px;bottom:76px;padding:9px 13px;border:1px solid rgba(240,229,209,.25);background:rgba(15,22,22,.72);color:#e5d7bd;font-size:12px;letter-spacing:.08em;pointer-events:none; }
  @media(max-width:700px) {
    .topbar{padding:20px}.chapter{font-size:10px}.left-panel{left:18px;top:24%;width:240px;padding:13px 14px}.left-panel p{font-size:11px}
    .right-note{right:18px;top:auto;bottom:90px;width:150px;font-size:10px}.bottom{left:18px;right:18px;bottom:18px}.ammo{right:18px;bottom:72px}
    .controls{flex-wrap:wrap;max-width:72%;gap:5px}.control-group{margin-right:5px}.status{font-size:8px}
  }
  @media(max-width:430px){.right-note{display:none}.left-panel{top:22%;width:215px}.chapter{max-width:115px}.controls{font-size:9px}}
`;
document.head.append(style);
document.body.innerHTML = `
  <canvas id="scene" aria-label="烽火前线三维场景"></canvas>
  <div class="vignette"></div>
  <div class="crosshair" aria-hidden="true"></div>
  <div class="subtitle" id="subtitle" aria-live="polite"></div>
  <div class="ammo" id="ammo" aria-live="polite">弹药　30 / 30</div>
  <div id="loading">正在载入阵地与人物模型……</div>
  <div id="error" role="alert"></div>
  <header class="topbar">
    <div class="brand"><div class="seal">烽</div><div><div class="eyebrow">A FRONTLINE STORY · 1938</div><h1>烽火 · 前线</h1></div></div>
    <div class="chapter"><strong>第一章　雨夜阵地</strong>华北 · 前沿靶场　 /　 清晨 05:40</div>
  </header>
  <section class="left-panel" aria-label="关卡介绍">
    <div class="section-label">MISSION 01　/　前沿</div><h2>雨夜阵地</h2>
    <p>暴雨压低了靶场一带的能见度。跟随教官穿过阵地，确认前方哨位的情况。</p>
    <div class="objective"><i></i><span>任务：穿过阵地，抵达前沿哨位</span></div>
  </section>
  <aside class="right-note"><strong>战地记录　05:40</strong>雨势正急，号手已就位。听见冲锋号后，跟随队伍向前推进。</aside>
  <footer class="bottom">
    <div class="controls" aria-label="操作说明">
      <span class="control-group"><kbd class="key">W</kbd><kbd class="key">A</kbd><kbd class="key">S</kbd><kbd class="key">D</kbd> 移动</span>
      <span class="control-group"><kbd class="key">左键</kbd> 瞄准</span>
      <span class="control-group"><kbd class="key">右键</kbd> 开火</span>
      <span class="control-group"><kbd class="key">F</kbd> 冲锋</span>
      <span class="control-group"><kbd class="key">R</kbd> 换弹</span>
    </div>
    <div class="status">天气　<span>●</span>　强降雨</div>
  </footer>
`;

const canvas = document.querySelector("#scene");
const loading = document.querySelector("#loading");
const errorBox = document.querySelector("#error");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#65757b");
scene.fog = new THREE.FogExp2("#78878b", .016);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, .1, 180);
scene.add(camera);
const weaponRig = new THREE.Group();
camera.add(weaponRig);
const hipRigPosition = new THREE.Vector3(.2, -.15, -1.5);
const aimRigPosition = new THREE.Vector3(.08, -.12, -1.45);
weaponRig.position.copy(hipRigPosition);
const muzzleFlash = new THREE.Mesh(
  new THREE.SphereGeometry(.075, 8, 6),
  new THREE.MeshBasicMaterial({ color: "#ffd27a", transparent: true, opacity: .9 })
);
muzzleFlash.position.set(.49, .03, -.63);
muzzleFlash.visible = false;
weaponRig.add(muzzleFlash);
const muzzleLight = new THREE.PointLight("#ffb54d", 0, 5, 2);
muzzleLight.position.copy(muzzleFlash.position);
weaponRig.add(muzzleLight);
scene.add(new THREE.HemisphereLight("#c5d3d8", "#343b3c", 1.8));
const sun = new THREE.DirectionalLight("#d4e1e5", 3.3);
sun.position.set(-8, 15, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
sun.shadow.bias = -.00035;
scene.add(sun);

const fill = new THREE.DirectionalLight("#849ba6", 1.25);
fill.position.set(10, 8, -10);
scene.add(fill);
const lantern = new THREE.PointLight("#e3a766", 24, 11, 2);
lantern.position.set(-7.3, 2.5, 1.2);
scene.add(lantern);

const wetGround = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 180),
  new THREE.MeshStandardMaterial({ color: "#343d40", roughness: .28, metalness: .08 })
);
wetGround.rotation.x = -Math.PI / 2;
wetGround.position.y = -.43;
wetGround.receiveShadow = true;
scene.add(wetGround);
const puddleMaterial = new THREE.MeshStandardMaterial({
  color: "#55656a", roughness: .16, metalness: .12, transparent: true, opacity: .44, depthWrite: false
});
for (const [x, z, sx, sz] of [
  [-4, 4, 1.4, .48], [-1, 2.5, .9, .34], [2, 4.7, 1.2, .4],
  [4, -2.7, 1.5, .42], [7, 1, 1.1, .36], [-6, -3, 1.3, .5], [0, -5, 1.7, .45]
]) {
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 24), puddleMaterial);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(x, .012, z);
  puddle.scale.set(sx, sz, 1);
  puddle.receiveShadow = true;
  scene.add(puddle);
}

const player = new THREE.Group();
player.position.set(-1.2, 0, 3.5);
scene.add(player);
const enemy = new THREE.Group();
enemy.position.set(6, 0, 3.5);
enemy.rotation.y = Math.PI;
scene.add(enemy);

function prepareCharacter(model, targetHeight) {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const dimensions = bounds.getSize(new THREE.Vector3());
  if (!Number.isFinite(dimensions.y) || dimensions.y <= 0) {
    throw new Error("人物模型没有有效高度");
  }
  model.position.x -= (bounds.min.x + bounds.max.x) / 2;
  model.position.y -= bounds.min.y;
  model.position.z -= (bounds.min.z + bounds.max.z) / 2;
  model.scale.multiplyScalar(targetHeight / dimensions.y);
  model.traverse((part) => {
    if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; }
  });
  return model;
}

function createBugle() {
  const bugle = new THREE.Group();
  bugle.position.set(.13, 1.52, .02);
  const brass = new THREE.MeshStandardMaterial({ color: "#b78a45", metalness: .72, roughness: .28 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .32, 10), brass);
  tube.rotation.z = -Math.PI / 2;
  tube.position.x = .15;
  const bell = new THREE.Mesh(new THREE.ConeGeometry(.09, .18, 12), brass);
  bell.rotation.z = -Math.PI / 2;
  bell.position.x = .37;
  const mouthpiece = new THREE.Mesh(new THREE.CylinderGeometry(.035, .018, .06, 10), brass);
  mouthpiece.rotation.z = -Math.PI / 2;
  mouthpiece.position.x = -.025;
  bugle.add(tube, bell, mouthpiece);
  bugle.traverse((part) => {
    if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; }
  });
  return bugle;
}

const rainCount = 1100;
const rainPositions = new Float32Array(rainCount * 6);
for (let i = 0; i < rainCount; i++) {
  const x = (Math.random() - .5) * 22;
  const y = Math.random() * 14;
  const z = (Math.random() - .5) * 22;
  rainPositions.set([x, y, z, x + .08, y - .25, z - .04], i * 6);
}
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rain = new THREE.LineSegments(
  rainGeometry,
  new THREE.LineBasicMaterial({ color: "#c5d7df", transparent: true, opacity: .5, depthWrite: false })
);
rain.frustumCulled = false;
scene.add(rain);

function finishLoading(errors = []) {
  loading.classList.add("hide");
  setTimeout(() => loading.remove(), 700);
  if (errors.length) {
    console.error("部分场景模型加载失败：", errors);
    errorBox.style.display = "block";
    errorBox.textContent = `部分模型未能载入：${errors.join("、")}。请检查 assets 目录，并通过本地网页服务器打开页面。`;
  }
}

const loader = new GLTFLoader();
const modelFiles = [
  ["靶场阵地", "./assets/target_range.glb"],
  ["教官人物", "./assets/instructor.glb"],
  ["日军士兵", "./assets/soldier_enemy.glb"],
  ["枪械", "./assets/gun.glb"]
];
Promise.allSettled(modelFiles.map(([, url]) => loader.loadAsync(url))).then((results) => {
  const errors = [];
  results.forEach((result, index) => {
    const [label] = modelFiles[index];
    if (result.status === "rejected") {
      errors.push(label);
      console.error(`${label}模型加载失败：`, result.reason);
      return;
    }
    const model = result.value.scene;
    if (index === 0) {
      model.position.x = -5;
      model.traverse((part) => {
        if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; }
      });
      scene.add(model);
      return;
    }
    if (index === 1) {
      const instructorTemplate = model.clone(true);
      player.add(prepareCharacter(model, 1.8));
      player.children[0].visible = false;
      const buglerPositions = [[2.4, 0, 2.2], [2.4, 0, 4.8], [3.6, 0, 1.7]];
      for (const [i, position] of buglerPositions.entries()) {
        const bugler = new THREE.Group();
        bugler.position.set(...position);
        bugler.rotation.y = Math.PI + (i === 1 ? -.25 : .25);
        bugler.add(prepareCharacter(instructorTemplate.clone(true), 1.8));
        bugler.add(createBugle());
        scene.add(bugler);
      }
      return;
    }
    if (index === 2) {
      const soldierTemplate = model.clone(true);
      enemy.add(prepareCharacter(model, 1.85));
      const positions = [
        [4.8, 0, 2], [5.4, 0, 5.1], [6.8, 0, 1.8], [7.4, 0, 4.8],
        [8, 0, 2.1], [8.7, 0, 5.2], [9, 0, 3.2]
      ];
      positions.forEach((position, i) => {
        const soldier = new THREE.Group();
        soldier.position.set(...position);
        soldier.rotation.y = Math.PI + (i % 3 - 1) * .18;
        soldier.add(prepareCharacter(soldierTemplate.clone(true), 1.85));
        scene.add(soldier);
      });
    }
    if (index === 3) {
      const bounds = new THREE.Box3().setFromObject(model);
      model.position.sub(bounds.getCenter(new THREE.Vector3()));
      model.scale.setScalar(.36);
      model.rotation.set(-.04, 1.08, .06);
      model.position.set(0, 0, 0);
      model.traverse((part) => {
        if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; }
      });
      weaponRig.add(model);
    }
  });
  finishLoading(errors);
});

const keys = new Set();
const initialYaw = -Math.PI / 2;
let yaw = initialYaw, pitch = 0, dragging = false, previousX = 0, previousY = 0;
const moveSpeed = 3.25, forward = new THREE.Vector3(), right = new THREE.Vector3();
const subtitle = document.querySelector("#subtitle");
const ammoCounter = document.querySelector("#ammo");
let chargeRemaining = 0, battleSoundCooldown = 0, subtitleTimeout;
let aiming = false, reloadRemaining = 0;
let ammo = 30, recoil = 0, muzzleFlashRemaining = 0;
let audioContext;

function updateAmmoCounter() {
  ammoCounter.textContent = reloadRemaining > 0 ? "换弹中……" : `弹药　${ammo} / 30`;
}

function startReload() {
  if (reloadRemaining > 0 || ammo === 30) return;
  reloadRemaining = 1.55;
  updateAmmoCounter();
}

function getAudioContext() {
  if (!audioContext) {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return null;
    audioContext = new AudioContextType();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => console.error("音频启动失败：", error));
  }
  return audioContext;
}

function playBugle(context) {
  const notes = [523.25, 659.25, 783.99, 659.25];
  notes.forEach((frequency, index) => {
    const start = context.currentTime + index * .29;
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(frequency, start);
    filter.type = "lowpass";
    filter.frequency.value = 1450;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(.11, start + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .25);
    oscillator.connect(filter).connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + .26);
  });
}

function playBattleSound(context) {
  const duration = .22;
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const noiseGain = context.createGain();
  const now = context.currentTime;
  noise.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1900, now);
  filter.frequency.exponentialRampToValueAtTime(420, now + duration);
  noiseGain.gain.setValueAtTime(.24, now);
  noiseGain.gain.exponentialRampToValueAtTime(.0001, now + duration);
  noise.connect(filter).connect(noiseGain).connect(context.destination);
  noise.start(now);

  const thump = context.createOscillator();
  const thumpGain = context.createGain();
  thump.type = "triangle";
  thump.frequency.setValueAtTime(105, now);
  thump.frequency.exponentialRampToValueAtTime(38, now + .16);
  thumpGain.gain.setValueAtTime(.22, now);
  thumpGain.gain.exponentialRampToValueAtTime(.0001, now + .17);
  thump.connect(thumpGain).connect(context.destination);
  thump.start(now);
  thump.stop(now + .18);
}

function fireWeapon() {
  if (reloadRemaining > 0) return;
  if (ammo <= 0) {
    firing = false;
    startReload();
    return;
  }
  ammo--;
  updateAmmoCounter();
  recoil = Math.min(recoil + .075, .16);
  muzzleFlashRemaining = .065;
  muzzleFlash.visible = true;
  muzzleLight.intensity = 18;
  const context = getAudioContext();
  if (context) playBattleSound(context);
}

function startCharge() {
  chargeRemaining = 2;
  battleSoundCooldown = .35;
  subtitle.textContent = "冲啊！";
  subtitle.classList.add("show");
  clearTimeout(subtitleTimeout);
  subtitleTimeout = setTimeout(() => subtitle.classList.remove("show"), 2300);
  const context = getAudioContext();
  if (context) playBugle(context);
  if ("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
    const shout = new SpeechSynthesisUtterance("冲啊！");
    shout.lang = "zh-CN";
    shout.rate = .92;
    shout.pitch = .8;
    shout.volume = 1;
    const chineseVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("zh"));
    if (chineseVoice) shout.voice = chineseVoice;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(shout);
  }
}

window.addEventListener("keydown", (event) => {
  if (["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","KeyR","KeyF"].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === "KeyR" && !event.repeat) startReload();
  if (event.code === "KeyF" && !event.repeat) startCharge();
});
window.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());
canvas.addEventListener("pointerdown", (event) => {
  dragging = true; previousX = event.clientX; previousY = event.clientY; canvas.setPointerCapture(event.pointerId);
  if (event.button === 0) aiming = true;
  if (event.button === 2) fireWeapon();
});
canvas.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  yaw -= (event.clientX - previousX) * .004;
  pitch = THREE.MathUtils.clamp(pitch - (event.clientY - previousY) * .003, -.5, .45);
  previousX = event.clientX; previousY = event.clientY;
});
canvas.addEventListener("pointerup", (event) => {
  dragging = false;
  if (event.button === 0) aiming = false;
});
canvas.addEventListener("pointercancel", () => { dragging = false; aiming = false; });
canvas.addEventListener("contextmenu", (event) => event.preventDefault());

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .05);
  if (reloadRemaining > 0) {
    reloadRemaining = Math.max(0, reloadRemaining - dt);
    if (reloadRemaining === 0) {
      ammo = 30;
      updateAmmoCounter();
    }
  }
  let forwardInput = (keys.has("KeyW") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0);
  let sideInput = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
  if (chargeRemaining > 0) {
    chargeRemaining = Math.max(0, chargeRemaining - dt);
    forwardInput = Math.max(forwardInput, 1);
    battleSoundCooldown -= dt;
    if (battleSoundCooldown <= 0) {
      const context = getAudioContext();
      if (context) playBattleSound(context);
      battleSoundCooldown = .72 + Math.random() * .5;
    }
  }
  const inputLength = Math.hypot(forwardInput, sideInput);
  if (inputLength) {
    forwardInput /= inputLength; sideInput /= inputLength;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const speed = moveSpeed * (chargeRemaining > 0 ? 1.45 : 1) *
      (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 1.35 : 1);
    player.position.addScaledVector(forward, forwardInput * speed * dt);
    player.position.addScaledVector(right, sideInput * speed * dt);
    player.position.x = THREE.MathUtils.clamp(player.position.x, -10, 8.5);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -7, 7);
    const moveX = forward.x * forwardInput + right.x * sideInput;
    const moveZ = forward.z * forwardInput + right.z * sideInput;
    player.rotation.y = Math.atan2(-moveZ, moveX);
  }
  const isMoving = inputLength > 0;
  const bob = isMoving ? Math.sin(clock.elapsedTime * 13) * .035 : 0;
  const rigTarget = aiming ? aimRigPosition : hipRigPosition;
  weaponRig.position.lerp(rigTarget, 1 - Math.exp(-14 * dt));
  recoil = Math.max(0, recoil - dt * .7);
  weaponRig.position.z += recoil;
  if (reloadRemaining > 0) {
    const progress = 1 - reloadRemaining / 1.55;
    const dip = Math.sin(progress * Math.PI);
    weaponRig.position.x -= dip * .2;
    weaponRig.position.y -= dip * .43;
    weaponRig.rotation.set(dip * .25, dip * -.15, dip * -.72);
  } else {
    weaponRig.rotation.set(0, 0, 0);
  }
  muzzleFlashRemaining = Math.max(0, muzzleFlashRemaining - dt);
  muzzleFlash.visible = muzzleFlashRemaining > 0;
  muzzleLight.intensity = muzzleFlashRemaining > 0 ? 18 * (muzzleFlashRemaining / .065) : 0;
  const targetFov = aiming ? 34 : 48;
  camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 12, dt);
  camera.updateProjectionMatrix();
  camera.position.set(player.position.x, 1.62 + bob, player.position.z);
  camera.rotation.order = "YXZ";
  camera.rotation.set(pitch, yaw, 0);
  rain.position.set(player.position.x, 0, player.position.z);
  for (let i = 0; i < rainCount; i++) {
    const offset = i * 6;
    let x = rainPositions[offset] + dt * 1.1;
    let y = rainPositions[offset + 1] - dt * 13;
    let z = rainPositions[offset + 2] + dt * .35;
    if (y < -.5) {
      x = (Math.random() - .5) * 22;
      y = 9 + Math.random() * 6;
      z = (Math.random() - .5) * 22;
    }
    rainPositions.set([x, y, z, x + .08, y - .25, z - .04], offset);
  }
  rainGeometry.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
}
camera.position.set(player.position.x, 1.62, player.position.z);
camera.rotation.order = "YXZ";
camera.rotation.set(pitch, yaw, 0);
animate();
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
});