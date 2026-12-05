import * as THREE from 'three';
import './style.css';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#d7eadb');
scene.fog = new THREE.FogExp2('#d7eadb', 0.035);

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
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

scene.add(new THREE.HemisphereLight('#f5fff1', '#718f78', 2.0));
const sun = new THREE.DirectionalLight('#fff0d6', 3.1);
sun.position.set(-4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
sun.shadow.bias = -0.0004;
scene.add(sun);
const fill = new THREE.DirectionalLight('#d2ecff', 1.2);
fill.position.set(6, 3, -5);
scene.add(fill);

const mat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const groundMat = mat('#8eb58c');
const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 64), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

// Soft, layered forest floor mounds.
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
function addTree(x, z, size = 1, index = 0) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(size);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 2.6, 7), trunkMat);
  trunk.position.y = 1.1; trunk.castShadow = true; tree.add(trunk);
  for (let layer = 0; layer < 3; layer++) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 - layer * 0.12, 1), treeMats[(index + layer) % treeMats.length]);
    crown.scale.set(1.12, 0.92, 0.95);
    crown.position.set((layer % 2 ? 0.17 : -0.12), 2.2 + layer * 0.67, 0);
    crown.castShadow = true; crown.receiveShadow = true; tree.add(crown);
  }
  treeGroup.add(tree);
}
// Framing trees leave an open, readable clearing in the center.
[[-8,-4,1.35],[-6,-1,1.05],[-9,2,1.5],[-5,3,0.9],[-3,-7,1.15],[8,-4,1.45],[6,-1,1.05],[9,2,1.5],[5,3,0.95],[3,-7,1.1],[-12,-2,1.7],[12,-1,1.7]].forEach((t,i)=>addTree(t[0],t[1],t[2],i));

// A curved, pale path winding away into the clearing.
const pathPoints = [new THREE.Vector3(-1.5, 0.015, 8), new THREE.Vector3(-1.0, 0.02, 5), new THREE.Vector3(0.8, 0.02, 2), new THREE.Vector3(0.2, 0.02, -1), new THREE.Vector3(-0.4, 0.02, -5), new THREE.Vector3(0.3, 0.02, -10)];
const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
const path = new THREE.Mesh(new THREE.TubeGeometry(pathCurve, 36, 0.8, 8, false), mat('#d7cba8'));
path.position.y = -0.03;
scene.add(path);

// Bunny: rounded chibi shapes, simple eyes, pink inner ears, and tiny paws.
const bunny = new THREE.Group();
bunny.position.set(1.55, 0, 2.15);
scene.add(bunny);
const bunnyColors = { cream: '#f5ead6', cocoa: '#a8785b', pink: '#efb9bd', mint: '#b7d7bd' };
const bunnyMaterial = new THREE.MeshStandardMaterial({ color: bunnyColors.cream, roughness: 0.74 });
const bellyMaterial = mat('#fff8e9');
const pinkMaterial = mat('#e99b9e');
const eyeMaterial = new THREE.MeshStandardMaterial({ color: '#443d42', roughness: 0.4 });
const noseMaterial = mat('#d9848c', 0.5);
function ball(parent, material, position, scale, geometry = new THREE.SphereGeometry(1, 24, 18)) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
ball(bunny, bunnyMaterial, [0, 0.62, 0], [0.62, 0.58, 0.72]);
ball(bunny, bellyMaterial, [0, 0.62, 0.53], [0.4, 0.39, 0.22]);
ball(bunny, bunnyMaterial, [0, 1.42, 0.1], [0.56, 0.52, 0.53]);
const earL = new THREE.Group(); earL.position.set(-0.28, 1.78, 0.04); bunny.add(earL);
const earMeshL = ball(earL, bunnyMaterial, [0, 0.49, 0], [0.18, 0.62, 0.15]); earMeshL.rotation.z = -0.15;
const innerL = ball(earL, pinkMaterial, [0, 0.5, 0.133], [0.105, 0.43, 0.035]); innerL.rotation.z = -0.15;
const earR = new THREE.Group(); earR.position.set(0.28, 1.78, 0.04); bunny.add(earR);
const earMeshR = ball(earR, bunnyMaterial, [0, 0.49, 0], [0.18, 0.62, 0.15]); earMeshR.rotation.z = 0.15;
const innerR = ball(earR, pinkMaterial, [0, 0.5, 0.133], [0.105, 0.43, 0.035]); innerR.rotation.z = 0.15;
ball(bunny, eyeMaterial, [-0.2, 1.48, 0.56], [0.052, 0.075, 0.04]);
ball(bunny, eyeMaterial, [0.2, 1.48, 0.56], [0.052, 0.075, 0.04]);
ball(bunny, noseMaterial, [0, 1.31, 0.68], [0.065, 0.045, 0.045]);
for (const x of [-0.34, 0.34]) ball(bunny, bunnyMaterial, [x, 0.16, 0.18], [0.22, 0.16, 0.28]);
ball(bunny, bunnyMaterial, [0, 0.49, -0.67], [0.2, 0.2, 0.2]);

