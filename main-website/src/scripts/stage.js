/**
 * The 3D stage: the Lucid Clay mark, built from src/mark/blocks.js.
 * Loaded after first paint. Renders only while something is moving and on screen.
 */
import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, PlaneGeometry, ExtrudeGeometry, Shape,
  MeshStandardMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, Color, Matrix4, Vector2,
  Vector3, Raycaster, PCFShadowMap, SRGBColorSpace, NoToneMapping,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { BLOCKS, toXYZ } from '../mark/blocks.js';

const ELEVATION = Math.atan(1 / Math.SQRT2); // true isometric, as in the logo
const BASE = Math.PI / 4;
const BLUE = new Color('#1f6bff');
const LIFTED = new Color('#6aa6ff');
const WHITE = new Color('#f3f7ff');

// How far the whole mark turns to present each block, in radians.
const TURN = [0, 0.5, 0.25, -0.95, 0.12, 0.5, -0.6, Math.PI];

// The same face can be reached by multiple equivalent angles. Choose the
// nearest one to the current pose, including when crossing the ±π boundary.
export function nearestTurn(from, to) {
  const delta = to - from;
  return from + Math.atan2(Math.sin(delta), Math.cos(delta));
}

function blockGeometry({ axis, profile }) {
  const bevel = 0.022;
  const geo = new ExtrudeGeometry(new Shape(profile.map(([u, v]) => new Vector2(u, v))), {
    depth: 1 - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3,
  });
  geo.translate(0, 0, bevel);
  const [u, v, w] = [toXYZ(axis, 1, 0, 0), toXYZ(axis, 0, 1, 0), toXYZ(axis, 0, 0, 1)];
  const m = new Matrix4().makeBasis(new Vector3(...u), new Vector3(...v), new Vector3(...w));
  geo.applyMatrix4(m);
  if (m.determinant() < 0) {
    // A mirrored basis turns faces inside out: swap two corners of every triangle.
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      const [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
      p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
      p.setXYZ(i + 2, x, y, z);
    }
  }
  geo.deleteAttribute('uv');
  geo.translate(-0.5, -0.5, -0.5);
  return toCreasedNormals(geo, 0.6);
}

