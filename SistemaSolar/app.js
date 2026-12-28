// ============================================================
//  Sistema Solar 3D interactivo — Three.js
//  Órbitas keplerianas reales, seguimiento de planetas,
//  control de velocidad del tiempo y zoom.
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

window.__solarAppStarted = true;

// ---------------- Escalas de visualización ----------------
// Las distancias y radios se comprimen para que todo sea visible,
// conservando el orden y proporciones "sentidas".
const AU_KM = 149.6;                                  // millones de km por UA
const distScale = a => 18 * Math.pow(a, 0.55);         // UA -> unidades de escena
const radScale  = R => 1.6 * Math.pow(R, 0.4);         // radios terrestres -> unidades

// ---------------- Datos astronómicos ----------------
const PLANETS = [
  { key:'mercurio', name:'Mercurio', color:'#a79b8e', kind:'Planeta rocoso',
    a:0.387, e:0.2056, T:87.97, rotH:1407.6, R:0.383, inc:7.0, tilt:0.03, moons:0,
    tex:{ type:'rocky', base:'#8f8478', accents:['#6f655c','#a89c8e','#544c46','#b8ab9c'], poles:0, seed:11 },
    fact:'Aunque es el planeta más pequeño, es el segundo más denso. Su año dura solo 88 días terrestres y puede alcanzar los 430 °C de día.' },
  { key:'venus', name:'Venus', color:'#e0c9a6', kind:'Planeta rocoso',
    a:0.723, e:0.0068, T:224.7, rotH:-5832.5, R:0.949, inc:3.4, tilt:177.4, moons:0,
    tex:{ type:'rocky', base:'#e0c9a6', accents:['#d4b078','#f0dcb8','#c09a62','#e8d4ae'], poles:0, seed:22 },
    fact:'Gira en sentido retrógrado (el Sol sale por el oeste) y su día es más largo que su año. Presión 90 veces la terrestre: 465 °C.' },
  { key:'tierra', name:'Tierra', color:'#4a90d9', kind:'Planeta rocoso',
    a:1.0, e:0.0167, T:365.25, rotH:23.93, R:1.0, inc:0.0, tilt:23.44, moons:1,
    tex:{ type:'earth', seed:42 },
    fact:'Nuestro hogar: el único cuerpo conocido con vida, y el único con agua líquida estable en superficie. Un 71 % está cubierto de océanos.' },
  { key:'marte', name:'Marte', color:'#c1572f', kind:'Planeta rocoso',
    a:1.524, e:0.0934, T:687.0, rotH:24.62, R:0.532, inc:1.85, tilt:25.19, moons:2,
    tex:{ type:'rocky', base:'#b4593a', accents:['#8f4128','#d98e63','#7a3a24','#c96f4a'], poles:0.09, seed:33 },
    fact:'Hospeda el Monte Olimpo (21 km de alto, el volcán más grande del sistema solar) y tormentas de polvo que cubren el planeta entero.' },
  { key:'jupiter', name:'Júpiter', color:'#d9a86c', kind:'Gigante gaseoso',
    a:5.203, e:0.0489, T:4331, rotH:9.93, R:11.21, inc:1.3, tilt:3.13, moons:95,
    tex:{ type:'gas', palette:['#c8a06a','#e6d3b3','#a5714b','#efe3c8','#b87a45','#f5ecd8'],
          spot:{ x:0.72, y:0.63, rx:26, ry:11, color:'#b84a32' }, seed:55 },
    fact:'Su Gran Mancha Roja es una tormenta más grande que la Tierra, activa desde hace al menos 350 años. Tiene 95 lunas conocidas.' },
  { key:'saturno', name:'Saturno', color:'#e3d3a8', kind:'Gigante gaseoso',
    a:9.537, e:0.054, T:10747, rotH:10.7, R:9.45, inc:2.49, tilt:26.73, moons:146,
    tex:{ type:'gas', palette:['#e0cfa0','#f2e8cc','#c9b078','#ead9b0','#d8c491','#f7efd8'], seed:66 },
    fact:'Sus anillos son casi puro agua hielo. Su densidad media es menor que la del agua: ¡flotaría en un océano suficientemente grande!' },
  { key:'urano', name:'Urano', color:'#9fd4d8', kind:'Gigante helado',
    a:19.19, e:0.047, T:30589, rotH:-17.24, R:4.01, inc:0.77, tilt:97.77, moons:28,
    tex:{ type:'gas', palette:['#9fd4d8','#b8e2e4','#8cc8ce','#c8ecee','#a8dade'], seed:77 },
    fact:'Gira "tumbado", con el eje inclinado 98°: probablemente un impacto gigante lo volcó hace siglos. Es el planeta más frío registrado (-224 °C).' },
  { key:'neptuno', name:'Neptuno', color:'#4a6fd0', kind:'Gigante helado',
    a:30.07, e:0.009, T:59800, rotH:16.11, R:3.88, inc:1.77, tilt:28.32, moons:16,
    tex:{ type:'gas', palette:['#3a5fc0','#4a6fd0','#2c4aa0','#5f7fdd','#35549e'],
          spot:{ x:0.3, y:0.6, rx:18, ry:8, color:'#1c2f6e' }, seed:88 },
    fact:'Los vientos más rápidos del sistema solar: hasta 2.100 km/h. Fue el primer planeta descubierto con matemáticas antes que con telescopio (1846).' },
];

