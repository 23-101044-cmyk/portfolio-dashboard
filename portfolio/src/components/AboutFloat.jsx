import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFrame, clamp, ease, reduced } from "../hooks/useFrame";
import "./AboutFloat.css";

// the About photo: shrinks as you scroll and drops into its dock further down the page,
// where it becomes a slideshow of the work in each category
export function AboutDock({ dockRef }) {
  return <div className="aboutdock" ref={dockRef} aria-hidden="true" />;
}

function AboutFloat({ photo, slides, alt, dockRef }) {
  const slotRef = useRef(null);
  const cardRef = useRef(null);
  const st = useRef({ x: 0, y: 0, w: 0, on: false, landed: false });
  const [landed, setLanded] = useState(false);
  const [shown, setShown] = useState(0);

  // slideshow while it sits in the dock
  useEffect(() => {
    if (!landed || slides.length < 2) return;
    setShown(0);
    const id = setInterval(() => setShown((i) => (i + 1) % slides.length), reduced() ? 3200 : 2000);
    return () => clearInterval(id);
  }, [landed, slides.length]);

  useFrame(() => {
    const slot = slotRef.current, card = cardRef.current, dock = dockRef.current;
    if (!slot || !card || !dock) return;
    const s = st.current, calm = reduced();
    const a = slot.getBoundingClientRect();
    dock.style.height = dock.offsetWidth * 1.25 + "px";
    const d = dock.getBoundingClientRect();

    // 0 at the top of the page, 1 once the dock is in the middle of the screen
    const end = (d.top + d.height / 2) - (a.top + a.height / 2);
    const p = ease(clamp(window.scrollY / Math.max(end, 1)));
    const w = a.width + (d.width - a.width) * p;
    const tx = a.left + (d.left - a.left) * p;
    const ty = a.top + (d.top - a.top) * p;

    if (!s.on) { s.x = tx; s.y = ty; s.w = w; s.on = true; }
    const k = calm ? 1 : p >= 1 ? 0.5 : 0.2;
    s.x += (tx - s.x) * k; s.y += (ty - s.y) * k; s.w += (w - s.w) * k;
    const tilt = calm ? 0 : Math.sin(p * Math.PI) * -7;
    card.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`;
    card.style.width = s.w + "px";

    if (p > 0.97 && !s.landed) { s.landed = true; setLanded(true); }
    else if (p < 0.9 && s.landed) { s.landed = false; setLanded(false); }
  });

  const cur = landed ? slides[shown] : null;
  return (
    <>
      <div className="aboutslot" ref={slotRef} aria-hidden="true" />
      {/* lives in <body> so nothing on the page can push it off-screen */}
      {createPortal(
        <div className={"aboutfloat" + (landed ? " landed" : "")} ref={cardRef} role="img" aria-label={cur ? cur.name : alt}>
          <img src={photo} alt="" className={!landed ? "on" : ""} style={{ objectPosition: "50% 62%" }} />
          {slides.map((x, i) => (
            x.src
              ? <img key={x.name} src={x.src} alt="" className={landed && i === shown ? "on" : ""} />
              : <div key={x.name} className={"phimg aboutfloatph c" + ((i % 5) + 1) + (landed && i === shown ? " on" : "")}><b className="label">Image</b></div>
          ))}
          {cur && <span className="label aboutfloatn">{cur.name}</span>}
        </div>,
        document.body
      )}
    </>
  );
}

export default AboutFloat;
