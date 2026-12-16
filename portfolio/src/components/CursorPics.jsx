import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFrame, clamp, reduced, finePointer } from "../hooks/useFrame";
import "./CursorPics.css";

// a picture that follows the mouse anywhere on the page and changes as the mouse moves
function CursorPics({ images, every = 160 }) {
  const cardRef = useRef(null);
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, r: 0, on: false, seen: false, dist: 0, lx: null, ly: null, idx: 0 });
  const [idx, setIdx] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!finePointer()) return;
    setActive(true);
    const s = st.current;
    const move = (e) => {
      s.tx = e.clientX; s.ty = e.clientY; s.on = true;
      if (!s.seen) { s.x = s.tx; s.y = s.ty; s.seen = true; }
      if (s.lx !== null) s.dist += Math.hypot(e.clientX - s.lx, e.clientY - s.ly);
      s.lx = e.clientX; s.ly = e.clientY;
      // a new picture every so often as the pointer travels
      if (s.dist > every && images.length > 1) { s.dist = 0; s.idx = (s.idx + 1) % images.length; setIdx(s.idx); }
    };
    const leave = () => { s.on = false; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [images.length, every]);

  useFrame(() => {
    const card = cardRef.current;
    if (!card || !active) return;
    const s = st.current, calm = reduced();
    const px = s.x;
    s.x += (s.tx - s.x) * (calm ? 1 : 0.14);
    s.y += (s.ty - s.y) * (calm ? 1 : 0.14);
    s.r += (clamp((s.x - px) * 0.6, -14, 14) - s.r) * 0.12;
    card.style.transform = `translate3d(${s.x + 22}px, ${s.y + 22}px, 0) rotate(${calm ? 0 : s.r}deg)`;
    card.style.opacity = s.on ? 1 : 0;
  });

  if (!active || !images.length) return null;
  return createPortal(
    <div className="cursorpics" ref={cardRef} aria-hidden="true">
      {images.map((src, i) => <img key={src} src={src} alt="" className={i === idx ? "on" : ""} />)}
    </div>,
    document.body
  );
}

export default CursorPics;
