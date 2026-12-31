// مَعْلَم — رحلة الهيرو الحية: أربع عوالم جوه بعض، والسكرول هو اللي بيحرّك الكاميرا
// home.js بيكتب window.MALAM.p (من 0 لـ 1) وإحنا بنقراه كل فريم
import * as THREE from 'three';
import { SVGLoader } from '../../vendor/three/SVGLoader.js';
import { H1, QM } from './h1-data.js';

const M = (window.MALAM = window.MALAM || {});
if (M.p == null) M.p = 0;
if (M.active == null) M.active = true;
const canvas = document.querySelector('.hero__gl');

/* ── أدوات صغيرة ── */
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const easeIn = (x) => x * x;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const bounce = (x) => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
};
const SRGB = { paper: [0.871, 0.914, 0.902], ink: [0.004, 0.153, 0.188], orange: [0.945, 0.361, 0.192], amber: [0.955, 0.4, 0.14] };
const C = { teal: 0x012730, ink2: 0x0d4250, orange: 0xF15C31, orangeDk: 0xb93f1c, mint: 0x6CC7B4, paper: 0xDEE9E6, cream: 0xfff1e4 };

function die(e) { console.warn('hero3d', e); fail(); }
function fail() {
  M.webgl = false;
  if (canvas) canvas.style.display = 'none';
  if (typeof M.onfail === 'function') M.onfail();
}

/* ── البناء على دفعات: كل كام ملّي ثانية بنسيب المتصفح يرسم، فالستارة ماتقفش وإحنا بنبني ── */
const PERF = /[?&]perf\b/.test(location.search), marks = [];      // ?perf في اللينك بيطبع سطر واحد بزمن كل خطوة
let sliceT = performance.now();
function mark(name) { if (PERF && (name !== 'link' || performance.now() - sliceT > 9)) marks.push(name + ' ' + (performance.now() - sliceT).toFixed(0) + 'ms@' + performance.now().toFixed(0)); }
async function nextSlice(name) {
  mark(name);
  if (performance.now() - sliceT > 6) await new Promise((r) => setTimeout(r, 0));
  sliceT = performance.now();
}

