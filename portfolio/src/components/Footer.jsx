import { useEffect, useRef, useState } from "react";
import { useData, usePageText } from "../hooks/useData";
import { useFrame, rnd, finePointer } from "../hooks/useFrame";
import { useInView } from "../hooks/useInView";
import { useGoTo } from "./PageTransition";
import { LINKS } from "./Navbar";
import "./Footer.css";

const GREENS = ["#8CCB2E", "#A6DB45", "#76B520", "#BEE86A"];
const PETALS = ["#FFFFFF", "#C9B6FF", "#FFD6E8", "#FFFFFF"];

// "let's grow together": the cursor becomes a watering can,
// every click waters the grass and flowers and they grow taller
function Footer() {
  const { contacts, categories } = useData();
  const { txt } = usePageText("footer");
  const goTo = useGoTo();
  const footRef = useRef(null);
  const canvasRef = useRef(null);
  const canRef = useRef(null);
  const barRef = useRef(null);
  const marqRef = useRef(null);
  const scriptRef = useRef(null);
  const seen = useInView(scriptRef);
  const [pours, setPours] = useState(0);
  const g = useRef({ W: 0, H: 0, plants: [], drops: [], bits: [], on: false, x: 0 });

  useEffect(() => {
    const foot = footRef.current, cv = canvasRef.current, s = g.current;
    const size = () => {
      const r = foot.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rebuild = Math.abs(r.width - s.W) > 40;
      s.W = r.width; s.H = r.height;
      cv.width = s.W * dpr; cv.height = s.H * dpr;
      cv.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild) {
        s.plants = [];
        for (let x = 3; x < s.W; x += 6) {
          const flower = rnd() < 0.1, h = flower ? 30 + rnd() * 26 : 10 + rnd() * 20;
          s.plants.push({ x: x + rnd() * 4, h, target: h, flower, petal: PETALS[Math.floor(rnd() * 4)], green: GREENS[Math.floor(rnd() * 4)], ph: rnd() * 6 });
        }
      }
    };
    const io = new IntersectionObserver(([e]) => { s.on = e.isIntersecting; if (s.on) size(); });
    io.observe(foot);
    const ro = new ResizeObserver(size);
    ro.observe(foot);
    return () => { io.disconnect(); ro.disconnect(); };
  }, []);

  const water = (x) => {
    const s = g.current;
    s.plants.forEach((p) => {
      const d = Math.abs(p.x - x);
      if (d < 44) p.target = Math.min(p.flower ? Math.min(300, s.H * 0.5) : Math.min(150, s.H * 0.26), p.target + (1 - d / 44) * 15 + 2);
    });
  };

  useFrame((t) => {
    const s = g.current;
    const marq = marqRef.current;
    if (marq) { s.x += 0.5; marq.style.transform = `translateX(${-(s.x % (marq.scrollWidth / 2 || 1))}px)`; }
    if (!s.on) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, s.W, s.H);
    const base = s.H - (barRef.current ? barRef.current.offsetHeight : 0);
    s.plants.forEach((p) => {
      p.h += (p.target - p.h) * 0.05;
      const sway = Math.sin(t / 850 + p.ph + p.x * 0.02) * (1.4 + p.h * 0.045);
      const tx = p.x + sway, ty = base - p.h;
      ctx.strokeStyle = p.green; ctx.lineWidth = p.flower ? 2.6 : 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p.x, base); ctx.quadraticCurveTo(p.x + sway * 0.2, base - p.h * 0.55, tx, ty); ctx.stroke();
      if (!p.flower) return;
      if (p.h > 60) { ctx.fillStyle = p.green; ctx.beginPath(); ctx.ellipse(p.x + sway * 0.3 + 6, base - p.h * 0.45, 8, 3.2, -0.5, 0, 7); ctx.fill(); }
      const r = Math.min(17, 4.5 + (p.h - 30) * 0.07);
      ctx.fillStyle = p.petal;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + t / 3500;
        ctx.beginPath(); ctx.ellipse(tx + Math.cos(a) * r * 0.85, ty + Math.sin(a) * r * 0.85, r * 0.7, r * 0.42, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = p.petal === "#FFFFFF" ? "#FFD45C" : "#7B5CFF";
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.38, 0, 7); ctx.fill();
    });
    ctx.fillStyle = "#B9A6FF";
    for (let i = s.drops.length - 1; i >= 0; i--) {
      const d = s.drops[i];
      d.vy += 0.42; d.x += d.vx; d.y += d.vy;
      ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(d.x, d.y, 2.2, 3.8, Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (d.y >= base - 2) {
        water(d.x);
        for (let k = 0; k < 3; k++) s.bits.push({ x: d.x, y: base - 2, vx: rnd() * 4 - 2, vy: -1.4 - rnd() * 2.4, life: 1 });
        s.drops.splice(i, 1);
      }
    }
    for (let i = s.bits.length - 1; i >= 0; i--) {
      const b = s.bits[i];
      b.vy += 0.3; b.x += b.vx; b.y += b.vy; b.life -= 0.045;
      ctx.globalAlpha = Math.max(0, b.life); ctx.beginPath(); ctx.arc(b.x, b.y, 1.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (b.life <= 0) s.bits.splice(i, 1);
    }
  });

  const placeCan = (x, y) => { canRef.current.style.transform = `translate(${x - 60}px,${y - 45}px)`; };
  const pour = (e) => {
    if (e.target.closest("a,button")) return;
    placeCan(e.clientX, e.clientY);
    const can = canRef.current;
    can.classList.add("show", "pour");
    const r = footRef.current.getBoundingClientRect(), k = can.offsetWidth / 120;
    const sx = e.clientX - r.left - 52 * k, sy = e.clientY - r.top - 10 * k;
    for (let i = 0; i < 18; i++) setTimeout(() => g.current.drops.push({ x: sx + rnd() * 8 - 4, y: sy + rnd() * 6, vx: -0.6 - rnd() * 1.5, vy: rnd() * 1.2 }), i * 24);
    clearTimeout(can._t);
    can._t = setTimeout(() => { can.classList.remove("pour"); if (!finePointer()) can.classList.remove("show"); }, 600);
    setPours((n) => n + 1);
  };

  const contactHref = (c) => (c.method_type === "email" ? "mailto:" + c.value : c.method_type === "phone" ? "tel:" + c.value.replace(/\s/g, "") : null);

  return (
    <footer className="footer paperband" data-t="0" data-r="1" ref={footRef}
      onPointerMove={(e) => { placeCan(e.clientX, e.clientY); canRef.current.classList.add("show"); }}
      onPointerLeave={() => canRef.current.classList.remove("show")}
      onPointerDown={pour}>
      <canvas className="footgarden" ref={canvasRef} aria-hidden="true" />
      <div className="footglow" />
      <div className="footcont">
        <nav className="footcol" aria-label="Footer">
          <span className="label">Pages</span>
          <ul>
            {LINKS.map((l) => (
              <li key={l.to}><a className="footlink" href={l.to} onClick={(e) => { e.preventDefault(); goTo(l.to, l.label); }}>{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="footmid">
          <span className={"footscript script writeon" + (seen ? " on" : "")} ref={scriptRef} aria-hidden="true">{txt("main", "script")}</span>
          <h2 className="foottitle serif">{txt("main", "title")} <em>{txt("main", "title_serif")}</em></h2>
          <p className="label foothint">{txt("main", "hint")}</p>
          <p className="label footcount" aria-live="polite">{pours ? (pours === 1 ? "Watered once" : `Watered ${pours} times`) : ""}</p>
        </div>
        <address className="footcol footright">
          <span className="label">Contact</span>
          <ul>
            {contacts.map((c) => (
              <li key={c.id}>
                <span className="label footsmall">{c.label}</span>
                {contactHref(c) ? <a className="footlink" href={contactHref(c)}>{c.value}</a> : <span className="footlink">{c.value}</span>}
              </li>
            ))}
          </ul>
        </address>
      </div>
      <div className="footmarq label" aria-hidden="true">
        <ul ref={marqRef}>{[...categories, ...categories].map((c, i) => <li key={i}>{c.name}</li>)}</ul>
      </div>
      <div className="footbar label" ref={barRef}>
        <span>{txt("main", "copyright")}</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top ↑</a>
      </div>
      <div className="footcan" ref={canRef} aria-hidden="true">
        <svg viewBox="0 0 120 90"><path d="M36 42 9 16" stroke="#1E1A2E" strokeWidth="10" strokeLinecap="round" /><path d="M36 42 9 16" stroke="#F0EEE9" strokeWidth="5.5" strokeLinecap="round" /><ellipse cx="8" cy="15" rx="5.5" ry="8.5" fill="#F0EEE9" stroke="#1E1A2E" strokeWidth="2.5" transform="rotate(-45 8 15)" /><path d="M54 32C54 6 104 6 102 44" fill="none" stroke="#1E1A2E" strokeWidth="6" strokeLinecap="round" /><rect x="34" y="30" width="70" height="54" rx="10" fill="#F0EEE9" stroke="#1E1A2E" strokeWidth="2.5" /><rect x="34" y="52" width="70" height="9" fill="#7B5CFF" /></svg>
      </div>
    </footer>
  );
}

export default Footer;