// Mushrooms and tiny flowers add color without visual clutter.
const mushroomCaps = [mat('#e9a7a5'), mat('#f0c77c'), mat('#d9a8d0')];
for (let i = 0; i < 13; i++) {
  const x = ((i * 37) % 17 - 8) * 0.68;
  const z = ((i * 19) % 13 - 6) * 0.62;
  if (Math.abs(x) < 2.4 && z > 0) continue;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.25, 8), mat('#f5e8ce'));
  stem.position.set(x, 0.12, z); scene.add(stem);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mushroomCaps[i % 3]);
  cap.position.set(x, 0.23, z); cap.scale.y = 0.7; scene.add(cap);
}
const flowerColors = ['#fff0bd', '#f4c8d1', '#f5f5df'];
for (let i = 0; i < 46; i++) {
  const angle = i * 2.399;
  const radius = 2.4 + (i % 9) * 0.43;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius * 0.72;
  if (Math.abs(x) < 2.4 && z > 0.3) continue;
  const flower = new THREE.Group(); flower.position.set(x, 0.12, z);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.22, 5), mat('#6e9a71')); stem.position.y = 0.1; flower.add(stem);
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mat(flowerColors[i % 3])); bloom.position.y = 0.22; bloom.scale.set(1, 0.75, 1); flower.add(bloom);
  scene.add(flower);
}

// Warm floating fireflies, made as lightweight points of light.
const fireflyCount = 34;
const fireflyPositions = new Float32Array(fireflyCount * 3);
for (let i = 0; i < fireflyCount; i++) {
  fireflyPositions[i * 3] = (Math.random() - 0.5) * 16;
  fireflyPositions[i * 3 + 1] = 0.5 + Math.random() * 3.8;
  fireflyPositions[i * 3 + 2] = (Math.random() - 0.5) * 13 - 1;
}
const fireflyGeometry = new THREE.BufferGeometry();
fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3));
const fireflies = new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({ color: '#fff2b0', size: 0.085, transparent: true, opacity: 0.85, sizeAttenuation: true }));
scene.add(fireflies);

let pointerX = 0;
window.addEventListener('pointermove', (event) => { pointerX = (event.clientX / window.innerWidth - 0.5) * 0.45; });
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
});

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  bunny.position.y = Math.sin(t * 1.7) * 0.035;
  bunny.rotation.y = Math.sin(t * 0.45) * 0.07;
  earL.rotation.z = -0.04 + Math.sin(t * 1.8) * 0.035;
  earR.rotation.z = 0.04 + Math.sin(t * 1.8 + 0.7) * 0.035;
  treeGroup.rotation.y = 0;
  camera.position.x += (pointerX - camera.position.x * 0.018) * 0.018;
  camera.lookAt(0, 1.8, 0);
  const positions = fireflyGeometry.attributes.position.array;
  for (let i = 0; i < fireflyCount; i++) positions[i * 3 + 1] += Math.sin(t * 1.2 + i) * 0.0015;
  fireflyGeometry.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// Menu controls are small and intentionally lightweight; gameplay is a later step.
const dialog = document.querySelector('#settings-dialog');
document.querySelector('#settings-button').addEventListener('click', () => dialog.showModal());
document.querySelector('#close-settings').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

document.querySelectorAll('.skin-swatch').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('.skin-swatch.is-selected')?.classList.remove('is-selected');
    button.classList.add('is-selected');
    bunnyMaterial.color.set(bunnyColors[button.dataset.skin]);
  });
});

document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-mode]').forEach(item => item.classList.toggle('is-active', item === button));
  document.body.classList.toggle('dark-mode', button.dataset.mode === 'dark');
}));
document.querySelectorAll('[data-device]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-device]').forEach(item => item.classList.toggle('is-active', item === button));
}));

const difficulties = ['Easy breezy', 'A little wild', 'Brave bun'];
let difficultyIndex = 0;
document.querySelector('#difficulty-button').addEventListener('click', () => {
  difficultyIndex = (difficultyIndex + 1) % difficulties.length;
  document.querySelector('#difficulty-label').textContent = difficulties[difficultyIndex];
});

const toast = document.querySelector('#toast');
let toastTimer;
document.querySelector('#start-button').addEventListener('click', () => {
  toast.textContent = 'Your forest adventure is coming soon ✿';
  toast.classList.add('toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('toast--visible'), 2600);
});
