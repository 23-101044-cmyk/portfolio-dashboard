import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, clamp } from "../hooks/useFrame";

// wireframe ball behind the hero, turns with the mouse and shrinks on scroll
function Sphere() {
  const ref = useRef(null);
  const three = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (err) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 6.2;
    const material = new THREE.LineBasicMaterial({ color: 0xb3abd9, transparent: true, opacity: 0.7 });
    const mesh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.7, 3)), material);
    scene.add(mesh);
    const size = () => {
      const w = canvas.clientWidth;
      renderer.setSize(w, w, false);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const mouse = { x: 0, y: 0 };
    const move = (e) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener("pointermove", move, { passive: true });
    three.current = { renderer, scene, camera, mesh, material, mouse };
    return () => {
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      renderer.dispose();
      three.current = null;
    };
  }, []);

  useFrame((t) => {
    const s = three.current;
    if (!s || !ref.current || window.scrollY > window.innerHeight * 1.2) return;
    const p = clamp(window.scrollY / window.innerHeight);
    s.material.color.set(document.documentElement.dataset.mode === "dark" ? 0x3a3354 : 0xb3abd9);
    s.mesh.scale.setScalar(1 - 0.55 * p);
    s.mesh.rotation.y = t / 9000 + p * 3 + s.mouse.x * 0.4;
    s.mesh.rotation.x = 0.3 + s.mouse.y * 0.3;
    ref.current.style.opacity = 1 - p * 0.6;
    ref.current.style.transform = `translateY(${-p * 8}vh)`;
    s.renderer.render(s.scene, s.camera);
  });

  return <canvas ref={ref} className="herosphere" aria-hidden="true" />;
}

export default Sphere;