const DWARF_PLANETS = [
  { key:'ceres', name:'Ceres', color:'#a8a8a8', kind:'Planeta enano · Cinturón de asteroides', isDwarf:true,
    a:2.77, e:0.0758, T:1680, rotH:9.07, R:0.0737, inc:10.59, tilt:4.0, moons:0,
    tex:{ type:'rocky', base:'#8e8e8a', accents:['#6c6c68','#b0b0aa','#565652','#c2c2bc'], poles:0, seed:101 },
    fact:'El cuerpo más grande del cinturón de asteroides y el único planeta enano del sistema solar interior. Puede albergar un océano subterráneo de agua salada.' },
  { key:'pluton', name:'Plutón', color:'#c9b59a', kind:'Planeta enano · Cinturón de Kuiper', isDwarf:true,
    a:39.48, e:0.2488, T:90560, rotH:-153.3, R:0.1865, inc:17.16, tilt:122.5, moons:5,
    tex:{ type:'rocky', base:'#c9b59a', accents:['#9e7f63','#e6d8c5','#7a5d47','#dfd1be'], poles:0.12, seed:102 },
    fact:'Famoso por su corazón de hielo de nitrógeno (Tombaugh Regio). Tiene una órbita muy inclinada y excéntrica, y forma un sistema doble con su gran luna Caronte.' },
  { key:'haumea', name:'Haumea', color:'#d7d7d7', kind:'Planeta enano · Cinturón de Kuiper', isDwarf:true,
    a:43.18, e:0.1913, T:103774, rotH:3.92, R:0.128, inc:28.19, tilt:0.0, moons:2,
    tex:{ type:'rocky', base:'#d4d4d8', accents:['#b0b0b8','#eeeeef','#8e8e98'], poles:0, seed:103 },
    fact:'Planeta enano alargado que gira en apenas 3,9 horas —una de las rotaciones más rápidas del sistema solar—, lo que le da forma de elipsoide. Posee dos lunas y un anillo.' },
  { key:'makemake', name:'Makemake', color:'#d4a373', kind:'Planeta enano · Cinturón de Kuiper', isDwarf:true,
    a:45.43, e:0.1613, T:111770, rotH:22.83, R:0.112, inc:29.0, tilt:0.0, moons:1,
    tex:{ type:'rocky', base:'#c88a5a', accents:['#9f633a','#e0ad82','#844e2b'], poles:0.06, seed:104 },
    fact:'Mundo helado de tono rojizo cubierto de metano congelado, nombrado en honor al dios creador de los Rapa Nui (Isla de Pascua).' },
  { key:'eris', name:'Eris', color:'#e6e6f0', kind:'Planeta enano · Disco disperso', isDwarf:true,
    a:67.78, e:0.4407, T:203830, rotH:25.9, R:0.1825, inc:44.04, tilt:78.0, moons:1,
    tex:{ type:'rocky', base:'#dcdce8', accents:['#b4b4c6','#f4f4fc','#9696aa'], poles:0.15, seed:105 },
    fact:'Uno de los planetas enanos más masivos y lejanos conocidos. Su descubrimiento en 2005 impulsó la redefinición oficial de «planeta» y la creación de esta categoría.' },
];

const ALL_BODIES = [...PLANETS, ...DWARF_PLANETS];

const SUN_INFO = {
  name:'Sol', kind:'Estrella (enana amarilla G2V)', color:'#ffcc55',
  fact:'Contiene el 99,86 % de toda la masa del sistema solar. Fusiona 600 millones de toneladas de hidrógeno por segundo y su luz tarda 8 minutos 20 s en llegar a la Tierra.'
};

// ---------------- Estado ----------------
const state = {
  simDays: 0,
  daysPerSec: 0,
  paused: false,
  lastSpeed: 0,
  follow: null,          // clave del cuerpo seguido
  selected: null,
  transition: null,
  tour: false,
  tourTimer: 0,
  tourIndex: 0,
};

const CARD_IMAGES = new Set(['sol', 'tierra', 'marte', 'jupiter']);
const TOUR_KEYS = ['sol', 'mercurio', 'venus', 'tierra', 'marte', 'ceres', 'jupiter', 'saturno', 'urano', 'neptuno', 'pluton', 'eris'];
const CAMERA_VIEWS = {
  panoramica: { pos: [0, 80, 190], target: [0, 0, 0] },
  cenital:    { pos: [0, 460, 18], target: [0, 0, 0] },
  interior:   { pos: [0, 34, 82],  target: [0, 0, 0] },
  exterior:   { pos: [0, 210, 460], target: [0, 0, 0] },
};

const sliderToSpeed = v => (v <= 0 ? 0 : Math.pow(1.06, v) - 1);
const speedToSlider = d => (d <= 0 ? 0 : Math.log(1 + d) / Math.log(1.06));
const fmt = (n, d = 2) => n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: d });

