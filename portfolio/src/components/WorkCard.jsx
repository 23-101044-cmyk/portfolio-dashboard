import { useEffect, useRef, useState } from "react";
import { useGoTo } from "./PageTransition";
import PhImg from "./PhImg";
import { mountModel } from "../lib/model3d";
import { useFrame, reduced, finePointer } from "../hooks/useFrame";
import "./WorkCard.css";

// card used for categories and projects.
// Plain cards tilt towards the mouse with a glare, the picture swaps and a script word writes over it.
// 3D cards (like a hall of fame): the model turns inside a notched frame; on hover the frame lights up,
// the model grows a little and the render drops down over it like a curtain.
const FRAME = "M10 1H390A9 9 0 0 1 399 10V379A9 9 0 0 1 390 388H178C168 388 160 392 154 399L138 418C132 425 124 429 114 429H10A9 9 0 0 1 1 420V10A9 9 0 0 1 10 1Z";

function WorkCard({ to, title, tag, note, script, color = 1, src, src2, alt, model, year }) {
  const goTo = useGoTo();
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const spinRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const st = useRef({ hot: false, px: 0, py: 0, rx: 0, ry: 0, tx: 0, ty: 0 });

  // 3D: only run the model while the card is on screen
  useEffect(() => {
    if (!model || !cardRef.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(cardRef.current);
    return () => io.disconnect();
  }, [model]);

  useEffect(() => {
    if (!model || !visible || !spinRef.current) return;
    const stop = mountModel(spinRef.current, model, { spin: !reduced(), speed: 1.3, fill: 0.95, onReady: () => setReady(true) });
    return () => { stop(); setReady(false); };
  }, [model, visible]);

  const move = (e) => {
    const r = imgRef.current.getBoundingClientRect();
    const s = st.current;
    s.px = e.clientX - r.left; s.py = e.clientY - r.top;
    s.tx = (s.px / r.width - 0.5) * 2; s.ty = (s.py / r.height - 0.5) * 2;
    s.hot = true;
  };
  const leave = () => { const s = st.current; s.hot = false; s.tx = 0; s.ty = 0; };

  useFrame(() => {
    const img = imgRef.current;
    if (!img) return;
    const s = st.current, calm = reduced();
    if (model) return;
    if (!calm && finePointer()) {
      // tilt and glare follow the mouse
      s.rx += (s.ty * -9 - s.rx) * 0.12;
      s.ry += (s.tx * 11 - s.ry) * 0.12;
      const card = cardRef.current;
      card.style.setProperty("--rx", s.rx.toFixed(2) + "deg");
      card.style.setProperty("--ry", s.ry.toFixed(2) + "deg");
      card.style.setProperty("--gx", ((s.tx + 1) * 50).toFixed(1) + "%");
      card.style.setProperty("--gy", ((s.ty + 1) * 50).toFixed(1) + "%");
    }
  });

  return (
    <article ref={cardRef} className={"workcard" + (model ? " has3d" : " tilt") + (ready ? " spinning" : "")}>
      <a href={to} onClick={(e) => { e.preventDefault(); goTo(to, title); }}
        onPointerMove={move} onPointerLeave={leave} onFocus={() => { st.current.px = 0; }}>
        <div className="workcardimg" ref={imgRef}>
          {model ? (
            <>
              <div className="hofbody">
                <div className="workcard3d" ref={spinRef} aria-hidden="true" />
                <PhImg label={title} color={color} src={src} alt="" className="workcardposter" />
                <PhImg label={title} color={color} src={src} alt={alt || title} className="hofreveal" />
              </div>
              <svg className="hofframe" viewBox="0 0 400 430" preserveAspectRatio="none" aria-hidden="true">
                <path className="base" d={FRAME} vectorEffect="non-scaling-stroke" />
                <path className="lit" d={FRAME} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="hoflabel"><b>{title}</b>{year && <em>{year}</em>}</span>
            </>
          ) : (
            <>
              <PhImg label={title} color={color} src={src} alt={alt || title} className="main" />
              <PhImg label={title} color={(color % 5) + 1} className="alt" src={src2 || src} alt={alt || title} />
              <span className="workcardglare" aria-hidden="true" />
              <span className="workcardsticker label" aria-hidden="true">View ↗</span>
            </>
          )}
          {script && !model && <span className="script">{script}</span>}
        </div>
        <div className="workcardmeta">
          <h3 className={model ? "vh" : ""}>{title}</h3>
          {tag && <span className="label">{tag}</span>}
        </div>
        {note && <p className="workcardnote">{note}</p>}
      </a>
    </article>
  );
}

export default WorkCard;
