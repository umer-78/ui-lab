import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, LatheGeometry, Mesh, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Spring } from './spring';

export interface Coil {
  setSpring(spring: Spring): void;
  kick(): void;
  dispose(): void;
}

const TURNS = 9, STEPS = 340, SIDES = 10, RADIUS = 1, WIRE = 0.135, REST = 3.5;

/**
 * A steel spring with a weight on it. Pull the weight and let go: it moves with the lab's
 * stiffness, damping and mass, stepped here by force. `onMove` hears how far it is from rest,
 * -1 to 1, on every frame it moves.
 */
export function createCoil(host: HTMLElement, onMove: (pull: number) => void): Coil {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  host.append(renderer.domElement);
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.1, 100), pmrem = new PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.75;
  scene.add(new HemisphereLight('#ffffff', '#7fd1ac', 0.6));
  const sun = new DirectionalLight('#ffffff', 2.4);
  sun.position.set(5, 7, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6 });
  scene.add(sun);

  const steel = new MeshStandardMaterial({ color: '#dfe7e4', metalness: 1, roughness: 0.24 }), red = new MeshStandardMaterial({ color: '#f0392b', roughness: 0.38, metalness: 0.05 }), dark = new MeshStandardMaterial({ color: '#10231d', roughness: 0.55 });
  const rig = new Group();
  scene.add(rig);

  // the wire: rings of points round a helix, moved every frame instead of rebuilt
  const wire = new BufferGeometry(), points = new Float32Array((STEPS + 1) * SIDES * 3), normals = new Float32Array(points.length), index: number[] = [];
  for (let i = 0; i < STEPS; i++) for (let j = 0; j < SIDES; j++) {
    const a = i * SIDES + j, b = i * SIDES + ((j + 1) % SIDES), c = a + SIDES, d = b + SIDES;
    index.push(a, b, c, b, d, c);
  }
  wire.setAttribute('position', new BufferAttribute(points, 3));
  wire.setAttribute('normal', new BufferAttribute(normals, 3));
  wire.setIndex(index);
  const coil = new Mesh(wire, steel);
  coil.castShadow = coil.receiveShadow = true;
  coil.frustumCulled = false;
  const T = new Vector3(), N = new Vector3(), B = new Vector3();
  const shape = (length: number) => {
    // the wire keeps its length, so the coil gets a little thinner as it is pulled out
    const r = RADIUS * Math.min(1.12, Math.max(0.82, 1.08 - (length / REST - 1) * 0.16 - 0.08));
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS, turn = u * TURNS * Math.PI * 2;
      const flat = Math.min(1, u * TURNS * 0.9) * Math.min(1, (1 - u) * TURNS * 0.9);   // closed ends
      const ease = u < 0.5 ? u + (1 - flat) * 0.02 : u - (1 - flat) * 0.02, y = -ease * length, cos = Math.cos(turn), sin = Math.sin(turn);
      T.set(-sin * r * TURNS * Math.PI * 2, -length, cos * r * TURNS * Math.PI * 2).normalize();
      N.set(cos, 0, sin);
      B.crossVectors(T, N);
      for (let j = 0; j < SIDES; j++) {
        const a = (j / SIDES) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = (i * SIDES + j) * 3;
        for (let m = 0; m < 3; m++) {
          const n = N.getComponent(m) * ca + B.getComponent(m) * sa;
          normals[k + m] = n;
          points[k + m] = [cos * r, y, sin * r][m] + n * WIRE;
        }
      }
    }
    wire.attributes.position.needsUpdate = wire.attributes.normal.needsUpdate = true;
  };

  const hook = new Group(), beam = new Mesh(new CylinderGeometry(1.42, 1.42, 0.32, 48), dark), weight = new Group();
  beam.position.y = 0.3;
  hook.add(beam);
  const profile = [[0, 0], [1.22, 0], [1.32, -0.12], [1.32, -1.02], [1.2, -1.16], [0, -1.16]].map(([x, y]) => new Vector2(x, y));
  const mass = new Mesh(new LatheGeometry(profile, 56), red), eye = new Mesh(new TorusGeometry(0.3, 0.09, 12, 32), steel);
  mass.castShadow = true;
  mass.position.y = -0.12;
  eye.position.y = -1.52;
  weight.add(mass, eye);
  rig.add(hook, coil, weight);
  const wall = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.16 }));
  wall.position.z = -2.4;
  wall.receiveShadow = true;
  scene.add(wall);

  let spring: Spring = { stiffness: 300, damping: 14, mass: 1 }, x = 0, v = 0, held = false, awake = true, raf = 0, before = performance.now(), told = 9, size = 1;
  const draw = () => {
    const length = REST * (1 + x * 0.46);
    shape(length);
    weight.position.y = -length;
    weight.scale.setScalar(size);
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - before) / 1000), steps = Math.max(1, Math.round(dt * 960));
    before = now;
    const want = 0.86 + Math.cbrt(spring.mass) * 0.14;
    size += (want - size) * Math.min(1, dt * 10);
    if (!held) for (let i = 0; i < steps; i++) { v += ((-spring.stiffness * x - spring.damping * v) / spring.mass) * (dt / steps); x += v * (dt / steps); }
    if (!held && Math.abs(x) < 0.0006 && Math.abs(v) < 0.004 && Math.abs(size - want) < 0.002) { x = v = 0; awake = false; }
    if (x !== told) { told = x; onMove(x); }
    draw();
    if (awake || held) wake();
  };
  const wake = () => { awake = true; if (!raf && onScreen) raf = requestAnimationFrame(tick); };

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(2.2, -1.6, Math.max(17.4, 9.6 / camera.aspect));
    camera.lookAt(0, -2.7, 0);
    camera.updateProjectionMatrix();
    draw();
  };
  let onScreen = true;
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; before = performance.now(); if (onScreen && awake) wake(); });
  seen.observe(host);
  const sized = new ResizeObserver(resize);
  sized.observe(host);

  // ---- a hand on the weight
  const el = renderer.domElement, ray = new Raycaster(), at = new Vector2();
  let from = 0, base = 0;
  const over = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    ray.setFromCamera(at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return ray.intersectObjects([mass, coil], false).length > 0;
  };
  const down = (e: PointerEvent) => {
    if (!over(e)) return;
    held = true;
    from = e.clientY;
    base = x;
    v = 0;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
    before = performance.now();
    wake();
  };
  const move = (e: PointerEvent) => {
    if (!held) { el.style.cursor = over(e) ? 'grab' : ''; return; }
    x = Math.max(-0.72, Math.min(1, base + ((e.clientY - from) / host.clientHeight) * 3.1));
  };
  const up = () => { if (!held) return; held = false; el.style.cursor = ''; before = performance.now(); wake(); };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('touchstart', (e) => { if (held) e.preventDefault(); }, { passive: false });

  resize();
  wake();
  return {
    setSpring(next) { spring = next; before = performance.now(); wake(); },
    kick() { if (held) return; x = 0.85; v = 0; before = performance.now(); wake(); },
    dispose() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      scene.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(); });
      for (const m of [steel, red, dark, wall.material]) m.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