// ---------------- RNG con semilla ----------------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------- Texturas procedurales ----------------
function makeCanvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function rockyTexture(spec) {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    const rnd = mulberry32(spec.seed);
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const x = rnd() * w, y = rnd() * h;
      const small = i > 420;
      const rx = small ? 0.8 + rnd() * 5 : 2 + rnd() * 26;
      const ry = rx * (0.4 + rnd() * 0.8);
      ctx.fillStyle = spec.accents[(rnd() * spec.accents.length) | 0];
      ctx.globalAlpha = 0.08 + rnd() * 0.3;
      for (const ox of [x - w, x, x + w]) {           // envuelve el borde para evitar costuras
        ctx.beginPath();
        ctx.ellipse(ox, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (spec.poles > 0) {
      const p = h * spec.poles;
      let g = ctx.createLinearGradient(0, 0, 0, p);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, p);
      g = ctx.createLinearGradient(0, h - p, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.95)');
      ctx.fillStyle = g; ctx.fillRect(0, h - p, w, p);
    }
  });
}

function gasTexture(spec) {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    const rnd = mulberry32(spec.seed);
    ctx.fillStyle = spec.palette[0];
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const y0 = rnd() * h, bh = 3 + rnd() * 20;
      const amp = 1 + rnd() * 5;
      const k = 1 + ((rnd() * 3) | 0);                 // ciclos enteros -> sin costura
      const freq = (Math.PI * 2 * k) / w;
      const ph = rnd() * 7;
      ctx.fillStyle = spec.palette[1 + ((rnd() * (spec.palette.length - 1)) | 0)];
      ctx.globalAlpha = 0.35 + rnd() * 0.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, y0 + Math.sin(x * freq + ph) * amp);
      for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, y0 + bh + Math.sin(x * freq + ph) * amp);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (spec.spot) {
      const { x, y, rx, ry, color } = spec.spot;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.ellipse(x * w, y * h, rx * 1.4, ry * 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.ellipse(x * w, y * h, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

function earthTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    const rnd = mulberry32(42);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a2e5c'); g.addColorStop(0.5, '#12498a'); g.addColorStop(1, '#0a2e5c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const land = ['#3e7a3a', '#4a8a42', '#8a7a4a', '#6a8a3a', '#9a8a5a', '#2e6a34'];
    const blob = (x, y, rx, ry, color, alpha) => {
      ctx.fillStyle = color; ctx.globalAlpha = alpha;
      for (const ox of [x - w, x, x + w]) {
        ctx.beginPath(); ctx.ellipse(ox, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
      }
    };
    for (let c = 0; c < 9; c++) {                       // continentes
      const cx = rnd() * w, cy = h * 0.16 + rnd() * h * 0.68;
      for (let i = 0; i < 55; i++) {
        const x = cx + (rnd() - 0.5) * 95, y = cy + (rnd() - 0.5) * 52;
        blob(x, y, 3 + rnd() * 13, 2 + rnd() * 8, land[(rnd() * land.length) | 0], 0.5 + rnd() * 0.5);
      }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 130; i++) {                      // nubes
      blob(rnd() * w, rnd() * h, 6 + rnd() * 22, 1.5 + rnd() * 4, '#ffffff', 0.08 + rnd() * 0.1);
    }
    ctx.globalAlpha = 1;
    const p = h * 0.07;                                    // casquetes polares
    let g2 = ctx.createLinearGradient(0, 0, 0, p);
    g2.addColorStop(0, 'rgba(255,255,255,.95)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, w, p);
    g2 = ctx.createLinearGradient(0, h - p, 0, h);
    g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,.95)');
    ctx.fillStyle = g2; ctx.fillRect(0, h - p, w, p);
  });
}

function sunTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    const rnd = mulberry32(5);
    ctx.fillStyle = '#ffb320';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#ffd76a', '#ff9d2e', '#ffe9a8', '#ff7b1f', '#ffc94d'];
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = cols[(rnd() * cols.length) | 0];
      ctx.globalAlpha = 0.12 + rnd() * 0.35;
      ctx.beginPath();
      ctx.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 7, 1 + rnd() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

function moonTexture() {
  return rockyTexture({ base: '#9a9a94', accents: ['#7a7a74', '#b4b4ac', '#64645e', '#8a8a82'], poles: 0, seed: 7 });
}

function glowTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,240,200,1)');
    g.addColorStop(0.25, 'rgba(255,180,80,.55)');
    g.addColorStop(0.6, 'rgba(255,120,30,.12)');
    g.addColorStop(1, 'rgba(255,100,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function ringTexture() {
  return makeCanvasTexture(512, 16, (ctx, w, h) => {
    const rnd = mulberry32(99);
    for (let x = 0; x < w; x++) {
      const u = x / w;
      let a = 0.85;
      a *= 1 - 0.92 * Math.exp(-Math.pow((u - 0.62) / 0.035, 2));   // división de Cassini
      a *= 1 - 0.7 * Math.exp(-Math.pow((u - 0.93) / 0.012, 2));   // división de Encke
      a *= Math.min(1, u * 9) * Math.min(1, (1 - u) * 6);           // bordes suaves
      a *= 0.8 + 0.2 * Math.sin(u * 140 + Math.sin(u * 37) * 3);   // bandas finas
      const l = 0.78 + 0.18 * Math.sin(u * 55 + 2);
      ctx.fillStyle = `rgba(${(216 * l) | 0},${(201 * l) | 0},${(163 * l) | 0},${a.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });
}

function labelTexture(text) {
  return makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '600 58px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, w / 2, h / 2);
  });
}

// ---------------- Escena ----------------
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 6000);
camera.position.set(0, 260, 640);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('scene-container').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 900;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.6, 0.6);
composer.addPass(bloomPass);

scene.add(new THREE.AmbientLight(0x404860, 0.55));
const sunLight = new THREE.PointLight(0xfff2e0, 2.4, 0, 0);   // decay 0: ilumina todo por igual
scene.add(sunLight);

// ---------------- Skybox Vía Láctea (ImagenVideo) ----------------
const skyboxMesh = (() => {
  const geo = new THREE.SphereGeometry(2800, 64, 32);
  const mat = new THREE.MeshBasicMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    transparent: true,
    opacity: 0.72,
    color: 0xb8c8e8,
  });
  new THREE.TextureLoader().load('./assets/skybox_via_lactea.png', tex => {
    tex.colorSpace = THREE.SRGBColorSpace;
    mat.map = tex;
    mat.needsUpdate = true;
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  scene.add(mesh);
  return mesh;
})();

// ---------------- Estrellas de fondo ----------------
{
  const N = 7000;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const rnd = mulberry32(2024);
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const r = 1300 + rnd() * 1400;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const t = rnd();
    c.setHSL(t < 0.7 ? 0.6 : (t < 0.85 ? 0.12 : 0.0), 0.5, 0.55 + rnd() * 0.4);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({
    size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false,
  })));
}

// ---------------- Sol ----------------
const SUN_R = 7;
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(SUN_R, 48, 32),
  new THREE.MeshBasicMaterial({ map: sunTexture() })
);
sunMesh.userData.key = 'sol';
scene.add(sunMesh);

const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTexture(), color: 0xffcc66, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95,
}));
sunGlow.scale.setScalar(SUN_R * 5);
scene.add(sunGlow);

// ---------------- Planetas ----------------
const bodies = {};          // key -> datos de runtime
const pickMeshes = [sunMesh];
const orbitLines = [];
const labelSprites = [];
const rndPhase = mulberry32(1234);

for (const def of ALL_BODIES) {
  const aD = distScale(def.a);
  const bD = aD * Math.sqrt(1 - def.e * def.e);
  const r = radScale(def.R);

  const orbitGroup = new THREE.Group();
  orbitGroup.rotation.x = THREE.MathUtils.degToRad(def.inc);
  scene.add(orbitGroup);

  // línea de órbita (elipse con el Sol en un foco)
  const curve = new THREE.EllipseCurve(-aD * def.e, 0, aD, bD, 0, Math.PI * 2, false, 0);
  const pts = curve.getPoints(256).map(p => new THREE.Vector3(p.x, 0, p.y));
  const orbitLine = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: def.color, transparent: true, opacity: def.isDwarf ? 0.22 : 0.3 })
  );
  orbitGroup.add(orbitLine);
  orbitLines.push(orbitLine);

  // grupo que se desplaza a lo largo de la órbita
  const group = new THREE.Group();
  orbitGroup.add(group);

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.z = THREE.MathUtils.degToRad(def.tilt);
  group.add(tiltGroup);

  const tex = def.tex.type === 'earth' ? earthTexture()
            : def.tex.type === 'gas' ? gasTexture(def.tex)
            : rockyTexture(def.tex);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(r, 40, 28),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0 })
  );
  mesh.userData.key = def.key;
  tiltGroup.add(mesh);
  pickMeshes.push(mesh);

  // atmósfera de la Tierra (halo fresnel suave)
  if (def.key === 'tierra') {
    const atm = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.22, 40, 28),
      new THREE.ShaderMaterial({
        uniforms: {
          glowColor: { value: new THREE.Color(0x5aa8ff) },
          power: { value: 3.2 },
          strength: { value: 0.85 },
        },
        vertexShader: `
          varying vec3 vNormal; varying vec3 vView;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vNormal = normalize(mat3(modelMatrix) * normal);
            vView = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: `
          uniform vec3 glowColor; uniform float power; uniform float strength;
          varying vec3 vNormal; varying vec3 vView;
          void main() {
            float d = max(dot(normalize(vNormal), normalize(vView)), 0.0);
            float i = pow(d, power) * strength;
            gl_FragColor = vec4(glowColor * i, i);
          }`,
        side: THREE.BackSide, blending: THREE.AdditiveBlending,
        transparent: true, depthWrite: false,
      })
    );
    group.add(atm);
  }

  // anillos de Saturno
  if (def.key === 'saturno') {
    const inner = r * 1.35, outer = r * 2.4;
    const rg = new THREE.RingGeometry(inner, outer, 160, 1);
    const pos = rg.attributes.position, uv = rg.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const rr = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (rr - inner) / (outer - inner), 0.5);
    }
    uv.needsUpdate = true;
    const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({
      map: ringTexture(), side: THREE.DoubleSide, transparent: true, depthWrite: false,
    }));
    ring.rotation.x = -Math.PI / 2;
    tiltGroup.add(ring);
  }

  // etiqueta
  const label = new THREE.Sprite(new THREE.SpriteMaterial({
    map: labelTexture(def.name), transparent: true, depthTest: false, depthWrite: false,
  }));
  label.position.set(0, r + 1.6, 0);
  label.renderOrder = 999;
  label.scale.set(8, 2, 1);
  group.add(label);
  labelSprites.push(label);

  bodies[def.key] = {
    def, orbitGroup, group, mesh, orbitLine, label,
    aD, bD, r,
    M0: rndPhase() * Math.PI * 2,
    spinAngle: 0,
    lastE: 0, lastR: def.a,
    moons: [],
  };
}