async function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return fail(); }
  if (!renderer.getContext()) return fail();
  M.webgl = true;
  const host = canvas.parentElement;
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  let dprCap = coarse ? 1.5 : 1.25;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 16 / 9, 0.05, 220);
  scene.add(camera);
  let W = 1, H = 1, portrait = false, aspect = 1, sizeKey = '';

  /* ════════ حاجات مشتركة ════════ */
  // نحجز مساحة الرسم من الأول والكارت لسه فاضي
  if (host.clientWidth && host.clientHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    sizeKey = host.clientWidth + 'x' + host.clientHeight + '@' + dpr; renderer.setPixelRatio(dpr); renderer.setSize(host.clientWidth, host.clientHeight, false);
  }
  await nextSlice('context');
  // forceSinglePass: الشفاف أبو وشّين three بيرسمه مرتين وبيعيد حساب الشيدر بتاعه كل فريم. كلها لون واحد مسطح، فالشكل واحد والحِمل أقل بكتير
  const flat = (hex, o) => new THREE.MeshBasicMaterial(Object.assign({ color: hex, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true }, o || {}));
  function roundedPoly(pts) {             // pts: [x, y, r]
    const s = new THREE.Shape(), n = pts.length, at = (i) => pts[(i + n) % n];
    for (let i = 0; i < n; i++) {
      const [x, y, r] = at(i), [px, py] = at(i - 1), [nx, ny] = at(i + 1);
      const d1 = Math.hypot(px - x, py - y), d2 = Math.hypot(nx - x, ny - y);
      const ax = x + (px - x) / d1 * r, ay = y + (py - y) / d1 * r, bx = x + (nx - x) / d2 * r, by = y + (ny - y) / d2 * r;
      if (i === 0) s.moveTo(ax, ay); else s.lineTo(ax, ay);
      s.quadraticCurveTo(x, y, bx, by);
    }
    s.closePath(); return s;
  }
  const TOP = [[0, 0, 14], [83, 157, 14], [253, 157, 14], [170, 0, 64]];
  const BOT = TOP.map(([x, y, r]) => [253 - x, y, r]).reverse();
  function radialTex(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => grd.addColorStop(o, col)); g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const TILE_W = 174.5, TILE_H = 360;
  function patternTex(stroke, lw) {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * TILE_H / TILE_W);
    const g = c.getContext('2d'), k = 512 / TILE_W;
    g.scale(k, k); g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round';
    const draw = (pts, ox, oy) => {
      for (const dx of [-TILE_W, 0, TILE_W]) {
        const sh = roundedPoly(pts.map(([x, y, r]) => [x * 0.66 + ox + dx, y * 0.66 + oy, r * 0.66]));
        const p = sh.getPoints(18); g.beginPath(); p.forEach((v, i) => (i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y))); g.closePath(); g.stroke();
      }
    };
    draw(TOP, 75, 70); draw(BOT, 1, 70 + 103.6);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const quadVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }';
  const DITHER = 'float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);';

  /* ════════ العالم 1 و4: المشهد الكحلي، الزجاج والدرب ════════ */
  const bgDark = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { uT: { value: 0 }, uAspect: { value: 1 }, uLift: { value: 0 } },
    vertexShader: quadVS,
    fragmentShader: `
      uniform float uT, uAspect, uLift; varying vec2 vUv;
      float blob(vec2 p, vec2 c, float r){ vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }
      void main(){
        vec2 p = vec2((vUv.x - .5) * uAspect, vUv.y - .5 - uLift);
        float a = uT * 6.2831853;
        vec3 teal = vec3(0.004, 0.153, 0.188), deep = vec3(0.0, 0.098, 0.125), orange = vec3(0.945, 0.361, 0.192);
        vec3 col = mix(teal * 1.55, deep, smoothstep(-.12, .62, abs(p.y + .2)));
        vec2 e = (p - vec2(.06 * sin(a), -.25)) / vec2(1.05, .2);
        float g = exp(-dot(e, e)) * .8;
        g += blob(p, vec2(.95 + .08 * sin(a + 1.3), -.52 + .05 * cos(a)), .40) * .55;
        g = clamp(g, 0., 1.);
        col = mix(col, orange, g);
        ${DITHER}
        col += (n - .5) / 255. * 2.;
        gl_FragColor = vec4(pow(max(col, 0.), vec3(2.2)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  bgDark.frustumCulled = false; bgDark.renderOrder = -10; scene.add(bgDark);

  /* ── تجهيز الشيدرات في الخلفية: كارت الشاشة بيجمّعها لوحده، وإحنا بنسأله «خلصت؟» من غير ما نوقف الصفحة ── */
  const progs = renderer.info.programs;
  async function compiled() {
    const wait = progs.slice(), t0 = performance.now();
    while (wait.some((x) => !x.isReady()) && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 16));
    sliceT = performance.now();
    for (const x of wait) { x.getUniforms(); x.getAttributes(); await nextSlice('link'); }      // أول سؤال للشيدر عن متغيراته بيستنى الكارت، فبنسأله وهو فاضي
  }
  // بنستنى الكارت يخلّص اللي في إيده من غير ما نوقف الصفحة
  const gl = renderer.getContext();
  async function gpuIdle() {
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); if (!f) return;
    gl.flush();
    do await new Promise((r) => setTimeout(r, 8)); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t0 < 2000);
    gl.deleteSync(f); sliceT = performance.now();
  }
  // لو الكارت متأخر 3 فريمات بنفوّت الرسمة دي بدل ما الطابور يطول ويطلع تهنيجة مرة واحدة
  const fences = []; let behindT = 0;
  function gpuBehind(now) {
    while (fences.length && gl.getSyncParameter(fences[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(fences.shift());
    if (fences.length < 3) { behindT = now; return false; }
    if (now - behindT > 400) { fences.length = 0; return false; }
    return true;
  }
  const tinyRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  function compileOffscreen(objs) {        // نسخة الشيدر اللي بتترسم جوه لقطة الزجاج (من غير تون مابينج)
    const tm = renderer.toneMapping; renderer.setRenderTarget(tinyRT); renderer.toneMapping = THREE.NoToneMapping;
    objs.forEach((o) => renderer.compile(o, camera, scene));
    renderer.toneMapping = tm; renderer.setRenderTarget(null);
  }

  // خريطة الانعكاسات على مرحلتين: الأول نمشي نفس الخطوات بـ«ريندرر» بيجمّع الشيدرات بس من غير رسم، ولما تجهز نرسم بجد
  function envScene() {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: 0x021c22, side: THREE.BackSide })));
    const panel = (w, h, col, k, pos) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
    };
    panel(30, 7, 0xfff1e6, 13, [0, 22, 8]);
    panel(18, 12, C.orange, 5, [-22, -4, 10]);
    panel(30, 10, C.orange, 3.2, [0, -18, -8]);
    panel(8, 16, C.mint, 5, [24, 6, -6]); panel(8, 16, 0xfff1e6, 6, [-24, 8, -10]);
    panel(10, 4, 0xffffff, 6, [10, 10, 22]);
    return env;
  }
  const env = envScene(), seen = new Set(), dry = Object.create(renderer);
  dry.setRenderTarget = () => {};
  dry.render = (o, cam) => { const k = o.material || o; if (!seen.has(k)) { seen.add(k); renderer.compile(o, cam); } };
  const dryPM = new THREE.PMREMGenerator(dry);
  renderer.setRenderTarget(tinyRT);
  scene.environment = dryPM.fromScene(env, 0.03).texture;      // لسه فاضية: بس بمواصفات الخريطة الحقيقية، عشان شيدر الزجاج يتجمّع من دلوقتي
  renderer.setRenderTarget(null);
  function buildEnv() {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.03).texture; pm.dispose(); dryPM.dispose();
    env.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  }
  await nextSlice('env-compile');

  function pieceGeo(pts) {
    const g = new THREE.ExtrudeGeometry(roundedPoly(pts.map(([x, y, r]) => [x, -y, r])), { depth: 30, bevelEnabled: true, bevelThickness: 17, bevelSize: 15, bevelOffset: -15, bevelSegments: 10, curveSegments: 24 });
    g.scale(0.01, 0.01, 0.01); return g;
  }
  let glass = new THREE.MeshPhysicalMaterial({
    color: 0xffe9de, roughness: 0.42, metalness: 0, transmission: 1, thickness: 0.7, ior: 1.4,
    attenuationColor: new THREE.Color(0xff5a28), attenuationDistance: 1.1,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7,
    emissive: new THREE.Color(C.orange), emissiveIntensity: 0.1, specularIntensity: 1
  });
  // اللي ورا الزجاج متغبّش كده كده: بنرسم لقطته بنص المقاس، وبنقرا من درجة أوضح بواحدة، فالتغبيش هو هو والكارت بيرتاح
  const TS = 0.5;
  renderer.transmissionResolutionScale = TS;
  glass.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <transmission_pars_fragment>', THREE.ShaderChunk.transmission_pars_fragment.replace(
      'log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior )',
      'max( 0.0, log2( transmissionSamplerSize.x * ' + (1 / TS).toFixed(1) + ' ) * applyIorToRoughness( roughness, ior ) - ' + Math.log2(1 / TS).toFixed(1) + ' )'));
  };
  const g1 = new THREE.Group(); scene.add(g1);
  const element = new THREE.Group();
  const top = new THREE.Mesh(pieceGeo(TOP), glass); renderer.compile(top, camera, scene); await nextSlice('glass-top');
  const bot = new THREE.Mesh(pieceGeo(BOT), glass); await nextSlice('glass-bot');
  top.position.set((170 - 211.5) * 0.01, 1.565, -0.3);
  bot.position.set((0 - 211.5) * 0.01, -0.005, -0.3);
  element.add(top, bot);
  // القلب منوّر من نصه مش لون واحد: الكاميرا بتغطس فيه، ولو مسطح الشاشة كلها بتبقى أحمر سادة
  [top, bot].forEach((m) => { const g = m.geometry, q = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / 2.53, 1 + q.getY(i) / 1.57); uv.needsUpdate = true; });
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.08), map: radialTex([[0, '#ffe2a0'], [0.22, '#ffb061'], [0.55, '#ff7a30'], [1, '#e84a1c']]) });
  [top, bot].forEach((m) => { const c = new THREE.Mesh(m.geometry, coreMat); c.scale.set(0.5, 0.5, 0.25); c.position.set(0.63, -0.39, 0.13); m.add(c); });
  g1.add(element);
  compileOffscreen([bgDark, top.children[0]]); renderer.compile(top.children[0], camera, scene); renderer.compile(bgDark, camera, scene);
  await nextSlice('glass-core');
  const glowTex = radialTex([[0, 'rgba(255,150,100,.9)'], [0.2, 'rgba(241,92,49,.5)'], [0.45, 'rgba(241,92,49,.2)'], [0.7, 'rgba(241,92,49,.06)'], [1, 'rgba(241,92,49,0)']]);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.3 }));
  glow.position.set(0, 0.1, -2.2); glow.scale.setScalar(7.5); g1.add(glow);

  // الدرب
  const DZ = 2.1, U = 0.0068, GROUND_Y = -1.75, GW = 70, GD = 70;
  const road = new THREE.Group(); scene.add(road);
  const groundMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { map: { value: patternTex('rgba(160,226,212,.95)', 1.7) }, uOff: { value: 0 }, uRep: { value: new THREE.Vector2(GW / (TILE_W * U), GD / (TILE_H * U * DZ)) }, uCam: { value: new THREE.Vector3() }, uA: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform sampler2D map; uniform float uOff, uA; uniform vec2 uRep; uniform vec3 uCam; varying vec2 vUv; varying vec3 vW;
      void main(){
        vec4 t = texture2D(map, vec2(vUv.x * uRep.x, vUv.y * uRep.y + uOff));
        float d = distance(vW.xz, uCam.xz);
        float fade = smoothstep(30., 6., d) * smoothstep(0.5, 3.5, d);
        gl_FragColor = vec4(t.rgb, t.a * fade * uA);
        #include <colorspace_fragment>
      }`
  });
  await nextSlice('ground-tex'); renderer.initTexture(groundMat.uniforms.map.value); await nextSlice('ground-upload');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(GW, GD), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, GROUND_Y, -GD / 2 + 12); road.add(ground);
  const ROWS = 24, rowLen = TILE_H * U * DZ, colLen = TILE_W * U;
  const litGeo = new THREE.ShapeGeometry(roundedPoly(TOP.map(([x, y, r]) => [x * 0.66, y * 0.66, r * 0.66])), 12);
  litGeo.scale(U, U * DZ, U);
  const lits = [];
  [[-5, 0], [3, 1], [-11, 1], [9, 0], [-2, 1], [14, 1], [-17, 0]].forEach(([col, ph]) => {
    for (let r = 0; r < ROWS / 2; r++) {
      const m = new THREE.Mesh(litGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.orange).multiplyScalar(1.25), side: THREE.DoubleSide, transparent: true, forceSinglePass: true }));
      m.rotation.x = Math.PI / 2; m.userData = { col, row: r * 2 + ph };
      road.add(m); lits.push(m);
    }
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: radialTex([[0, 'rgba(241,92,49,.6)'], [0.5, 'rgba(241,92,49,.16)'], [1, 'rgba(241,92,49,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, GROUND_Y + 0.01, 0); g1.add(pool);

  await nextSlice('road');

  // «؟» داخلة والنقطة طالعة: مرسومين من مسارات الخط نفسه، من غير ما نستنى تحميل خط
  function glyphTex(draw) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); draw(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const qTex = glyphTex((g) => {
    const k = 200 / 785; g.translate(128 - 246.5 * k, 128 - 627.5 * k); g.scale(k, k);
    g.fillStyle = 'rgba(222,233,230,.94)'; g.fill(new Path2D(QM.base)); g.fill(new Path2D(QM.dots[0].d));
  });
  const dTex = glyphTex((g) => { g.translate(128, 128); g.rotate(Math.PI / 4); g.fillStyle = '#F15C31'; g.fillRect(-58, -58, 116, 116); });
  const parts = [];
  [[-7.5, 3.4, -11, 5.2, 1.9, 5.5], [6.8, 4.2, -12, -4.6, 2.3, 5.5], [-3.2, 4.8, -13, 3.1, -0.6, 6], [8.6, 1.4, -10, -5.8, 0.2, 5], [-9.4, 0.9, -9, 6.2, 0.4, 4.6], [2.4, 5.6, -14, -2.4, 3.0, 6]].forEach((s, k, all) => {
    const qm = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false }));
    const dm = new THREE.Sprite(new THREE.SpriteMaterial({ map: dTex, transparent: true, depthWrite: false, toneMapped: false }));
    g1.add(qm, dm);
    parts.push({ qm, dm, S: new THREE.Vector3(s[0], s[1], s[2]), E: new THREE.Vector3(s[3], s[4], s[5]), ph: k / all.length });
  });
  const heroQ = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false, depthTest: false }));
  heroQ.renderOrder = 5; g1.add(heroQ);
  [glowTex, pool.material.map, qTex, dTex].forEach((t) => renderer.initTexture(t));
  await nextSlice('sprites');
  renderer.compile(g1, camera, scene); await nextSlice('w1-compile'); renderer.compile(road, camera, scene); await nextSlice('road-compile');

  /* ════════ فضاء الورق: العالم 2 (جوه الزجاج) والعالم 3 (الحروف) ════════ */
  const S3 = 24 / (H1.bbox[2] - H1.bbox[0]);
  const FX = (H1.bbox[0] + H1.bbox[2]) / 2, FY = (H1.bbox[1] + H1.bbox[3]) / 2;
  const fx = (x) => (x - FX) * S3, fy = (y) => -(y - FY) * S3;
  const svg = new SVGLoader();
  function shapesFrom(d) {
    const out = []; svg.parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="' + d + '"/></svg>').paths.forEach((p) => { out.push(...p.toShapes()); });
    return out;
  }
  function glyphGeo(d, ox, oy, depth) {      // وحدات الخط، والمركز (ox, oy)، والوش على z = 0
    const sh = shapesFrom(d);
    const g = depth ? new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 8 }) : new THREE.ShapeGeometry(sh, 8);
    g.translate(-ox, -oy, depth ? -depth : 0); g.scale(S3, -S3, S3); return g;
  }
  const dotC = H1.dots.map((d) => ({ x: fx(d.x + d.w / 2), y: fy(d.y + d.h / 2), period: d.period, d }));
  const N = dotC[0], PERIOD = dotC[dotC.length - 1];
  const FALL = 26;
  const P2 = new THREE.Vector3(N.x, N.y + FALL, 0);            // مكان نقطة «؟» في العالم 2
  const QC = new THREE.Vector3(P2.x - 0.36, P2.y + 1.5, 0);     // مركز «؟»

  const bgWarm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { uT: { value: 0 }, uAspect: { value: 1 }, uPaper: { value: 0 } },
    vertexShader: quadVS,
    fragmentShader: `
      uniform float uT, uAspect, uPaper; varying vec2 vUv;
      void main(){
        vec2 p = vec2((vUv.x - .5) * uAspect, vUv.y - .5);
        float r = length(p * vec2(.86, 1.12) - vec2(.05 * sin(uT * .5), .04 * cos(uT * .4)));
        vec3 hot = vec3(1., .60, .24), mid = vec3(.925, .345, .13), deep = vec3(.40, .105, .05), dark = vec3(.16, .04, .03);
        vec3 col = mix(hot, mid, smoothstep(0., .42, r));
        col = mix(col, deep, smoothstep(.28, .92, r));
        col = mix(col, dark, smoothstep(.75, 1.5, r));
        float b = sin(p.x * 3.1 + p.y * 2.3 + uT * .6) * sin(p.x * 1.7 - p.y * 3.3 - uT * .45);
        col += vec3(.09, .045, .01) * b * (1. - smoothstep(.15, 1., r));
        float rp = length(p * vec2(.8, 1.));
        vec3 paper = vec3(.871, .914, .902) * (1.035 - .085 * smoothstep(.25, 1.05, rp));
        col = mix(col, paper, uPaper);
        ${DITHER}
        col += (n - .5) / 255. * 1.6;
        gl_FragColor = vec4(col, 1.);
      }`
  }));
  bgWarm.frustumCulled = false; bgWarm.renderOrder = -10; scene.add(bgWarm);

  // مجموعات العوالم الجاية بتتعمل فاضية من الأول، وبتتملي ورا الستارة
  const g2 = new THREE.Group(); g2.position.copy(P2); scene.add(g2);
  const dotFace = flat(C.cream), dotSide = flat(0xd9793f);
  const fallDot = new THREE.Mesh(new THREE.BufferGeometry(), [dotFace, dotSide]); scene.add(fallDot);
  const gFall = new THREE.Group(); scene.add(gFall);
  const g3 = new THREE.Group(); scene.add(g3);

  /* ── الستارة: لون واحد بنعدّي منه من عالم لعالم، وفتحة على شكل النقطة ── */
  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uCol: { value: new THREE.Vector3() }, uA: { value: 0 }, uHole: { value: 0 }, uAspect: { value: 1 }, uPh: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform vec3 uCol; uniform float uA, uHole, uAspect, uPh; varying vec2 vUv;
      void main(){
        vec2 p = vec2((vUv.x - .5) * uAspect, vUv.y - .5);
        float d = abs(p.x) + abs(p.y);
        float a = uA * smoothstep(uHole - .012, uHole + .004, d + step(uHole, 0.0001) * 9.);
        float rim = smoothstep(uHole + .02 + .22 * smoothstep(0., .2, uHole), uHole, d) * smoothstep(0., .14, uHole);      // حافة الفتحة أغمق، وبتكبر مع الفتحة نفسها: كانت بتظهر مرة واحدة في فريم
        float band = smoothstep(.3, .7, abs(fract(d * 4.2 - uPh) - .5) * 2.);          // حلقات على شكل النقطة ماشية لبرّه: نفق مش لون مسطح
        float tunnel = 1. + .045 * (band - .5) * smoothstep(.04, .3, d);
        gl_FragColor = vec4(uCol * (1.08 - .42 * smoothstep(.05, 1.05, length(p))) * (1. - .4 * rim) * tunnel, a);
      }`
  }));
  overlay.frustumCulled = false; overlay.renderOrder = 999; scene.add(overlay);


  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), Pt = new THREE.Vector3(), look = new THREE.Vector3();
  const MID = new THREE.Vector3(0, 0.15, 0);
  const cCream = new THREE.Color(C.cream), cOrange = new THREE.Color(C.orange), cSideA = new THREE.Color(0xd9793f), cSideB = new THREE.Color(C.orangeDk);
  const ov = overlay.material.uniforms;

  /* ── أول فريم: أول ما العالم الأول يجهز، من غير ما نستنى باقي العوالم ── */
  let dirty = true, last = performance.now(), time = 0, pS = M.p, shown = false, slow = 0, frames = 0, acc = 0, tier = 0;
  let drawn = 0, warmQ = null, gpuBusy = false, warm = false;           // warm: كل العوالم اترسمت مرة على الأقل
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.classList.remove('is-on'); });
  canvas.addEventListener('webglcontextrestored', () => { dirty = true; canvas.classList.add('is-on'); });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);
  resize();
  const lit = (async function firstLight() {
    renderer.compile(overlay, camera, scene);
    await compiled(); await nextSlice('w1-ready');
    buildEnv(); await nextSlice('env-draw'); await gpuIdle(); mark('env-gpu');
    last = performance.now(); requestAnimationFrame(frame);
  })();

  /* ── العالم 2 ── */
  const creamFace = flat(C.cream), creamSide = flat(0xd9793f);
  const qmGroup = new THREE.Group(); g2.add(qmGroup);
  const hookPivot = new THREE.Group(); hookPivot.position.set(0, 0.69, 0); qmGroup.add(hookPivot);
  const hookFace = flat(C.cream, { transparent: true, forceSinglePass: false }), hookSide = flat(0xd9793f, { transparent: true, forceSinglePass: false });
  await nextSlice('w2-mats');
  const hook = new THREE.Mesh(glyphGeo(QM.base, 326, 904, 170), [hookFace, hookSide]);
  hook.position.set(0, -0.69, 0); hookPivot.add(hook);
  const qGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(255,236,200,.85)'], [0.35, 'rgba(255,190,120,.35)'], [1, 'rgba(255,170,90,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, opacity: 0.7 }));
  qGlow.position.set(-0.36, 1.5, -1.5); qGlow.scale.setScalar(9); g2.add(qGlow);
  await nextSlice('hook');
  // حلقة علامات الهوية (قزحية بتفتح)
  const markShape = roundedPoly(TOP.map(([x, y, r]) => [(x - 126.5) / 253, -(y - 78.5) / 253, r / 253]));
  const markGeo = new THREE.ExtrudeGeometry(markShape, { depth: 0.09, bevelEnabled: false, curveSegments: 10 });
  markGeo.translate(0, 0, -0.045);
  const ring = new THREE.Group(); ring.position.set(-0.36, 1.5, 0); g2.add(ring);
  const RN = 14, ringMarks = [];
  for (let i = 0; i < RN; i++) { const m = new THREE.Mesh(markGeo, [creamFace, creamSide]); ring.add(m); ringMarks.push(m); }
  const far = new THREE.Group(); far.position.set(-0.36, 1.5, -9); g2.add(far);
  const farMat = flat(0xffb070, { transparent: true, opacity: 0.34, depthWrite: false });
  const FN = 22;
  for (let i = 0; i < FN; i++) {
    const m = new THREE.Mesh(markGeo, farMat), a = (i / FN) * Math.PI * 2;
    m.position.set(Math.cos(a) * 8.2, Math.sin(a) * 8.2, 0); m.rotation.z = a + Math.PI / 2; m.scale.setScalar(1.7); far.add(m);
  }
  const dGeo = new THREE.PlaneGeometry(1, 1); dGeo.rotateZ(Math.PI / 4);
  const dMats = [flat(C.cream, { transparent: true, opacity: 0.9, depthWrite: false }), flat(0xffc38f, { transparent: true, opacity: 0.5, depthWrite: false }), flat(C.cream, { transparent: true, opacity: 0.32, depthWrite: false })];
  const motes = [];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(dGeo, dMats[i % 3]);
    m.userData = { x: (rnd() - 0.5) * 20, y: (rnd() - 0.5) * 15 + 1.5, z: -11 + rnd() * 15, s: 0.07 + rnd() * 0.24, ph: rnd() * 6.28, sp: 0.2 + rnd() * 0.5 };
    if (Math.abs(m.userData.x + 0.36) < 2.8 && m.userData.z > -5) m.userData.x += m.userData.x < -0.36 ? -3.6 : 3.6;
    g2.add(m); motes.push(m);
  }
  // النقطة اللي بتقع من «؟» وتبقى نقطة النون
  await nextSlice('ring');
  fallDot.geometry = glyphGeo(QM.dots[0].d, 326, 904, 90);
  // علامات على طريق الوقوع: بتدّي إحساس السرعة
  const fallMats = [flat(C.teal, { transparent: true, opacity: 0.1, depthWrite: false }), flat(C.teal, { transparent: true, opacity: 0.05, depthWrite: false }), flat(C.orange, { transparent: true, opacity: 0.9, depthWrite: false })];
  for (let i = 0; i < 56; i++) {
    const orange = i % 7 === 0;
    const m = new THREE.Mesh(orange ? dGeo : markGeo, fallMats[orange ? 2 : i % 2]);
    const s = orange ? 0.1 + rnd() * 0.14 : 0.7 + rnd() * 2.2;
    m.position.set(N.x + (rnd() - 0.5) * 22, N.y + 3 + rnd() * (FALL - 4), -9 + rnd() * 10);
    if (Math.abs(m.position.x - N.x) < 1.6 && m.position.z > -2) m.position.x += 3.2;
    m.scale.setScalar(s); m.rotation.z = orange ? 0 : (rnd() - 0.5) * 0.5; gFall.add(m);
  }

  await nextSlice('fall');

  // العالم 3
  const backTex = patternTex('rgba(1,39,48,.55)', 1.5);
  backTex.repeat.set(140 / 2.3, 60 / (2.3 * TILE_H / TILE_W));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshBasicMaterial({ map: backTex, transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false }));
  back.position.set(0, 0, -8); g3.add(back);
  await nextSlice('back-tex'); renderer.initTexture(backTex); await nextSlice('back-upload');
  // ضل ناعم للحروف (متغبّش في كانفاس)
  (function shadow() {
    const cw = 2048, ch = 512, c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), bw = H1.bbox[2] - H1.bbox[0], bh = H1.bbox[3] - H1.bbox[1], k = (cw * 0.9) / bw;
    if ('filter' in g) g.filter = 'blur(14px)';
    g.translate(cw / 2 - (H1.bbox[0] + bw / 2) * k, ch / 2 - (H1.bbox[1] + bh / 2) * k); g.scale(k, k);
    g.fillStyle = 'rgba(1,39,48,1)'; g.fill(new Path2D(H1.base));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const w = 24 / 0.9, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ch / cw), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false }));
    m.position.set(0.42, -0.6, -1.4); g3.add(m); renderer.initTexture(t);
  })();
  await nextSlice('shadow');
  const letters = new THREE.Mesh(glyphGeo(H1.base, FX, FY, 100), [flat(C.teal), flat(C.ink2)]); g3.add(letters);
  await nextSlice('letters');
  const oFace = flat(C.orange), oSide = flat(C.orangeDk);
  const dots = dotC.map((c) => {
    const m = new THREE.Mesh(glyphGeo(c.d.d, c.d.x + c.d.w / 2, c.d.y + c.d.h / 2, 100), [oFace, oSide]);
    m.position.set(c.x, c.y, 0.02); g3.add(m);
    const rip = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 4), flat(C.orange, { transparent: true, opacity: 0, depthWrite: false }));
    rip.rotation.z = Math.PI / 4 + Math.PI / 4; rip.position.set(c.x, c.y, 0.05); g3.add(rip);
    return { m, rip, c };
  });
  // نوافذ الوقوع (نسبة من الرحلة): النون أول واحدة، والنقطة الكبيرة آخر واحدة
  const WIN = [[0.405, 0.5], [0.515, 0.55], [0.565, 0.605], [0.645, 0.685], [0.695, 0.732], [0.742, 0.782]];

  /* ── باقي العوالم: نجمّع شيدراتها، وبعدها نرسم كل حاجة مرة في ركن 8 بكسل (تحت الفريم الحقيقي)، فالزائر مايقابلش حاجة لأول مرة ── */
  await nextSlice('dots');
  for (const o of [bgWarm, g2, fallDot, gFall, g3]) { renderer.compile(o, camera, scene); await nextSlice('compile'); }
  await lit; await gpuIdle(); await compiled(); mark('all-ready');
  const pairs = new Set(), queue = [];
  [overlay, bgWarm, g2, fallDot, gFall, g3].forEach((root) => root.traverse((o) => {
    if (!o.isMesh && !o.isSprite) return;
    const k = o.geometry.id + ':' + [].concat(o.material).map((m) => m.id); if (!pairs.has(k)) { pairs.add(k); queue.push(o); }
  }));
  warmQ = queue;
  M.shot = (p, t) => { resize(); update(p, t == null ? 2 : t); renderer.render(scene, camera); };   // للفحص باللقطات

  /* ════════ المقاس ════════ */
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    W = w; H = h; aspect = W / H; portrait = aspect < 0.85;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap), key = W + 'x' + H + '@' + dpr;
    if (sizeKey !== key) { sizeKey = key; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); }      // نفس المقاس؟ مانحجزش الذاكرة تاني
    camera.aspect = aspect; camera.fov = portrait ? 44 : 31; camera.updateProjectionMatrix();
    element.scale.setScalar(portrait ? 1.0 : 0.84);
    bgDark.material.uniforms.uAspect.value = aspect; bgWarm.material.uniforms.uAspect.value = aspect; overlay.material.uniforms.uAspect.value = aspect;
    dirty = true;
  }

  /* ════════ التحديث ════════ */
  function setOverlay(rgb, a, hole) { ov.uCol.value.set(rgb[0], rgb[1], rgb[2]); ov.uA.value = a; ov.uHole.value = hole || 0; overlay.visible = a > 0.001; }

  function roadUpdate(flow, bright) {
    groundMat.uniforms.uOff.value = flow % 1;
    groundMat.uniforms.uCam.value.copy(camera.position);
    groundMat.uniforms.uA.value = bright;
    for (let i = 0; i < lits.length; i++) {
      const m = lits[i], r = (((m.userData.row - flow) % ROWS) + ROWS) % ROWS, z = 10 - r * rowLen;
      m.position.set(m.userData.col * colLen, GROUND_Y + 0.004, z);
      const d = Math.hypot(m.position.x - camera.position.x, z - camera.position.z);
      m.material.opacity = 0.85 * THREE.MathUtils.smoothstep(d, 6.5, 12) * (1 - THREE.MathUtils.smoothstep(d, 12, 30));
    }
  }

  function world1(p, t) {
    const a = (t * Math.PI * 2) / 8, u = (t / 8) % 1;
    bgDark.material.uniforms.uT.value = u; bgDark.material.uniforms.uLift.value = 0;
    const calm = 1 - smooth(seg(p, 0.05, 0.13));
    element.rotation.set(0.16 * Math.sin(a + 0.6) * calm, 0.62 * Math.sin(a) * calm, 0.05 * Math.sin(2 * a) * calm);
    element.position.y = 0.15 + 0.09 * Math.sin(2 * a) * calm;
    const breathe = (0.5 + 0.5 * Math.sin(a - 1.2)) * calm;
    top.position.x = -0.415 + 0.07 * breathe; top.position.y = 1.565 + 0.05 * breathe;
    bot.position.x = -2.115 - 0.07 * breathe; bot.position.y = -0.005 - 0.05 * breathe;
    glass.emissiveIntensity = 0.08 + 0.08 * (0.5 + 0.5 * Math.sin(2 * a));
    // الزجاج بياكل الأخضر والأزرق، فالقلب بينوّر دهبي والكاميرا بتقرب بدل ما الشاشة تبقى أحمر سادة
    const hot = smooth(seg(p, 0.075, 0.145)); coreMat.color.setRGB(1.08 + 0.5 * hot, 1.08 + 2.9 * hot, 1.08 - 0.5 * hot);
    glow.material.opacity = 0.22 + 0.1 * (0.5 + 0.5 * Math.sin(2 * a));
    element.updateMatrixWorld(true);
    Pt.set(1.265, -0.785, 0.15); top.localToWorld(Pt);                 // قلب القطعة اللي فوق
    // «؟» اللي الكاميرا بتمشي وراها
    const f = seg(p, 0.012, 0.15), fe = smooth(f);
    v1.set(portrait ? 2.9 : 6.4, portrait ? 5.4 : 3.7, -4.5); v2.set(portrait ? 2.6 : 3.4, 3.1, 3.2);
    const ia = (1 - fe) * (1 - fe), ib = 2 * (1 - fe) * fe, ic = fe * fe;
    heroQ.position.set(ia * v1.x + ib * v2.x + ic * Pt.x, ia * v1.y + ib * v2.y + ic * Pt.y, ia * v1.z + ib * v2.z + ic * Pt.z);
    heroQ.scale.setScalar(lerp(1.7, 0.42, fe));
    heroQ.material.opacity = Math.min(1, f * 9) * (1 - smooth(seg(f, 0.84, 1)));
    heroQ.material.rotation = 0.5 * Math.sin(a * 1.3) * (1 - fe) - fe * 0.2;
    // الكاميرا
    const kc = easeIO(seg(p, 0.07, 0.196));
    v3.set(0.38 * Math.sin(a) * (1 - kc), 0.5 + 0.07 * Math.sin(2 * a), portrait ? 9.6 : 8.4);
    camera.position.set(lerp(v3.x, Pt.x, kc), lerp(v3.y, Pt.y, kc), lerp(v3.z, Pt.z + 0.34, kc));
    const s1 = smooth(seg(p, 0.045, 0.1)), s2 = smooth(seg(p, 0.1, 0.165));
    look.set(lerp(0, heroQ.position.x, s1 * 0.8), lerp(0.12, heroQ.position.y, s1 * 0.8), lerp(0, heroQ.position.z, s1 * 0.8));
    look.lerp(Pt, s2); camera.lookAt(look);
    roadUpdate(t * 0.25, 0.5);
    // باقي الاستفهامات والنقط
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i], v = (u + q.ph) % 1, fade = Math.min(1, v / 0.1) * Math.min(1, (1 - v) / 0.1), near = Math.abs(v - 0.5) * 2;
      if (v < 0.5) q.qm.position.lerpVectors(q.S, MID, smooth(v * 2)); else q.dm.position.lerpVectors(MID, q.E, smooth((v - 0.5) * 2));
      q.qm.visible = v < 0.5; q.dm.visible = v >= 0.5;
      q.qm.material.opacity = fade * 0.85 * Math.min(1, near * 3) * (1 - kc);
      q.dm.material.opacity = fade * Math.min(1, near * 4) * (1 - kc);
      q.qm.scale.setScalar(0.5 + 0.75 * near); q.dm.scale.setScalar(0.16 + 0.3 * near);
      q.qm.material.rotation = 0.5 * Math.sin(a + q.ph * 9); q.dm.material.rotation = a * 0.5 + q.ph * 6;
    }
    setOverlay(SRGB.amber, smooth(seg(p, 0.146, 0.184)));
  }

  function paperSpace(p, t) {
    const U2 = bgWarm.material.uniforms; U2.uT.value = t; U2.uPaper.value = smooth(seg(p, 0.42, 0.478));
    const d2 = portrait ? 12.6 : 10.6, d3 = portrait ? 18.5 : 16.4;
    const x3s = portrait ? N.x - 1.9 : 7.6, x3e = portrait ? PERIOD.x + 1.4 : -7.6, cam3y = portrait ? 0.6 : 0.35;
    /* العالم 2 */
    if (g2.visible) {
      const open = easeOut(seg(p, 0.205, 0.33)), qIn = easeOut(seg(p, 0.2, 0.3));
      const R = lerp(0.95, portrait ? 2.15 : 3.05, open), ms = lerp(1.55, portrait ? 0.5 : 0.72, open);
      ring.rotation.z = t * 0.14 + open * 1.2; ring.rotation.x = -0.32 + 0.06 * Math.sin(t * 0.4); ring.rotation.y = 0.22 * Math.sin(t * 0.33);
      for (let i = 0; i < RN; i++) {
        const m = ringMarks[i], a = (i / RN) * Math.PI * 2;
        m.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); m.rotation.z = a + Math.PI / 2 + (1 - open) * 1.1; m.rotation.x = (1 - open) * 0.9; m.scale.setScalar(ms);
      }
      far.rotation.z = -t * 0.06 - open * 0.5;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i], d = m.userData;
        m.position.set(d.x + 0.3 * Math.sin(t * d.sp + d.ph), d.y + ((t * d.sp * 0.25 + d.ph) % 3) - 1.5, d.z);
        m.rotation.y = t * d.sp * 1.6 + d.ph; m.scale.setScalar(d.s * (0.4 + 0.6 * open));
      }
      qmGroup.scale.setScalar(lerp(0.5, 1, qIn)); qmGroup.rotation.y = (1 - qIn) * -1.15 + 0.12 * Math.sin(t * 0.7) - 0.3;
      const sw = seg(p, 0.31, 0.378), fall = easeIn(seg(p, 0.368, 0.428));
      hookPivot.rotation.z = 0.34 * Math.sin(sw * Math.PI * 3) * sw * (1 - fall) - fall * 2.0;
      hookPivot.position.set(fall * 1.5, 0.69 - fall * 8, -fall * 10);
      hookFace.opacity = hookSide.opacity = 1 - seg(p, 0.39, 0.428);
      hook.visible = hookFace.opacity > 0.01;
      qGlow.material.opacity = 0.7 * qIn * (1 - U2.uPaper.value);
    }
    /* النقطة بتقع، والكاميرا وراها */
    const u = seg(p, WIN[0][0], WIN[0][1]), eu = Math.pow(u, 2.1), dotY = P2.y - FALL * eu;
    if (fallDot.visible) {
      const k = smooth(seg(p, 0.412, 0.462));
      dotFace.color.copy(cCream).lerp(cOrange, k); dotSide.color.copy(cSideA).lerp(cSideB, k);
      const hold = p < WIN[0][0] ? 1 + 0.05 * Math.sin(t * 3) * seg(p, 0.36, 0.4) : 1;
      fallDot.position.set(N.x, dotY, 0);
      fallDot.scale.setScalar(lerp(1, 0.905, u) * hold * (p < 0.3 ? qmGroup.scale.x : 1));
      fallDot.rotation.y = qmGroup.rotation.y * (1 - smooth(seg(p, 0.385, 0.41))) + Math.sin(u * Math.PI) * 2.4; fallDot.rotation.z = u * (1 - u) * 1.6;
    }
    /* العالم 3: النقط بتنزل والكاميرا بتعدّي */
    if (g3.visible) {
      for (let i = 0; i < dots.length; i++) {
        const D = dots[i], w = WIN[i];
        if (i === 0) {
          const x = seg(p, 0.5, 0.535);
          D.m.visible = p >= 0.5; D.m.scale.set(1 + 0.28 * Math.sin(x * Math.PI) * (1 - x), 1 - 0.34 * Math.sin(x * Math.PI) * (1 - x), 1);
          const r = seg(p, 0.5, 0.565); D.rip.scale.setScalar(1 + r * 3.4); D.rip.material.opacity = r > 0 && r < 1 ? 0.8 * (1 - r) : 0;
        } else {
          const x = seg(p, w[0], w[1]), b = bounce(x);
          D.m.visible = x > 0; D.m.position.y = D.c.y + (D.c.y < -1 ? -1 : 1) * 9 * (1 - b) * (D.c.period ? 1.2 : 1);
          D.m.rotation.z = (1 - x) * -1.4; D.m.scale.setScalar(D.c.period && x >= 1 ? 1 + 0.16 * Math.sin(seg(p, w[1], w[1] + 0.02) * Math.PI) : 1);
          const r = seg(p, w[0] + (w[1] - w[0]) * 0.37, w[1] + 0.045); D.rip.scale.setScalar(1 + r * (D.c.period ? 4.4 : 3)); D.rip.material.opacity = r > 0 && r < 1 ? 0.75 * (1 - r) : 0;
        }
      }
    }
    // الكاميرا: دخول، انتظار، وقوع، مرور على الحروف، غطسة في النقطة
    const e = smooth(u);
    const zIn = lerp(d2 + 6, d2, easeOut(seg(p, 0.195, 0.31))) - 0.7 * seg(p, 0.31, WIN[0][0]);
    const pan = easeIO(seg(p, 0.515, 0.752));
    let cx = lerp(lerp(QC.x, x3s, smooth(seg(p, 0.43, 0.515))), x3e, pan);
    let cy = dotY + lerp(QC.y - P2.y - (portrait ? 0 : 0.5), cam3y - N.y, e);   // في العرضي «؟» أعلى شوية عشان السطر اللي تحتها
    let cz = lerp(zIn, d3, e);
    const dive = easeIn(seg(p, 0.79, 0.838)), ds = smooth(seg(p, 0.775, 0.82));
    look.set(cx + 0.25 * Math.sin(t * 0.3) * (1 - e), cy - 1.7 * Math.sin(u * Math.PI) + 0.1 * Math.sin(t * 0.37) * (1 - e), 0);
    look.x = lerp(look.x, PERIOD.x, ds); look.y = lerp(look.y, PERIOD.y, ds);
    cx = lerp(cx, PERIOD.x, dive); cy = lerp(cy, PERIOD.y, dive); cz = lerp(cz, 0.52, dive);
    camera.position.set(cx, cy, cz); camera.lookAt(look);
    if (p < 0.4) setOverlay(SRGB.amber, 1 - smooth(seg(p, 0.2, 0.232)));
    else setOverlay(SRGB.orange, smooth(seg(p, 0.822, 0.838)));
  }

  function world4(p, t) {
    const u = (t / 8) % 1, k = seg(p, 0.84, 1);
    bgDark.material.uniforms.uT.value = u; bgDark.material.uniforms.uLift.value = 0.16 * smooth(k);
    camera.position.set(0.25 * Math.sin(t * 0.4), lerp(1.5, 0.55, smooth(k)), 8.4);
    look.set(0, lerp(-0.4, 0.5, smooth(k)), -12); camera.lookAt(look);
    roadUpdate(t * 0.3 + k * 9, lerp(0.95, 0.7, k));
    const hole = Math.pow(seg(p, 0.842, 0.915), 1.15) * (aspect / 2 + 0.56);
    setOverlay(SRGB.orange, p < 0.915 ? 1 : 0, Math.max(hole, 0.0002));
  }

  function update(p, t) {
    const w = p < 0.2 ? 1 : p < 0.84 ? 2 : 4;
    ov.uPh.value = p * 18 + t * 0.12;
    // من 0.186 لـ 0.2 الستارة مغطية الشاشة كلها: مانرسمش الزجاج وراها، دي أتقل لحظة في الرحلة
    const under = w === 1 && p >= 0.186;
    g1.visible = w === 1 && !under; road.visible = w !== 2 && !under; bgDark.visible = w !== 2 && !under; bgWarm.visible = w === 2;
    g2.visible = w === 2 && p < 0.5; fallDot.visible = w === 2 && p < 0.5; gFall.visible = w === 2 && p > 0.39 && p < 0.57; g3.visible = w === 2 && p > 0.425;
    const fov = (portrait ? 44 : 31) + (w === 4 ? 13 : 0);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (w === 1) world1(p, t); else if (w === 2) paperSpace(p, t); else world4(p, t);
  }

  /* ════════ الحلقة ════════ */
  function warmStep() {
    renderer.setScissorTest(true); renderer.setScissor(0, 0, 8, 8);
    for (let i = 0; i < 3 && warmQ.length; i++) {
      const o = warmQ.shift(), v = o.visible, c = o.frustumCulled;
      o.visible = true; o.frustumCulled = false; renderer.render(o, camera); o.visible = v; o.frustumCulled = c;
    }
    renderer.setScissorTest(false);
    gpuBusy = true; gpuIdle().then(() => { gpuBusy = false; });
    if (!warmQ.length) { warm = true; mark('warm'); if (PERF) console.log('hero3d perf | ' + marks.join(' | ')); }
  }
  function degrade() {
    tier++;
    if (tier === 1) {         // الخامة الأخف بتتجهز في الخلفية الأول وبعدين نبدّل، عشان التخفيف نفسه مايعملش تهنيجة
      const lite = glass.clone(); lite.transmission = 0; lite.transparent = true; lite.opacity = 0.86; lite.color.set(0xd9532a);
      renderer.compileAsync(new THREE.Mesh(top.geometry, lite), camera, scene).then(() => { top.material = bot.material = glass = lite; dirty = true; });
    }
    else if (tier === 2) { dprCap = 1; resize(); }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    if (warmQ && !warm && !gpuBusy && !gpuBehind(now)) { warmStep(); dirty = true; }
    if (!M.active) { if (warm) M.ready = true; return; }
    if (!M.paused) time += dt;
    // قبل ما باقي العوالم تجهز: اللي فاتح الصفحة في نص الرحلة يستنى، واللي نزل بسرعة يقف عند الستارة البرتقالي
    if (!warm && (M.still != null || (!shown && M.p > 0.186))) return;
    const p = warm ? clamp01(M.p) : Math.min(clamp01(M.p), 0.186);
    pS += (p - pS) * (1 - Math.exp(-dt * 16)); if (Math.abs(p - pS) < 0.00005) pS = p;
    if (M.paused && !dirty && pS === p && shown) return;
    if (shown && !dirty && p >= 0.987 && pS >= 0.985 && M.still == null) return;   // home.js بيخفي الإطار كله عند 0.985، فمفيش داعي نرسم
    if (gpuBehind(now)) return;
    update(M.still != null ? M.still : pS, M.time != null ? M.time : time);
    renderer.render(scene, camera); dirty = false;
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (fence) fences.push(fence);
    const cost = now - drawn; drawn = now;
    if (!shown) { shown = true; canvas.classList.add('is-on'); M.ready = true; }
    // لو الجهاز تعبان: نشيل انكسار الزجاج الأول، وبعدين نقلل الدقة
    if (tier < 2 && warm && cost < 200) { acc += cost; if (++frames >= 45) { if (acc / frames > 30) { if (++slow >= 2) { degrade(); slow = 0; } } else slow = 0; frames = 0; acc = 0; } }
  }
}

if (!canvas || M.webgl === false || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (canvas) canvas.style.display = 'none'; }
else start().catch(die);
