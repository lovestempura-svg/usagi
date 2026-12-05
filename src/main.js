import * as THREE from 'three';
import './style.css';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
const forestColor = new THREE.Color('#d7eadb');
scene.background = forestColor;
scene.fog = new THREE.FogExp2('#d7eadb', 0.035);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 100);
camera.position.set(0, 3.25, 12.8);
camera.lookAt(0, 1.8, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#f5fff1', '#718f78', 2));
const sun = new THREE.DirectionalLight('#fff0d6', 3.1);
sun.position.set(-4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
sun.shadow.bias = -0.0004;
scene.add(sun);
const fill = new THREE.DirectionalLight('#d2ecff', 1.2);
fill.position.set(6, 3, -5);
scene.add(fill);

const mat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 64), mat('#8eb58c'));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);
for (let i = 0; i < 10; i++) {
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(i % 2 ? '#a4c89d' : '#9abe93'));
  mound.scale.set(2.2 + (i % 3) * 0.7, 0.35, 1.5);
  mound.position.set((i - 4.5) * 2.9, -0.15, -3 - (i % 3) * 1.6);
  mound.receiveShadow = true;
  scene.add(mound);
}

const treeMats = ['#759c78', '#85aa82', '#9cbd91', '#668d73'].map(c => mat(c));
const trunkMat = mat('#806752');
const treeGroup = new THREE.Group();
scene.add(treeGroup);
const treeSpots = [[-8,-4,1.35],[-6,-1,1.05],[-9,2,1.5],[-5,3,.9],[-3,-7,1.15],[8,-4,1.45],[6,-1,1.05],[9,2,1.5],[5,3,.95],[3,-7,1.1],[-12,-2,1.7],[12,-1,1.7],[-14,-8,1.5],[14,-8,1.5]];
function addTree(x, z, size = 1, index = 0) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(size);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .22, 2.6, 7), trunkMat);
  trunk.position.y = 1.1; trunk.castShadow = true; tree.add(trunk);
  for (let layer = 0; layer < 3; layer++) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 - layer * .12, 1), treeMats[(index + layer) % treeMats.length]);
    crown.scale.set(1.12, .92, .95);
    crown.position.set(layer % 2 ? .17 : -.12, 2.2 + layer * .67, 0);
    crown.castShadow = true; crown.receiveShadow = true; tree.add(crown);
  }
  treeGroup.add(tree);
}
treeSpots.forEach((spot, i) => addTree(...spot, i));

const pathPoints = [new THREE.Vector3(-1.5, .015, 8), new THREE.Vector3(-1, .02, 5), new THREE.Vector3(.8, .02, 2), new THREE.Vector3(.2, .02, -1), new THREE.Vector3(-.4, .02, -5), new THREE.Vector3(1, .02, -9), new THREE.Vector3(0, .02, -14)];
const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
const path = new THREE.Mesh(new THREE.TubeGeometry(pathCurve, 60, .8, 8, false), mat('#d7cba8'));
path.position.y = -.03;
scene.add(path);

// Keep a little bunny visible in the menu; it disappears when the player takes over.
const bunny = new THREE.Group();
bunny.position.set(1.55, 0, 2.15);
scene.add(bunny);
const bunnyColors = { cream: '#f5ead6', cocoa: '#a8785b', pink: '#efb9bd', mint: '#b7d7bd' };
const bunnyMaterial = new THREE.MeshStandardMaterial({ color: bunnyColors.cream, roughness: .74 });
const bellyMaterial = mat('#fff8e9');
const pinkMaterial = mat('#e99b9e');
const eyeMaterial = mat('#443d42', .4);
const noseMaterial = mat('#d9848c', .5);
function ball(parent, material, position, scale, geometry = new THREE.SphereGeometry(1, 24, 18)) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
ball(bunny, bunnyMaterial, [0,.62,0], [.62,.58,.72]);
ball(bunny, bellyMaterial, [0,.62,.53], [.4,.39,.22]);
ball(bunny, bunnyMaterial, [0,1.42,.1], [.56,.52,.53]);
const earL = new THREE.Group(); earL.position.set(-.28,1.78,.04); bunny.add(earL);
const earMeshL = ball(earL, bunnyMaterial, [0,.49,0], [.18,.62,.15]); earMeshL.rotation.z = -.15;
const innerL = ball(earL, pinkMaterial, [0,.5,.133], [.105,.43,.035]); innerL.rotation.z = -.15;
const earR = new THREE.Group(); earR.position.set(.28,1.78,.04); bunny.add(earR);
const earMeshR = ball(earR, bunnyMaterial, [0,.49,0], [.18,.62,.15]); earMeshR.rotation.z = .15;
const innerR = ball(earR, pinkMaterial, [0,.5,.133], [.105,.43,.035]); innerR.rotation.z = .15;
ball(bunny, eyeMaterial, [-.2,1.48,.56], [.052,.075,.04]);
ball(bunny, eyeMaterial, [.2,1.48,.56], [.052,.075,.04]);
ball(bunny, noseMaterial, [0,1.31,.68], [.065,.045,.045]);
for (const x of [-.34,.34]) ball(bunny, bunnyMaterial, [x,.16,.18], [.22,.16,.28]);
ball(bunny, bunnyMaterial, [0,.49,-.67], [.2,.2,.2]);

