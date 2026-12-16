import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// shared 3D model loading for the project viewer and the hover previews on cards
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
const load = (src) => {
  if (!cache.has(src)) cache.set(src, new Promise((ok, bad) => loader.load(src, ok, undefined, (e) => { cache.delete(src); bad(e); })));
  return cache.get(src);
};

// the lighting from the Blender render is baked into "_baked" textures, so those parts are shown as-is;
// glass stays see-through
function prepare(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.material = [].concat(o.material).map((m) => {
      if (/_baked$/.test(m.name) && m.map) {
        return new THREE.MeshBasicMaterial({ map: m.map, toneMapped: false, side: m.side });
      }
      if (m.transmission > 0) {
        // clear glass stays faint, tinted glass (potion liquid, gems) keeps its colour
        const { r, g, b } = m.color, sat = Math.max(r, g, b) - Math.min(r, g, b);
        o.renderOrder = sat > 0.3 ? 1 : 2;
        return new THREE.MeshPhysicalMaterial({
          color: m.color, roughness: Math.min(m.roughness, 0.12), metalness: 0, transparent: true,
          opacity: 0.12 + 0.6 * sat, envMapIntensity: sat > 0.3 ? 1.2 : 0.8, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false,
        });
      }
      return m;
    });
    if (o.material.length === 1) o.material = o.material[0];
  });
  return root;
}

// put a model in a box; returns a cleanup function
export function mountModel(box, src, { interactive = false, zoom = true, fill = 1.05, spin = true, speed = 1.2, onReady, onError } = {}) {
  let alive = true, frame = 0, controls = null, model = null;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
  const pivot = new THREE.Group();
  scene.add(pivot);
  if (interactive) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = spin;
    controls.autoRotateSpeed = speed;
    controls.enablePan = false;
    controls.enableZoom = zoom;
  }
  const size = () => {
    const w = box.clientWidth || 1, h = box.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(box);

  load(src).then((gltf) => {
    if (!alive) return;
    model = prepare(gltf.scene.clone(true));
    const b = new THREE.Box3().setFromObject(model);
    const c = b.getCenter(new THREE.Vector3());
    const r = b.getSize(new THREE.Vector3()).length() / 2 || 1;
    model.position.sub(c);
    pivot.add(model);
    const fit = camera.aspect < 1 ? fill / camera.aspect ** 0.6 : fill;
    const d = (r / Math.sin((camera.fov * Math.PI) / 360)) * fit;
    camera.position.set(d * 0.6, d * 0.35, d * 0.75);
    camera.lookAt(0, 0, 0);
    camera.near = d / 100; camera.far = d * 20; camera.updateProjectionMatrix();
    if (controls) { controls.minDistance = d * 0.35; controls.maxDistance = d * 3; controls.target.set(0, 0, 0); }
    onReady && onReady();
  }).catch(() => alive && onError && onError());

  let last = performance.now();
  const loop = (t) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((t - last) / 1000, 0.1); last = t;
    if (controls) controls.update();
    else if (spin) pivot.rotation.y += dt * speed * 0.55;
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(loop);

  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    ro.disconnect();
    if (controls) controls.dispose();
    pmrem.dispose();
    scene.environment && scene.environment.dispose();
    // geometry and textures stay cached for the next hover; only this copy's own materials go
    if (model) model.traverse((o) => o.isMesh && [].concat(o.material).forEach((m) => m.dispose()));
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

export const preloadModel = (src) => load(src).catch(() => {});
