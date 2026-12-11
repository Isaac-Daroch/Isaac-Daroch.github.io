// Unitree Go2 en three.js, armado según go2.xml (MuJoCo Menagerie, BSD-3-Clause, © Unitree Robotics)
import * as THREE from 'three';
import { OBJLoader } from '../vendor/OBJLoader.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

const BASE = '../modelos3d/go2/assets/';
const MESHES = ['base_0', 'base_1', 'base_2', 'base_3', 'base_4', 'hip_0', 'hip_1', 'thigh_0', 'thigh_1', 'thigh_mirror_0', 'thigh_mirror_1',
  'calf_0', 'calf_1', 'calf_mirror_0', 'calf_mirror_1', 'foot'];
// cuaterniones de MuJoCo (w x y z) → three (x y z w)
const q = (w, x, y, z) => new THREE.Quaternion(x, y, z, w).normalize();
const LEGS = [
  { n: 'FL', pos: [0.1934, 0.0465, 0], hq: null, ty: 0.0955, mir: false, front: true },
  { n: 'FR', pos: [0.1934, -0.0465, 0], hq: q(4.63268e-05, 1, 0, 0), ty: -0.0955, mir: true, front: true },
  { n: 'RL', pos: [-0.1934, 0.0465, 0], hq: q(4.63268e-05, 0, 1, 0), ty: 0.0955, mir: false, front: false },
  { n: 'RR', pos: [-0.1934, -0.0465, 0], hq: q(2.14617e-09, 4.63268e-05, 4.63268e-05, -1), ty: -0.0955, mir: true, front: false }
];