const mushroomCaps = [mat('#e9a7a5'), mat('#f0c77c'), mat('#d9a8d0')];
for (let i = 0; i < 18; i++) {
  const x = ((i * 37) % 17 - 8) * .68;
  const z = ((i * 19) % 13 - 6) * .62;
  if (Math.abs(x) < 2.4 && z > 0) continue;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.25,8), mat('#f5e8ce'));
  stem.position.set(x,.12,z); scene.add(stem);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.16,12,8,0,Math.PI*2,0,Math.PI*.55), mushroomCaps[i%3]);
  cap.position.set(x,.23,z); cap.scale.y = .7; scene.add(cap);
}
const flowerColors = ['#fff0bd','#f4c8d1','#f5f5df'];
for (let i = 0; i < 76; i++) {
  const angle = i * 2.399;
  const radius = 2.4 + (i % 9) * .43;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius * .72;
  if (Math.abs(x) < 2.4 && z > .3) continue;
  const flower = new THREE.Group(); flower.position.set(x,.12,z);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,.22,5), mat('#6e9a71')); stem.position.y = .1; flower.add(stem);
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(.085,10,8), mat(flowerColors[i%3])); bloom.position.y = .22; bloom.scale.set(1,.75,1); flower.add(bloom);
  scene.add(flower);
}

// Collectible carrots are placed along the winding trail.
const carrots = [];
const carrotSpots = [[0, -2.6], [1.4, -6.2], [-1.4, -9.8], [1.2, -13.1], [-1.1, -16.3]];
const carrotMat = mat('#ef9b4e', .55);
const leafMat = mat('#6f9c68');
for (const [x, z] of carrotSpots) {
  const carrot = new THREE.Group(); carrot.position.set(x, .12, z);
  const root = new THREE.Mesh(new THREE.ConeGeometry(.19,.62,10), carrotMat);
  root.rotation.x = Math.PI; root.position.y = .3; root.castShadow = true; carrot.add(root);
  for (let j = 0; j < 3; j++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(.055,.35,6), leafMat);
    leaf.position.set((j - 1) * .09,.74,0); leaf.rotation.z = (j - 1) * .42 - .25; carrot.add(leaf);
  }
  scene.add(carrot); carrots.push({ group: carrot, collected: false, phase: Math.random() * Math.PI * 2 });
}

const fireflyCount = 44;
const fireflyPositions = new Float32Array(fireflyCount * 3);
for (let i = 0; i < fireflyCount; i++) {
  fireflyPositions[i*3] = (Math.random() - .5) * 20;
  fireflyPositions[i*3+1] = .5 + Math.random() * 3.8;
  fireflyPositions[i*3+2] = (Math.random() - .5) * 22 - 3;
}
const fireflyGeometry = new THREE.BufferGeometry();
fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3));
const fireflies = new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({ color: '#fff2b0', size: .085, transparent: true, opacity: .85, sizeAttenuation: true }));
scene.add(fireflies);