// etiqueta del Sol
{
  const label = new THREE.Sprite(new THREE.SpriteMaterial({
    map: labelTexture('Sol'), transparent: true, depthTest: false, depthWrite: false,
  }));
  label.position.set(0, SUN_R + 3, 0);
  label.renderOrder = 999;
  label.scale.set(8, 2, 1);
  sunMesh.add(label);
  labelSprites.push(label);
}

// ---------------- Lunas ----------------
function addMoon(parentKey, moonDef) {
  const parent = bodies[parentKey];
  const pivot = new THREE.Group();
  pivot.rotation.x = THREE.MathUtils.degToRad(moonDef.inc || 0);
  parent.group.add(pivot);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(moonDef.r, 20, 14),
    new THREE.MeshStandardMaterial({ color: moonDef.color, roughness: 1 })
  );
  pivot.add(mesh);
  parent.moons.push({ mesh, pivot, ...moonDef });
}

addMoon('tierra', { dist: 3.6, T: 27.32, r: 0.55, color: 0x9a9a94, inc: 5.1, phase: 1.2 });
addMoon('jupiter', { dist: 5.8, T: 1.769, r: 0.34, color: 0xe8d27a, inc: 0, phase: 0.3 });   // Ío
addMoon('jupiter', { dist: 6.7, T: 3.551, r: 0.3, color: 0xcfc4b4, inc: 0.5, phase: 2.1 });  // Europa
addMoon('jupiter', { dist: 7.8, T: 7.155, r: 0.46, color: 0x9a8878, inc: 0.2, phase: 4.0 }); // Ganímedes
addMoon('jupiter', { dist: 9.2, T: 16.689, r: 0.44, color: 0x6e6259, inc: 0.4, phase: 5.5 }); // Calisto
addMoon('saturno', { dist: 5.2, T: 15.945, r: 0.42, color: 0xd8a85a, inc: 0.3, phase: 1.0 }); // Titán
addMoon('pluton', { dist: 2.1, T: 6.387, r: 0.42, color: 0x9b9288, inc: 0.1, phase: 0.8 });   // Caronte