export function createStage(canvas, { reduced, onPick, onHover }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  scene.add(new HemisphereLight('#dbe7ff', '#0b2f9e', 1.55));
  const sun = new DirectionalLight('#ffffff', 2.5);
  sun.position.set(-1.2, 7, 5.2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 900 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  scene.add(sun);

  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: '#04176b', opacity: 0.34 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.9;
  floor.receiveShadow = true;
  scene.add(floor);

  const mark = new Group();
  scene.add(mark);
  const blocks = BLOCKS.map((def, i) => {
    const mesh = new Mesh(blockGeometry(def), new MeshStandardMaterial({ color: BLUE, roughness: 0.62, metalness: 0 }));
    mesh.castShadow = mesh.receiveShadow = true;
    const home = new Vector3(...def.pos).subScalar(0.5);
    const out = home.clone().normalize();
    mesh.userData.index = i;
    mark.add(mesh);
    return { mesh, home, out, push: 0, tint: 0, white: 0, delay: 0.09 * (7 - i), spin: new Vector3(i % 2 ? 1.6 : -1.3, i % 3 ? 1.2 : -1.7, 0.6) };
  });

  const want = { cx: 0.5, cy: 0.5, size: 400, explode: 0, active: -1 };
  const now = { cx: 0.5, cy: 0.5, size: 400, explode: 0, turn: 0, tilt: 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { on: false, x: 0, turn: 0, moved: 0, id: null };
  let hover = -1;
  let width = 1;
  let height = 1;
  let intro = reduced ? 1 : 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let placed = false;

  const ease = (rate, dt) => (reduced ? 1 : 1 - Math.exp(-rate * dt));
  const out3 = (t) => 1 - (1 - t) ** 3;
  let moving = false;
  const step = (from, to, k) => {
    const d = to - from;
    if (Math.abs(d) < 0.0004) return to;
    moving = true;
    return from + d * k;
  };

  function layout() {
    const k = now.size / (2 * 1.633); // px per world unit; an isometric 2-cube is 3.266 units tall
    camera.left = (-now.cx * width) / k;
    camera.right = ((1 - now.cx) * width) / k;
    camera.top = (now.cy * height) / k;
    camera.bottom = (-(1 - now.cy) * height) / k;
    camera.updateProjectionMatrix();
    const el = ELEVATION + now.tilt;
    camera.position.set(Math.sin(BASE) * Math.cos(el), Math.sin(el), Math.cos(BASE) * Math.cos(el)).multiplyScalar(20);
    camera.lookAt(0, 0, 0);
  }

  function render(time) {
    frame = 0;
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
    last = time;
    moving = false;

    if (intro < 1) { intro = Math.min(1, intro + dt / 2.1); moving = true; }
    const slow = ease(5, dt);
    const k = placed ? ease(7, dt) : 1;
    now.cx = step(now.cx, want.cx, k);
    now.cy = step(now.cy, want.cy, k);
    now.size = Math.abs(want.size - now.size) < 0.5 ? want.size : step(now.size, want.size, k);
    now.explode = step(now.explode, want.explode, ease(6, dt));
    placed = true;

    pointer.x = step(pointer.x, pointer.tx, slow);
    pointer.y = step(pointer.y, pointer.ty, slow);
    if (!drag.on) drag.turn = step(drag.turn, 0, ease(2.4, dt));
    const face = want.active >= 0 ? TURN[want.active] : 0;
    now.turn = step(now.turn, nearestTurn(now.turn, face), ease(4.5, dt));
    now.tilt = pointer.y * 0.1;
    mark.rotation.y = now.turn + drag.turn + pointer.x * 0.22;

    blocks.forEach((b, i) => {
      const on = i === want.active;
      const hot = i === hover && want.active < 0;
      b.push = step(b.push, on ? 0.62 : hot ? 0.24 : 0, ease(7, dt));
      b.tint = step(b.tint, hot ? 1 : 0, ease(10, dt));
      b.white = step(b.white, on ? 1 : 0, ease(8, dt));
      const t = out3(Math.min(1, Math.max(0, (intro * 2.1 - b.delay) / 1.3)));
      const away = (1 - t) * 3.4;
      b.mesh.position.copy(b.home).addScaledVector(b.out, now.explode * 0.52 + b.push + away);
      b.mesh.rotation.set(b.spin.x * (1 - t), b.spin.y * (1 - t), b.spin.z * (1 - t));
      b.mesh.scale.setScalar(0.35 + 0.65 * t);
      b.mesh.material.color.copy(BLUE).lerp(LIFTED, b.tint).lerp(WHITE, b.white);
    });

    layout();
    renderer.render(scene, camera);
    if (moving || drag.on) wake(); else last = 0;
  }

  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(render);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    placed = false;
    wake();
  }

  const ray = new Raycaster();
  const point = new Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    point.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects(mark.children, false)[0];
    return hit ? hit.object.userData.index : -1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    Object.assign(drag, { on: true, x: e.clientX, moved: 0, id: e.pointerId, from: drag.turn });
    canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag.on) {
      const d = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(d));
      drag.turn = drag.from + d * 0.009;
      wake();
    } else if (e.pointerType === 'mouse') {
      const i = pick(e);
      if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : ''; onHover?.(i); wake(); }
    }
  });
  const release = (e, cancelled) => {
    if (!drag.on) return;
    drag.on = false;
    // Unwind by the shortest way round.
    drag.turn = Math.atan2(Math.sin(drag.turn), Math.cos(drag.turn));
    if (!cancelled && drag.moved < 6) { const i = pick(e); if (i >= 0) onPick(i); }
    wake();
  };
  canvas.addEventListener('pointerup', (e) => release(e, false));
  canvas.addEventListener('pointercancel', (e) => release(e, true));
  canvas.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; onHover?.(-1); wake(); } });
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      if (!visible) return;
      pointer.tx = (e.clientX / innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / innerHeight - 0.5) * 2;
      wake();
    }, { passive: true });
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; wake(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', wake);
  resize();

  return {
    set(next) {
      if (Object.keys(next).every((key) => want[key] === next[key])) return;
      Object.assign(want, next);
      wake();
    },
  };
}

window.LucidStage = createStage;
