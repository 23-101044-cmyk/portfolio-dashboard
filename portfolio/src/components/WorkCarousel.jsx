import { useEffect, useRef } from "react";
import { useFrame, clamp, reduced } from "../hooks/useFrame";
import { useGoTo } from "./PageTransition";
import PhImg from "./PhImg";
import "./WorkCarousel.css";

// a merry-go-round of work: cards ride around a tilted, striped platform.
// It turns on its own, faster when you scroll, and you can grab it and fling it.
function WorkCarousel({ items }) {
  const goTo = useGoTo();
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const cardsRef = useRef([]);
  const m = useRef({ a: 0, v: 0, last: window.scrollY, drag: null, moved: 0, t: 0, seen: false });
  const n = items.length || 1;

  // grab and fling
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const s = m.current;
    const down = (e) => { s.drag = { x: e.clientX, a: s.a, t: performance.now() }; s.moved = 0; st.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (!s.drag) return;
      const dx = e.clientX - s.drag.x;
      s.moved = Math.max(s.moved, Math.abs(dx));
      const na = s.drag.a + dx * 0.25;
      s.v = (na - s.a) * 0.6;
      s.a = na;
    };
    const up = () => { s.drag = null; };
    st.addEventListener("pointerdown", down);
    st.addEventListener("pointermove", move);
    st.addEventListener("pointerup", up);
    st.addEventListener("pointercancel", up);
    return () => {
      st.removeEventListener("pointerdown", down);
      st.removeEventListener("pointermove", move);
      st.removeEventListener("pointerup", up);
      st.removeEventListener("pointercancel", up);
    };
  }, []);

  useFrame((t) => {
    const st = stageRef.current, ring = ringRef.current;
    if (!st || !ring) return;
    const r = st.getBoundingClientRect();
    const s = m.current;
    const sy = window.scrollY, dy = sy - s.last;
    s.last = sy;
    if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
    const calm = reduced();
    // its own slow turn + a kick from scrolling, easing back down afterwards
    if (!s.drag) {
      s.v += (calm ? 0 : clamp(dy * 0.04, -3, 3));
      s.v *= 0.94;
      s.a += (calm ? 0.05 : 0.16) + s.v;
    }
    // tilts a bit more as it comes up the screen
    const p = clamp(1 - (r.top + r.height / 2) / window.innerHeight, 0, 1);
    const tilt = -6 - 8 * p;
    ring.style.transform = `rotateX(${tilt}deg) rotateY(${s.a}deg)`;
    s.t = t / 1000;
    cardsRef.current.forEach((c, i) => {
      if (!c) return;
      const th = (360 / n) * i;
      // the horses: each card bobs up and down on its own beat
      const bob = calm ? 0 : Math.sin(s.t * 1.6 + i * 1.3) * 14;
      c.style.transform = `rotateY(${th}deg) translateZ(var(--r)) translateY(${bob.toFixed(1)}px)`;
      // cards facing away fade back
      const face = Math.cos(((th + s.a) * Math.PI) / 180);
      c.style.opacity = (0.35 + 0.65 * clamp((face + 0.4) / 1.4)).toFixed(3);
      c.style.zIndex = Math.round((face + 1) * 50);
    });
  });

  return (
    <>
    <h2 className="title carttl">My <span className="serif">Merry-Go-Round</span>
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="carhorse"><path d="M32 2v60" strokeWidth="2"/><circle cx="32" cy="3" r="2.4" fill="currentColor" stroke="none"/><ellipse cx="29" cy="34" rx="14" ry="7" fill="currentColor" stroke="none"/><path d="M39 31 45 19q2-5 7-4l4 3q1.5 3-2 3h-4l-4 10Z" fill="currentColor" stroke="none"/><path d="M48 16l1-5 3 5" fill="currentColor"/><path d="M45 19q-4 2-5 7" strokeWidth="2"/><path d="M38 39l6 5-2 5M33 40l2 7M21 39l-4 7 3 4M25 40l-1 8"/><path d="M15 31q-8-1-6 10"/></svg>
    </h2>
    <div className="carousel" ref={stageRef} style={{ "--n": n }}>
      <div className="carring" ref={ringRef}>
        <div className="carfloor" aria-hidden="true" />
        {items.map((it, i) => (
          <a key={it.key} className="carcard" ref={(el) => (cardsRef.current[i] = el)} href={it.to}
            onClick={(e) => { e.preventDefault(); if (m.current.moved < 6) goTo(it.to, it.name); }}
            onDragStart={(e) => e.preventDefault()}>
            <span className="carpole" aria-hidden="true" />
            <div className="carimg">
              <PhImg label={it.name} color={(i % 5) + 1} src={it.src} alt={it.alt} />
            </div>
            <span className="carname label"><b>{String(i + 1).padStart(2, "0")}</b>{it.name}</span>
          </a>
        ))}
      </div>
      <p className="label carhint">Drag to spin · scroll to speed it up</p>
    </div>
    </>
  );
}

export default WorkCarousel;