// ---------------- Cinturón de asteroides ----------------
const beltGroup = new THREE.Group();
scene.add(beltGroup);
{
  const COUNT = 2000;
  const geo = new THREE.DodecahedronGeometry(0.14, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x9a8f85, roughness: 1 });
  const belt = new THREE.InstancedMesh(geo, mat, COUNT);
  const dummy = new THREE.Object3D();
  const rnd = mulberry32(777);
  for (let i = 0; i < COUNT; i++) {
    const rad = 27.5 + rnd() * 7;
    const ang = rnd() * Math.PI * 2;
    dummy.position.set(rad * Math.cos(ang), (rnd() - 0.5) * 1.6, rad * Math.sin(ang));
    dummy.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
    dummy.scale.setScalar(0.35 + rnd() * 1.1);
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
  }
  belt.instanceMatrix.needsUpdate = true;
  beltGroup.add(belt);
}

// ---------------- Mecánica orbital (Kepler) ----------------
function solveKepler(M, e) {
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 5; i++) {
    E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

function updateBodies(dtDays) {
  const t = state.simDays;
  for (const def of ALL_BODIES) {
    const b = bodies[def.key];
    const M = b.M0 + (Math.PI * 2 * t) / def.T;
    const E = solveKepler(M % (Math.PI * 2), def.e);
    b.lastE = E;
    b.lastR = def.a * (1 - def.e * Math.cos(E));
    b.group.position.set(b.aD * (Math.cos(E) - def.e), 0, b.bD * Math.sin(E));
    b.spinAngle += ((dtDays * 24) / def.rotH) * Math.PI * 2;
    b.mesh.rotation.y = b.spinAngle;
    for (const m of b.moons) {
      const ang = m.phase + (Math.PI * 2 * t) / m.T;
      m.mesh.position.set(m.dist * Math.cos(ang), 0, m.dist * Math.sin(ang));
    }
  }
  beltGroup.rotation.y = (Math.PI * 2 * t) / 1680;
  sunMesh.rotation.y = (Math.PI * 2 * t) / 25.05;
}

// ---------------- Cámara: seguir / transiciones ----------------
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const lastFollowPos = new THREE.Vector3();

function worldPosOf(key, out) {
  if (key === 'sol') return out.set(0, 0, 0);
  return bodies[key].group.getWorldPosition(out);
}

function flyDistance(key) {
  return key === 'sol' ? 46 : Math.max(bodies[key].r * 9, 10);
}

function startFlyToBody(key) {
  const p = worldPosOf(key, tmpV).clone();
  const dir = camera.position.clone().sub(p);
  if (dir.lengthSq() < 1e-6) dir.set(0, 0.4, 1);
  dir.normalize();
  state.transition = {
    t: 0, dur: 1.15, key,
    fromPos: camera.position.clone(),
    fromTarget: controls.target.clone(),
    dir,
  };
  controls.enabled = false;
}

function startFlyToView(pos, target) {
  state.transition = {
    t: 0, dur: 0.9, key: null,
    fromPos: camera.position.clone(),
    fromTarget: controls.target.clone(),
    toPos: pos.clone(), toTarget: target.clone(),
  };
  controls.enabled = false;
}

const easeInOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function updateCamera(dt) {
  const tr = state.transition;
  if (tr) {
    tr.t += dt;
    const k = easeInOutCubic(Math.min(tr.t / tr.dur, 1));
    if (tr.key) {
      const p = worldPosOf(tr.key, tmpV);
      const dist = flyDistance(tr.key);
      tmpV2.copy(p).addScaledVector(tr.dir, dist);
      camera.position.lerpVectors(tr.fromPos, tmpV2, k);
      controls.target.lerpVectors(tr.fromTarget, p, k);
    } else {
      camera.position.lerpVectors(tr.fromPos, tr.toPos, k);
      controls.target.lerpVectors(tr.fromTarget, tr.toTarget, k);
    }
    if (tr.t >= tr.dur) {
      state.transition = null;
      controls.enabled = true;
      if (tr.key) {
        state.follow = tr.key;
        worldPosOf(tr.key, lastFollowPos);
      } else {
        state.follow = null;
      }
    }
  } else if (state.follow) {
    const p = worldPosOf(state.follow, tmpV);
    camera.position.add(tmpV2.copy(p).sub(lastFollowPos));
    controls.target.copy(p);
    lastFollowPos.copy(p);
  }
}

// ---------------- Selección ----------------
function setActiveViewButton(viewKey) {
  document.querySelectorAll('.view-btn[data-view]').forEach(el =>
    el.classList.toggle('active', el.dataset.view === viewKey));
}

function stopTour() {
  if (!state.tour) return;
  state.tour = false;
  const btn = document.getElementById('btn-tour');
  if (btn) {
    btn.classList.remove('active');
    btn.textContent = '▶ Tour';
  }
}

function startTour() {
  state.tour = true;
  state.tourTimer = 0;
  state.tourIndex = 0;
  setActiveViewButton(null);
  const btn = document.getElementById('btn-tour');
  if (btn) {
    btn.classList.add('active');
    btn.textContent = '⏹ Parar Tour';
  }
  selectBody(TOUR_KEYS[0], true);
}

function toggleTour() {
  if (state.tour) stopTour();
  else startTour();
}

function selectBody(key, fromTour = false) {
  if (!fromTour) stopTour();
  setActiveViewButton(key === 'saturno' ? 'saturno' : null);
  state.selected = key;
  document.querySelectorAll('.body-item').forEach(el =>
    el.classList.toggle('active', el.dataset.key === key));
  controls.minDistance = key === 'sol' ? 12 : bodies[key].r * 2.0;
  showInfo(key);
  startFlyToBody(key);
}

function deselect() {
  stopTour();
  state.selected = null;
  state.follow = null;
  document.querySelectorAll('.body-item').forEach(el => el.classList.remove('active'));
  document.getElementById('info').classList.add('hidden');
  controls.minDistance = 4;
}

function applyPresetView(viewKey) {
  stopTour();
  if (viewKey === 'saturno') {
    selectBody('saturno');
    return;
  }
  const spec = CAMERA_VIEWS[viewKey];
  if (!spec) return;
  deselect();
  setActiveViewButton(viewKey);
  startFlyToView(new THREE.Vector3(...spec.pos), new THREE.Vector3(...spec.target));
}

function resetView() {
  applyPresetView('panoramica');
}

// ---------------- Interfaz: lista lateral ----------------
{
  const sidebar = document.getElementById('sidebar');
  const addItem = it => {
    const btn = document.createElement('button');
    btn.className = 'body-item';
    btn.dataset.key = it.key;
    if (it.isDwarf) btn.dataset.dwarf = '1';
    btn.innerHTML = `<span class="dot" style="--c:${it.color}"></span>${it.name}`;
    btn.addEventListener('click', () => selectBody(it.key));
    sidebar.appendChild(btn);
  };
  [{ key: 'sol', name: 'Sol', color: SUN_INFO.color }, ...PLANETS].forEach(addItem);
  const sep = document.createElement('div');
  sep.className = 'sidebar-sep';
  sep.textContent = 'Planetas enanos';
  sidebar.appendChild(sep);
  DWARF_PLANETS.forEach(addItem);
}

// ---------------- Interfaz: panel de información ----------------
const infoEl = document.getElementById('info');

function orbitalPeriodText(T) {
  return T < 1000 ? `${fmt(T, 1)} días` : `${fmt(T / 365.25, 1)} años`;
}
function rotationText(rotH) {
  const retro = rotH < 0 ? ' (retrógrada)' : '';
  const h = Math.abs(rotH);
  return h < 48 ? `${fmt(h, 1)} h${retro}` : `${fmt(h / 24, 1)} días${retro}`;
}

function showInfo(key) {
  const cardImg = CARD_IMAGES.has(key)
    ? `<img class="card-img" src="./assets/cards/${key}.png" alt="${key}" onerror="this.remove()">`
    : '';
  let html;
  if (key === 'sol') {
    html = `
      ${cardImg}
      <div class="head"><span class="dot" style="--c:${SUN_INFO.color}"></span><h2>Sol</h2>
      <button id="info-close" title="Cerrar (Esc)">✕</button></div>
      <p class="kind">${SUN_INFO.kind}</p>
      <dl>
        <dt>Diámetro</dt><dd>1.392.700 km</dd>
        <dt>Masa</dt><dd>99,86 % del sistema</dd>
        <dt>Rotación</dt><dd>~25 días (ecuador)</dd>
        <dt>Temperatura</dt><dd>5.505 °C (superficie)</dd>
        <dt>Edad</dt><dd>~4.600 M de años</dd>
      </dl>
      <p class="fact">${SUN_INFO.fact}</p>
      <span class="follow-chip">📍 Siguiendo al Sol</span>`;
  } else {
    const def = bodies[key].def;
    html = `
      ${cardImg}
      <div class="head"><span class="dot" style="--c:${def.color}"></span><h2>${def.name}</h2>
      <button id="info-close" title="Cerrar (Esc)">✕</button></div>
      <p class="kind">${def.kind} · Inclinación orbital ${fmt(def.inc, 2)}°</p>
      <dl>
        <dt>Distancia media</dt><dd>${fmt(def.a, 3)} UA · ${fmt(def.a * AU_KM, 1)} M km</dd>
        <dt>Distancia actual</dt><dd id="info-live-dist">—</dd>
        <dt>Velocidad orbital</dt><dd id="info-live-vel">—</dd>
        <dt>Periodo orbital</dt><dd>${orbitalPeriodText(def.T)}</dd>
        <dt>Rotación</dt><dd>${rotationText(def.rotH)}</dd>
        <dt>Diámetro</dt><dd>${fmt(def.R * 12742, 0)} km</dd>
        <dt>Inclinación axial</dt><dd>${fmt(def.tilt, 2)}°</dd>
        <dt>Satélites</dt><dd>${def.moons}</dd>
      </dl>
      <p class="fact">${def.fact}</p>
      <span class="follow-chip">📍 Siguiendo a ${def.name}</span>`;
  }
  infoEl.innerHTML = html;
  infoEl.classList.remove('hidden');
  document.getElementById('info-close').addEventListener('click', deselect);
}

function updateLiveInfo() {
  if (!state.selected || state.selected === 'sol') return;
  const b = bodies[state.selected];
  const def = b.def;
  const r = b.lastR;
  const v = 29.78 * Math.sqrt(Math.max(0, 2 / r - 1 / def.a));  // vis-viva, km/s
  const dEl = document.getElementById('info-live-dist');
  const vEl = document.getElementById('info-live-vel');
  if (dEl) dEl.textContent = `${fmt(r, 3)} UA · ${fmt(r * AU_KM, 1)} M km`;
  if (vEl) vEl.textContent = `${fmt(v, 1)} km/s`;
}

// ---------------- Interfaz: controles de tiempo ----------------
const speedSlider = document.getElementById('speed');
const speedVal = document.getElementById('speed-val');
const dateEl = document.getElementById('date');
const pauseBtn = document.getElementById('btn-pause');
const startDate = new Date();

function fmtSpeed(d) {
  if (d <= 0) return '⏸ Pausado';
  if (d < 1) return `${fmt(d, 2)} días/s`;
  if (d < 60) return `${fmt(d, 1)} días/s`;
  return `${fmt(d / 365.25, 2)} años/s`;
}

function applySpeed() {
  state.daysPerSec = sliderToSpeed(+speedSlider.value);
  if (state.daysPerSec > 0) state.lastSpeed = state.daysPerSec;
  speedVal.textContent = fmtSpeed(state.daysPerSec);
}

function togglePause() {
  state.paused = !state.paused;
  if (state.paused) {
    speedSlider.value = 0;
    pauseBtn.textContent = '▶';
  } else {
    speedSlider.value = Math.round(speedToSlider(state.lastSpeed || 6.7));
    pauseBtn.textContent = '⏸';
  }
  applySpeed();
}

speedSlider.addEventListener('input', applySpeed);
pauseBtn.addEventListener('click', togglePause);
document.getElementById('btn-today').addEventListener('click', () => { state.simDays = 0; });
document.getElementById('btn-reset').addEventListener('click', resetView);
document.getElementById('tgl-orbits').addEventListener('change', e => {
  const showDwarfs = document.getElementById('tgl-dwarfs').checked;
  for (const def of ALL_BODIES) {
    bodies[def.key].orbitLine.visible = e.target.checked && (!def.isDwarf || showDwarfs);
  }
});
document.getElementById('tgl-labels').addEventListener('change', e => {
  const showDwarfs = document.getElementById('tgl-dwarfs').checked;
  for (const def of ALL_BODIES) {
    bodies[def.key].label.visible = e.target.checked && (!def.isDwarf || showDwarfs);
  }
  labelSprites[labelSprites.length - 1].visible = e.target.checked;
});
document.getElementById('tgl-dwarfs').addEventListener('change', e => {
  const show = e.target.checked;
  const showOrbits = document.getElementById('tgl-orbits').checked;
  const showLabels = document.getElementById('tgl-labels').checked;
  for (const def of DWARF_PLANETS) {
    const b = bodies[def.key];
    b.orbitGroup.visible = show;
    b.orbitLine.visible = show && showOrbits;
    b.label.visible = show && showLabels;
  }
  document.querySelectorAll('.body-item[data-dwarf="1"]').forEach(el =>
    el.classList.toggle('hidden', !show));
  document.querySelectorAll('.sidebar-sep').forEach(el =>
    el.classList.toggle('hidden', !show));
  if (!show && state.selected && bodies[state.selected]?.def.isDwarf) deselect();
});
document.getElementById('tgl-skybox').addEventListener('change', e => {
  skyboxMesh.visible = e.target.checked;
});
document.querySelectorAll('.view-btn[data-view]').forEach(btn =>
  btn.addEventListener('click', () => applyPresetView(btn.dataset.view)));
document.getElementById('btn-tour').addEventListener('click', toggleTour);

// ---------------- Ayuda ----------------
const helpModal = document.getElementById('help-modal');
const helpBackdrop = document.getElementById('help-backdrop');
function toggleHelp(show) {
  helpModal.classList.toggle('hidden', !show);
  helpBackdrop.classList.toggle('hidden', !show);
}
document.getElementById('btn-help').addEventListener('click', () => toggleHelp(true));
document.getElementById('help-close').addEventListener('click', () => toggleHelp(false));
helpBackdrop.addEventListener('click', () => toggleHelp(false));

// ---------------- Selección con clic / hover ----------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0, downY = 0;

renderer.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
renderer.domElement.addEventListener('pointerup', e => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;   // era un arrastre
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickMeshes, false);
  if (hits.length) selectBody(hits[0].object.userData.key);
});
renderer.domElement.addEventListener('pointermove', e => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  renderer.domElement.style.cursor = raycaster.intersectObjects(pickMeshes, false).length ? 'pointer' : 'grab';
});