export async function montar(cont, { w, h }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.classList.add('drag');
  Object.assign(cv.style, { width: w + 'px', height: h + 'px', position: 'absolute', left: 0, top: 0, cursor: 'grab' });
  cv.setAttribute('aria-hidden', 'true');
  cont.appendChild(cv);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.01, 30);
  camera.position.set(1.3, 0.72, 1.5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2, 3, 1.5); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.8); fill.position.set(-2, 1, -1.5); scene.add(fill);

  const mat = {
    metal: new THREE.MeshStandardMaterial({ color: 0xe8f2f2, metalness: 0.35, roughness: 0.4 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1c2026, metalness: 0.2, roughness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf5f5f5, metalness: 0.1, roughness: 0.5 }),
    gray: new THREE.MeshStandardMaterial({ color: 0xabb0c5, metalness: 0.3, roughness: 0.45 })
  };
  const loader = new OBJLoader();
  const src = {};
  await Promise.all(MESHES.map(n => new Promise((ok, ko) => loader.load(BASE + n + '.obj', o => { src[n] = o; ok(); }, undefined, ko))));
  const mesh = (n, m) => {
    const o = src[n].clone(true);
    o.traverse(c => { if (c.isMesh) { if (!c.geometry.attributes.normal) c.geometry.computeVertexNormals(); c.material = mat[m]; } });
    return o;
  };

  // MuJoCo usa z hacia arriba; three, y hacia arriba
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
  const base = new THREE.Group(); base.position.set(0, 0, 0.3); root.add(base);
  [['base_0', 'black'], ['base_1', 'black'], ['base_2', 'black'], ['base_3', 'white'], ['base_4', 'gray']].forEach(([n, m]) => base.add(mesh(n, m)));

  const legs = LEGS.map(L => {
    const hip = new THREE.Group(); hip.position.set(...L.pos); base.add(hip);
    const hm = new THREE.Group(); if (L.hq) hm.quaternion.copy(L.hq); hip.add(hm);
    const lm = mat.metal.clone(), lg = mat.gray.clone();
    const meshL = (n, m) => { const o = mesh(n, m); o.traverse(c => { if (c.isMesh) c.material = m === 'metal' ? lm : m === 'gray' ? lg : c.material; }); return o; };
    hm.add(meshL('hip_0', 'metal')); hm.add(meshL('hip_1', 'gray'));
    const thigh = new THREE.Group(); thigh.position.set(0, L.ty, 0); hip.add(thigh);
    thigh.add(meshL(L.mir ? 'thigh_mirror_0' : 'thigh_0', 'metal')); thigh.add(meshL(L.mir ? 'thigh_mirror_1' : 'thigh_1', 'gray'));
    const calf = new THREE.Group(); calf.position.set(0, 0, -0.213); thigh.add(calf);
    calf.add(meshL(L.mir ? 'calf_mirror_0' : 'calf_0', 'gray')); calf.add(mesh(L.mir ? 'calf_mirror_1' : 'calf_1', 'black'));
    const foot = mesh('foot', 'black'); foot.position.set(0, 0, -0.213); calf.add(foot);
    // halo del agente (aparece al separar)
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 8, 48), new THREE.MeshBasicMaterial({ color: 0x0e6e6e, transparent: true, opacity: 0 }));
    halo.rotation.y = Math.PI / 2; hip.add(halo);
    const dir = new THREE.Vector3(Math.sign(L.pos[0]) * 1, Math.sign(L.pos[1]) * 1.4, 0.15).normalize();
    return { L, hip, thigh, calf, halo, lm, lg, home: new THREE.Vector3(...L.pos), dir };
  });

  // suelo: anillos finos
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.553, 96), new THREE.MeshBasicMaterial({ color: 0x5e6b75, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.0; scene.add(ring);
  const ring2 = ring.clone(); ring2.scale.setScalar(0.62); scene.add(ring2);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48), new THREE.MeshBasicMaterial({ color: 0x1c2026, transparent: true, opacity: 0.12 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.001; sombra.scale.set(1.3, 0.75, 1); scene.add(sombra);
  const cMetal = new THREE.Color(0xe8f2f2), cGray = new THREE.Color(0xabb0c5);
  let tint = 0, tintT = 0, cols = null;

  const controls = new OrbitControls(camera, cv);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.7;
  controls.target.set(0, 0.18, 0);
  controls.addEventListener('start', () => { controls.autoRotate = false; cv.style.cursor = 'grabbing'; });
  controls.addEventListener('end', () => { cv.style.cursor = 'grab'; });
  cv.addEventListener('pointerdown', e => e.stopPropagation());
  cv.addEventListener('wheel', e => e.stopPropagation());

  let ex = 0, exT = 0, lastT = 0;
  function pose(t, still) {
    const v = still ? 0 : 1;
    legs.forEach((g, i) => {
      const ph = (i === 0 || i === 3) ? 0 : Math.PI; // trote: pares diagonales
      const s = Math.sin(t * 7 + ph) * v;
      g.thigh.rotation.y = 0.9 + 0.22 * s;
      g.calf.rotation.y = -1.8 - 0.35 * Math.max(0, Math.cos(t * 7 + ph)) * v;
      g.hip.position.copy(g.home).addScaledVector(g.dir, ex * 0.26);
      g.halo.material.opacity = ex * 0.9;
      if (cols) { const k = new THREE.Color(cols[i]); g.lm.color.copy(cMetal).lerp(k, tint * 0.75); g.lg.color.copy(cGray).lerp(k, tint * 0.9); g.halo.material.color.copy(k); }
    });
    base.position.z = 0.3 + 0.006 * Math.sin(t * 14) * v;
  }
  const tmp = new THREE.Vector3();
  return {
    render(t, still) {
      const dt = Math.max(0, Math.min(0.05, t - lastT)); lastT = t;
      ex += Math.max(-dt * 2, Math.min(dt * 2, exT - ex)); if (still) ex = exT;
      tint += Math.max(-dt * 2, Math.min(dt * 2, tintT - tint)); if (still) tint = tintT;
      pose(t, still);
      controls.autoRotate = controls.autoRotate && !still;
      controls.update();
      renderer.render(scene, camera);
    },
    setExplode(b) { exT = b ? 1 : 0; },
    setTint(b, c) { tintT = b ? 1 : 0; if (c) cols = c; },
    centro() { base.getWorldPosition(tmp); tmp.project(camera); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h]; },
    hips() {
      return legs.map(g => { g.hip.getWorldPosition(tmp); tmp.project(camera); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h]; });
    },
    dispose() { renderer.dispose(); }
  };
}