// The game HUD and its small stylesheet are created here so the existing landing page stays intact.
const gameStyle = document.createElement('style');
gameStyle.textContent = `
  .experience.is-playing { background: transparent !important; }
  .experience.is-playing .intro, .experience.is-playing .topbar, .experience.is-playing .scene-label, .experience.is-playing .mist, .experience.is-playing .grain { display:none !important; }
  .experience.is-playing .footer { z-index: 8; color: #f7f5e8; border-color: #ffffff35; text-shadow: 0 1px 5px #20352c; }
  .experience.is-playing #scene { z-index: 0; }
  .game-hud { position:absolute; z-index:10; inset:0; pointer-events:none; color:#fffdf0; font:600 13px 'DM Sans',sans-serif; text-shadow:0 2px 8px #263b2b; }
  .game-card { position:absolute; top:24px; left:50%; transform:translateX(-50%); padding:11px 17px; border:1px solid #ffffff55; border-radius:15px; background:#314d3999; backdrop-filter:blur(8px); text-align:center; }
  .game-card strong { display:block; font:800 16px 'Nunito',sans-serif; letter-spacing:.02em; }
  .game-card span { display:block; margin-top:3px; font-size:11px; opacity:.9; }
  .game-help { position:absolute; left:22px; bottom:70px; padding:10px 13px; border-radius:12px; background:#314d3988; font-size:11px; }
  .game-prompt { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); padding:13px 18px; border-radius:15px; background:#314d39bb; text-align:center; line-height:1.55; }
  .game-prompt strong { display:block; font:800 18px 'Nunito',sans-serif; }
  .game-prompt[hidden] { display:none; }
  .game-crosshair { position:absolute; left:50%; top:50%; width:5px; height:5px; border:1px solid #ffffffbb; border-radius:50%; transform:translate(-50%,-50%); opacity:.65; }
  @media(max-width:600px) { .game-card{top:14px}.game-help{left:12px;bottom:56px;max-width:calc(100vw - 24px);font-size:10px} }
`;
document.head.appendChild(gameStyle);
const hud = document.createElement('div');
hud.className = 'game-hud'; hud.hidden = true;
hud.innerHTML = `<div class="game-card"><strong>Forest foraging</strong><span id="carrot-count">🥕 0 / ${carrots.length} carrots</span></div><div class="game-help">WASD / arrows to wander · mouse to look · Esc to pause</div><div class="game-crosshair"></div><div class="game-prompt" id="game-prompt"><strong>Ready, little bun?</strong>Click to explore the forest<br>Find all ${carrots.length} carrots along the path</div>`;
document.querySelector('.experience').appendChild(hud);
const prompt = hud.querySelector('#game-prompt');
const counter = hud.querySelector('#carrot-count');

