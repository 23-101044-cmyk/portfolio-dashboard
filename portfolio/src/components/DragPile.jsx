import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PhImg from "./PhImg";
import { clamp, rnd, reduced, finePointer } from "../hooks/useFrame";
import "./DragPile.css";

// a pile of photos: they push apart on hover, and you can grab one and drop it anywhere on the page.
// Dropped back on the pile it joins the pile again; "Put them back" restacks everything.
function DragPile({ items, homes, hint }) {
  const pileRef = useRef(null);
  const [pos, setPos] = useState(() => items.map(() => null)); // null = home spot in the pile
  const [z, setZ] = useState(() => items.map((_, i) => i));
  const [lifted, setLifted] = useState(-1);
  const [held, setHeld] = useState(-1);
  const [over, setOver] = useState(false);
  const drag = useRef(null);
  const pend = useRef(null);
  const zTop = useRef(items.length);

  // keep the arrays in step if the number of photos changes
  useEffect(() => {
    setPos((p) => items.map((_, i) => p[i] || null));
    setZ((q) => items.map((_, i) => (q[i] !== undefined ? q[i] : i)));
  }, [items.length]);

  const toTop = (i) => setZ((q) => { const n = q.slice(); n[i] = ++zTop.current; return n; });

  useEffect(() => {
    const place = () => {
      const d = drag.current;
      if (!d) return;
      const r = pileRef.current.getBoundingClientRect();
      d.over = d.px > r.left && d.px < r.right && d.py > r.top && d.py < r.bottom;
      setOver(d.over);
      setPos((p) => {
        const n = p.slice();
        n[d.i] = { free: true, X: d.px + d.dx + window.scrollX - d.w / 2, Y: d.py + d.dy + window.scrollY - d.h / 2, w: d.w, h: d.h, r: d.base + d.tilt };
        return n;
      });
    };
    const begin = (st) => {
      clearTimeout(st.timer);
      const el = pileRef.current.querySelector(`[data-pi="${st.i}"]`) || document.querySelector(`[data-pf="${st.i}"]`);
      const r = el.getBoundingClientRect();
      drag.current = { ...st, w: el.offsetWidth, h: el.offsetHeight, dx: r.left + r.width / 2 - st.px, dy: r.top + r.height / 2 - st.py, base: st.rot, tilt: 0, vx: 0, lx: st.px };
      pend.current = null;
      setLifted(-1); setHeld(st.i); toTop(st.i);
      document.body.classList.add("dragging");
      if (st.touch && navigator.vibrate) navigator.vibrate(8);
      place();
      // it swings with how fast you move it
      const spin = () => {
        const d = drag.current;
        if (!d || d.i !== st.i) return;
        d.vx += ((d.px - d.lx) - d.vx) * 0.3; d.lx = d.px;
        d.tilt += (clamp(d.vx * 0.9, -20, 20) - d.tilt) * 0.18;
        place();
        requestAnimationFrame(spin);
      };
      if (!reduced()) requestAnimationFrame(spin);
    };
    const move = (e) => {
      if (drag.current) { drag.current.px = e.clientX; drag.current.py = e.clientY; place(); return; }
      const p = pend.current;
      if (!p) return;
      p.px = e.clientX; p.py = e.clientY;
      const m = Math.hypot(e.clientX - p.sx, e.clientY - p.sy);
      if (p.touch) { if (m > 10) { clearTimeout(p.timer); pend.current = null; } }
      else if (m > 4) begin(p);
    };
    const end = () => {
      if (pend.current) { clearTimeout(pend.current.timer); pend.current = null; }
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      document.body.classList.remove("dragging");
      setHeld(-1); setOver(false);
      if (d.over) {
        // back into the pile where it was dropped
        const pr = pileRef.current.getBoundingClientRect();
        const cx = d.px + d.dx, cy = d.py + d.dy;
        const x = ((cx - d.w / 2 - pr.left) / pr.width) * 100, y = ((cy - d.h / 2 - pr.top) / pr.height) * 100;
        setPos((p) => { const n = p.slice(); n[d.i] = { free: false, x, y, r: rnd() * 14 - 7 }; return n; });
      } else {
        setPos((p) => { const n = p.slice(); n[d.i] = { ...n[d.i], r: clamp(d.base + d.tilt * 0.4 + (rnd() * 8 - 4), -14, 14) }; return n; });
      }
    };
    const block = (e) => { if (drag.current) e.preventDefault(); };
    const scroll = () => { if (drag.current) place(); };
    window.__dragPileStart = (st) => { pend.current = st; if (st.touch) st.timer = setTimeout(() => pend.current && begin(pend.current), 170); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("scroll", scroll);
      document.body.classList.remove("dragging");
    };
  }, []);

  const down = (i, rot) => (e) => {
    if (e.button > 0 || drag.current) return;
    const touch = e.pointerType !== "mouse";
    if (!touch) e.preventDefault();
    window.__dragPileStart({ i, rot, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, touch });
  };

  // hovered photo lifts, the others get pushed away from it
  const inPile = (i) => !pos[i] || !pos[i].free;
  const spot = (i) => (pos[i] && !pos[i].free ? [pos[i].x, pos[i].y, pos[i].r] : homes[i % homes.length]);
  const push = (i) => {
    if (lifted < 0 || i === lifted || !inPile(i) || !inPile(lifted)) return "0px 0px";
    const [x0, y0] = spot(lifted), [x, y] = spot(i);
    const dx = x - x0, dy = y - y0, m = Math.hypot(dx, dy) || 1;
    return `${((dx / m) * 48).toFixed(0)}px ${((dy / m) * 48).toFixed(0)}px`;
  };
  const moved = pos.some((p) => p);

  const pic = (it, i, extra) => (
    <PhImg label={it.label} color={it.color} src={it.src} alt={it.alt} className={"dpic" + (extra || "")} />
  );

  return (
    <>
      <div className={"dpile" + (over ? " over" : "")} ref={pileRef} onPointerLeave={() => setLifted(-1)}>
        {items.map((it, i) => {
          if (!inPile(i)) return null;
          const [x, y, r] = spot(i);
          return (
            <div key={it.key} data-pi={i} className={"dslot" + (lifted === i ? " lift" : "")}
              style={{ left: x + "%", top: y + "%", rotate: r + "deg", translate: push(i), zIndex: z[i] }}
              onPointerEnter={() => !drag.current && finePointer() && setLifted(i)}
              onPointerDown={down(i, r)} onDragStart={(e) => e.preventDefault()}>
              {pic(it, i)}
            </div>
          );
        })}
      </div>
      <div className="dpilefoot">
        <p className="label dpilehint">{finePointer() ? hint : "Hold a photo, then drag it anywhere"}</p>
        <button type="button" className={"label restack" + (moved ? " on" : "")} onClick={() => setPos(items.map(() => null))}>Put them back</button>
      </div>
      {createPortal(
        <div className="drops">
          {items.map((it, i) => {
            const p = pos[i];
            if (!p || !p.free) return null;
            return (
              <div key={it.key} data-pf={i} className={"dfree" + (held === i ? " held" : "")}
                style={{ left: p.X + "px", top: p.Y + "px", width: p.w + "px", height: p.h + "px", rotate: p.r + "deg", zIndex: z[i] }}
                onPointerDown={down(i, p.r)} onDragStart={(e) => e.preventDefault()}>
                {pic(it, i)}
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </>
  );
}

export default DragPile;