// ---------------- Teclado ----------------
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') return;
  const k = e.key;
  if (k === ' ') { e.preventDefault(); togglePause(); }
  else if (k === 'ArrowUp' || k === 'ArrowRight') { speedSlider.value = Math.min(100, +speedSlider.value + 5); applySpeed(); }
  else if (k === 'ArrowDown' || k === 'ArrowLeft') { speedSlider.value = Math.max(0, +speedSlider.value - 5); applySpeed(); }
  else if (k === 'Escape') {
    if (!helpModal.classList.contains('hidden')) toggleHelp(false);
    else deselect();
  }
  else if (k === 'r' || k === 'R') resetView();
  else if (k === 'o' || k === 'O') { const t = document.getElementById('tgl-orbits'); t.checked = !t.checked; t.dispatchEvent(new Event('change')); }
  else if (k === 'l' || k === 'L') { const t = document.getElementById('tgl-labels'); t.checked = !t.checked; t.dispatchEvent(new Event('change')); }
  else if (k === 'e' || k === 'E') { const t = document.getElementById('tgl-dwarfs'); t.checked = !t.checked; t.dispatchEvent(new Event('change')); }
  else if (k === 'g' || k === 'G') { const t = document.getElementById('tgl-skybox'); t.checked = !t.checked; t.dispatchEvent(new Event('change')); }
  else if (k === 't' || k === 'T') toggleTour();
  else if (k === '?' || k === 'h' || k === 'H') toggleHelp(helpModal.classList.contains('hidden'));
  else if (k >= '0' && k <= '8') {
    const idx = +k;
    selectBody(idx === 0 ? 'sol' : PLANETS[idx - 1].key);
  }
});