let isPlaying = false;
let collected = 0;
let yaw = 0;
let pitch = 0;
let jumpTime = 0;
const keys = new Set();
const player = new THREE.Vector3(0, 1.05, 5);
const moveSpeed = 4.1;
const toast = document.querySelector('#toast');
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('toast--visible'), 2600);
}
function beginGame() {
  isPlaying = true;
  collected = 0;
  player.set(0, 1.05, 5);
  yaw = 0; pitch = 0; jumpTime = 0;
  carrots.forEach(item => { item.collected = false; item.group.visible = true; });
  counter.textContent = `🥕 0 / ${carrots.length} carrots`;
  document.querySelector('.experience').classList.add('is-playing');
  hud.hidden = false;
  bunny.visible = false;
  camera.fov = 78; camera.updateProjectionMatrix();
  updateCamera(0);
  prompt.hidden = false;
  prompt.innerHTML = `<strong>Ready, little bun?</strong>Click to explore the forest<br>Find all ${carrots.length} carrots along the path`;
  renderer.domElement.requestPointerLock?.();
}
function updateCamera(bob = 0) {
  camera.position.set(player.x, player.y + bob, player.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(pitch, yaw, 0);
}
function updateCount() {
  counter.textContent = `🥕 ${collected} / ${carrots.length} carrots`;
  if (collected === carrots.length) {
    prompt.hidden = false;
    prompt.innerHTML = `<strong>Lovely foraging! ✿</strong>You found every carrot.<br>Keep wandering, little bun!`;
    showToast('Every carrot found! What a good bun ✿');
  } else {
    showToast('Carrot found! 🥕');
  }
}

document.querySelector('#start-button')?.addEventListener('click', beginGame);
renderer.domElement.addEventListener('click', () => {
  if (isPlaying && document.pointerLockElement !== renderer.domElement) renderer.domElement.requestPointerLock?.();
});
document.addEventListener('pointerlockchange', () => {
  if (!isPlaying) return;
  if (document.pointerLockElement === renderer.domElement) {
    prompt.hidden = true;
  } else {
    prompt.hidden = false;
    prompt.innerHTML = `<strong>Take a little pause</strong>Click to hop back into the forest`;
  }
});
document.addEventListener('mousemove', event => {
  if (!isPlaying || document.pointerLockElement !== renderer.domElement) return;
  yaw -= event.movementX * .0022;
  pitch = THREE.MathUtils.clamp(pitch - event.movementY * .0018, -.72, .62);
});
document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(key)) event.preventDefault();
  keys.add(key);
  if (key === ' ' && isPlaying && jumpTime <= 0) jumpTime = 1;
});
document.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const dt = Math.min(clock.getDelta(), .04);
  bunny.position.y = Math.sin(t * 1.7) * .035;
  bunny.rotation.y = Math.sin(t * .45) * .07;
  earL.rotation.z = -.04 + Math.sin(t * 1.8) * .035;
  earR.rotation.z = .04 + Math.sin(t * 1.8 + .7) * .035;

  let bob = 0;
  if (isPlaying) {
    const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'));
    const side = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const moving = forward !== 0 || side !== 0;
    if (moving) {
      const length = Math.hypot(forward, side);
      const f = forward / length, s = side / length;
      player.x += (Math.sin(yaw) * f + Math.cos(yaw) * s) * moveSpeed * dt;
      player.z += (-Math.cos(yaw) * f + Math.sin(yaw) * s) * moveSpeed * dt;
      // A soft tree-trunk boundary keeps the bunny on walkable ground.
      for (const [x,z,size] of treeSpots) {
        const dx = player.x - x, dz = player.z - z;
        const minDistance = .7 + size * .32;
        if (dx*dx + dz*dz < minDistance*minDistance) {
          const distance = Math.max(Math.hypot(dx,dz), .001);
          player.x = x + dx / distance * minDistance;
          player.z = z + dz / distance * minDistance;
        }
      }
      player.x = THREE.MathUtils.clamp(player.x, -19, 19);
      player.z = THREE.MathUtils.clamp(player.z, -22, 18);
      bob = Math.sin(t * 13) * .035;
    }
    if (jumpTime > 0) {
      jumpTime -= dt * 1.65;
      bob += Math.sin((1 - Math.max(jumpTime, 0)) * Math.PI) * .55;
      if (jumpTime <= 0) jumpTime = 0;
    }
    updateCamera(bob);
    for (const item of carrots) {
      if (item.collected) continue;
      item.group.position.y = .12 + Math.sin(t * 2 + item.phase) * .07;
      item.group.rotation.y = t * .7 + item.phase;
      if (Math.hypot(player.x - item.group.position.x, player.z - item.group.position.z) < .85) {
        item.collected = true; item.group.visible = false; collected++; updateCount();
      }
    }
  }
  const positions = fireflyGeometry.attributes.position.array;
  for (let i = 0; i < fireflyCount; i++) positions[i*3+1] += Math.sin(t * 1.2 + i) * .0015;
  fireflyGeometry.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
}
animate();

const dialog = document.querySelector('#settings-dialog');
document.querySelector('#settings-button')?.addEventListener('click', () => dialog?.showModal());
document.querySelector('#close-settings')?.addEventListener('click', () => dialog?.close());
dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.querySelectorAll('.skin-swatch').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.skin-swatch.is-selected')?.classList.remove('is-selected');
    button.classList.add('is-selected');
    bunnyMaterial.color.set(bunnyColors[button.dataset.skin]);
  });
});
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-mode]').forEach(item => item.classList.toggle('is-active', item === button));
  document.body.classList.toggle('dark-mode', button.dataset.mode === 'dark');
  if (button.dataset.mode === 'dark') { scene.background.set('#35483d'); scene.fog.color.set('#35483d'); }
  else { scene.background.copy(forestColor); scene.fog.color.copy(forestColor); }
}));
document.querySelectorAll('[data-device]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-device]').forEach(item => item.classList.toggle('is-active', item === button));
}));
const difficulties = ['Easy breezy', 'A little wild', 'Brave bun'];
let difficultyIndex = 0;
document.querySelector('#difficulty-button')?.addEventListener('click', () => {
  difficultyIndex = (difficultyIndex + 1) % difficulties.length;
  document.querySelector('#difficulty-label').textContent = difficulties[difficultyIndex];
});
