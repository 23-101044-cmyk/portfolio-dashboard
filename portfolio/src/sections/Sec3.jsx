import { useRef } from "react";
import { useData, usePageText, useThumbs } from "../hooks/useData";
import { useFrame, clamp, ease, rnd, reduced } from "../hooks/useFrame";
import { useGoTo } from "../components/PageTransition";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import PhImg from "../components/PhImg";
import "./Sec3.css";

const spins = Array.from({ length: 40 }, () => rnd() * 40 - 20);
// a messy pile: each file gets its own spot, tilt and height inside the folder
const mess = Array.from({ length: 40 }, () => ({ jit: rnd() - 0.5, tilt: rnd() * 28 - 14, lift: rnd(), depth: rnd() }));
const drift = new Array(40).fill(0);

// the folder: stays pinned, waits, opens slowly to show a messy pile of files,
// then each file drops into its own card below as you scroll to it
// and the folder grows and fades away
function Sec3() {
  const { categories } = useData();
  const { txt } = usePageText("home");
  const { byCat } = useThumbs();
  const goTo = useGoTo();
  const flowRef = useRef(null);
  const pinRef = useRef(null);
  const folderRef = useRef(null);
  const gridRef = useRef(null);
  const tilesRef = useRef([]);
  const slotsRef = useRef([]);

  useFrame(() => {
    const flow = flowRef.current, folder = folderRef.current;
    if (!flow || !categories.length) return;
    const F = flow.getBoundingClientRect();
    if (F.bottom < -200 || F.top > window.innerHeight + 200) return;
    const H = window.innerHeight;
    const fr = folder.getBoundingClientRect();
    const P = pinRef.current.getBoundingClientRect();
    const rm = reduced();
    const pr = rm ? 1 : clamp(-P.top / (P.height - H || 1));
    const open = rm ? 1 : ease(clamp((pr - 0.2) / 0.5));
    folder.style.setProperty("--open", open.toFixed(3));
    const n = categories.length;
    const fw = fr.width, fh = fr.height;
    const slots = slotsRef.current;
    const firstTop = slots[0] ? slots[0].getBoundingClientRect().top : 0;
    const perRow = Math.max(1, slots.filter((sl) => sl && Math.abs(sl.getBoundingClientRect().top - firstTop) < 4).length);
    let sum = 0;

    tilesRef.current.forEach((tile, i) => {
      const slot = slots[i];
      if (!tile || !slot) return;
      const s = slot.firstElementChild.getBoundingClientRect();
      const W = s.width, Hh = s.height;
      if (!W) return;
      const ms = mess[i % mess.length];
      // inside the folder: bigger, scattered, bottoms resting on the inside bottom
      const tw = fw * 0.3, th = tw * (Hh / W), small = tw / W;
      const rank = mess.slice(0, n).filter((m) => m.depth < ms.depth).length;
      const spot = (rank + 0.5) / n;
      const sx = fw * 0.08 + (fw * 0.84 - tw) * spot + tw / 2 + ms.jit * fw * 0.06;
      const sy = fh * 0.95 - th / 2 - fh * (0.03 + 0.13 * ms.lift) * open;
      const tiltIn = ms.tilt * (0.35 + 0.65 * open);
      // each file drops on its own as its card scrolls into view, one column after another
      const col = i % perRow;
      const target = rm ? 1 : clamp((H * 1.4 - s.top) / (H * 0.85) - col * 0.08);
      drift[i] += (target - drift[i]) * 0.1;
      if (Math.abs(target - drift[i]) < 0.001) drift[i] = target;
      const raw = drift[i];
      sum += raw;
      const e = ease(raw);
      const ex = s.left - fr.left + W / 2, ey = s.top - fr.top + Hh / 2;
      const x = sx + (ex - sx) * e;
      const y = sy + (ey - sy) * e - Math.sin(Math.PI * e) * fh * 0.25;
      const sc = small + (1 - small) * e;
      const rot = tiltIn * (1 - e) + Math.sin(Math.PI * e) * spins[i % spins.length];
      tile.style.width = W + "px";
      tile.style.height = Hh + "px";
      tile.style.transform = `translate(${(x - W / 2).toFixed(1)}px,${(y - Hh / 2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      tile.style.zIndex = raw > 0.002 ? 40 + i : 1 + Math.round(ms.depth * 30);
      const landed = raw >= 0.999;
      tile.classList.toggle("landed", landed);
      slot.classList.toggle("in", landed);
      if (!landed) tile.classList.remove("hov");
    });
    // once most files are out, the folder grows and fades away
    const grow = rm ? 1 : ease(clamp((sum / (n || 1) - 0.35) / 0.5));
    folder.style.setProperty("--grow", grow.toFixed(3));
  });

  const hover = (i, on) => {
    const tile = tilesRef.current[i];
    if (tile && (!on || tile.classList.contains("landed"))) tile.classList.toggle("hov", on);
  };

  return (
    <div className="sec3flow" ref={flowRef}>
      <div className="sec3pin" ref={pinRef}>
        <section className="sec3 paperband" id="work" data-t="0">
          <div className="sec3text">
            <h2 className="title"><TiltText text={txt("sec3", "title")} /><br /><span className="serif">{txt("sec3", "title_serif")}</span></h2>
            <p className="bodytxt">{txt("sec3", "text")}</p>
            <Btn to="/work" label={txt("sec3", "button")} page="My work" />
          </div>
          <div className="sec3folder" ref={folderRef}>
            <div className="sec3back" />
            <div className="sec3fly" aria-hidden="true">
              {categories.map((c, i) => (
                <div className="sec3tile" key={c.id} ref={(el) => (tilesRef.current[i] = el)}>
                  <PhImg label={c.name} color={(i % 5) + 1} src={byCat(c.id)[0] && byCat(c.id)[0].src} />
                  <PhImg label={c.name} color={((i + 2) % 5) + 1} className="alt" src={(byCat(c.id)[1] || byCat(c.id)[0] || {}).src} />
                  <span className="script">{c.short_label || c.name}</span>
                </div>
              ))}
            </div>
            <a className="sec3front" href="/work" onClick={(e) => { e.preventDefault(); goTo("/work", "My work"); }}>
              <span className="title serif">{txt("sec3", "folder")}</span>
              <span className="label">Open ↗</span>
            </a>
          </div>
        </section>
      </div>
      <section className="sec3b paperband" data-t="0">
        <div className="sec3bhead">
          <h2 className="title"><TiltText text={txt("sec3b", "title")} /> <span className="serif">{txt("sec3b", "title_serif")}</span></h2>
          <p className="bodytxt">{txt("sec3b", "text")}</p>
        </div>
        <ul className="sec3grid" ref={gridRef}>
          {categories.map((c, i) => (
            <li key={c.id}>
              <a className="sec3slot" ref={(el) => (slotsRef.current[i] = el)} href={"/work/" + c.slug}
                onClick={(e) => { e.preventDefault(); goTo("/work/" + c.slug, c.name); }}
                onPointerEnter={() => hover(i, true)} onPointerLeave={() => hover(i, false)}
                onFocus={() => hover(i, true)} onBlur={() => hover(i, false)}>
                <div className="sec3spot" />
                <div className="sec3meta">
                  <h3>{c.name}</h3>
                  <span className="label">{c.group_label}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default Sec3;