// ---------------- Etiquetas: escala con la distancia ----------------
function updateLabels() {
  for (const s of labelSprites) {
    if (!s.visible) continue;
    s.getWorldPosition(tmpV);
    const d = camera.position.distanceTo(tmpV);
    const sc = THREE.MathUtils.clamp(d * 0.026, 0.9, 14);
    s.scale.set(sc * 4, sc, 1);
  }
}

// El halo del sol se desvanece cuando la cámara está dentro de él
// (si no, tiñe toda la pantalla al seguir planetas interiores)
function updateSunGlow() {
  const d = camera.position.length();
  sunGlow.material.opacity = THREE.MathUtils.clamp((d - 13) / 26, 0, 1) * 0.95;
}

// ---------------- Bucle principal ----------------
const clock = new THREE.Clock();
let liveTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  const effSpeed = state.paused ? 0 : state.daysPerSec;
  state.simDays += effSpeed * dt;

  updateBodies(effSpeed * dt);
  if (state.tour && !state.transition) {
    state.tourTimer += dt;
    if (state.tourTimer >= 6.5) {
      state.tourTimer = 0;
      state.tourIndex = (state.tourIndex + 1) % TOUR_KEYS.length;
      selectBody(TOUR_KEYS[state.tourIndex], true);
    }
  }
  updateCamera(dt);
  controls.update();
  updateLabels();
  updateSunGlow();

  liveTimer += dt;
  if (liveTimer > 0.25) {
    liveTimer = 0;
    updateLiveInfo();
    dateEl.textContent = '📅 ' + new Date(startDate.getTime() + state.simDays * 86400000)
      .toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  composer.render();
}

// ---------------- Resize ----------------
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

// ---------------- Arranque ----------------
window.__state = state;   // útil para depurar desde la consola del navegador
applySpeed();
updateBodies(0);
animate();
// Pequeño zoom de bienvenida
setTimeout(() => startFlyToView(new THREE.Vector3(0, 80, 190), new THREE.Vector3(0, 0, 0)), 250);