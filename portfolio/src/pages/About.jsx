import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useData, useThumbs } from "../hooks/useData";
import { useFrame, clamp, ease, reduced, finePointer, rnd } from "../hooks/useFrame";
import { useGoTo } from "../components/PageTransition";
import TiltText from "../components/TiltText";
import PhImg from "../components/PhImg";
import Btn, { Arrow } from "../components/Btn";
import "./About.css";

const IS_MAIN = /web|app|ui|ux/i;

// a script word that writes itself in when it scrolls into view
function Write({ children, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useFrame(() => {
    if (seen || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) setSeen(true);
  });
  return <span ref={ref} className={"script writeon " + (seen ? "on " : "") + className} aria-hidden="true">{children}</span>;
}

// the polaroid: shrinks as you scroll and drops into the empty space under the main group,
// where it becomes a slideshow of the work in each category
function Polaroid({ photo, slides, dockRef }) {
  const slotRef = useRef(null);
  const polRef = useRef(null);
  const size = useRef({ w: 0, h: 0 });
  const st = useRef({ x: 0, y: 0, w: 0, on: false, landed: false });
  const [landed, setLanded] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!landed || !slides.length) return;
    setShown(0);
    const id = setInterval(() => setShown((i) => (i + 1) % slides.length), reduced() ? 3200 : 2000);
    return () => clearInterval(id);
  }, [landed, slides.length]);

  useFrame(() => {
    const slot = slotRef.current, pol = polRef.current, dock = dockRef.current;
    if (!slot || !pol || !dock) return;
    const s = st.current, calm = reduced();
    if (!size.current.w) size.current = { w: pol.offsetWidth, h: pol.offsetHeight };
    const { w: w0, h: h0 } = size.current;
    slot.style.height = slot.offsetWidth * h0 / w0 + "px";
    dock.style.height = dock.offsetWidth * h0 / w0 + "px";
    const a = slot.getBoundingClientRect(), d = dock.getBoundingClientRect();
    const end = (d.top + d.height / 2) - (a.top + a.height / 2);
    const p = ease(clamp(window.scrollY / Math.max(end, 1)));
    // travel from the hero spot to the dock, shrinking on the way
    const w = a.width + (d.width - a.width) * p;
    const tx = a.left + (d.left - a.left) * p, ty = a.top + (d.top - a.top) * p;
    if (!s.on) { s.x = tx; s.y = ty; s.w = w; s.on = true; }
    const k = calm ? 1 : p >= 1 ? 0.5 : 0.2;
    s.x += (tx - s.x) * k; s.y += (ty - s.y) * k; s.w += (w - s.w) * k;
    const tilt = calm ? 0 : 4 * (1 - p) + Math.sin(p * Math.PI) * -8;
    pol.style.width = s.w + "px";
    pol.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`;
    if (p > 0.97 && !s.landed) { s.landed = true; setLanded(true); }
    else if (p < 0.9 && s.landed) { s.landed = false; setLanded(false); }
  });

  const cur = landed ? slides[shown] : null;
  return (
    <div className="pol-wrap">
      <div className="pol-slot" ref={slotRef} aria-hidden="true" />
      {/* lives in <body> so nothing on the page can push it off-screen */}
      {createPortal(
        <figure className="pol fly" ref={polRef}>
          <span className="tape" aria-hidden="true" />
          <div className="pol-stack" role="img" aria-label={cur ? cur.name : "Photo of Fayrouz El-Saadi"}>
            <img className={"pol-img" + (!landed ? " on" : "")} src={photo} alt="" />
            {slides.map((x, i) => (
              <div key={x.name} className={"pol-img pol-slide" + (landed && i === shown ? " on" : "")}>
                <PhImg label={x.name} color={(i % 5) + 1} src={x.src} alt="" />
              </div>
            ))}
          </div>
          <figcaption>{cur ? cur.name : "Fayrouz"}</figcaption>
        </figure>,
        document.body
      )}
    </div>
  );
}

function About() {
  const goTo = useGoTo();
  const { tools, categories } = useData();
  const { byCat } = useThumbs();
  const dockRef = useRef(null);
  const peekRef = useRef(null);
  const [peek, setPeek] = useState(null);
  const pk = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [tilts] = useState(() => Array.from({ length: 30 }, () => (rnd() * 16 - 8).toFixed(0) + "deg"));

  const pic = (c) => (byCat(c.id)[0] || {}).src;
  const main = categories.filter((c) => IS_MAIN.test(c.name));
  const rest = categories.filter((c) => !IS_MAIN.test(c.name));
  const slides = categories.map((c) => ({ name: c.name, src: pic(c) }));

  // a picture follows the cursor over the list
  useEffect(() => {
    const move = (e) => { pk.current.tx = e.clientX; pk.current.ty = e.clientY; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useFrame(() => {
    const el = peekRef.current;
    if (!el) return;
    const s = pk.current;
    s.x += (s.tx - s.x) * 0.14; s.y += (s.ty - s.y) * 0.14;
    const r = clamp((s.tx - s.x) * 0.08, -14, 14);
    el.style.transform = `translate(${s.x + 24}px, ${s.y - 120}px) rotate(${r}deg)`;
  });

  const item = (c, i) => (
    <li key={c.id}>
      <a href={"/work/" + c.slug}
        onClick={(e) => { e.preventDefault(); goTo("/work/" + c.slug, c.name); }}
        onPointerEnter={() => finePointer() && setPeek({ name: c.name, src: pic(c), v: (i % 5) + 1 })}
        onPointerLeave={() => setPeek(null)}>
        {c.name}<Arrow />
      </a>
    </li>
  );

  return (
    <div className="pagecont aboutpage">
      <section className="ab-hero paperband" data-t="0">
        <div className="ab-l">
          <p className="label crumb">About me</p>
          <h1 className="bigtitle ab-h" aria-label="Hi, I'm Fayrouz El-Saadi">
            <TiltText text="Hi, I'm" />
            <Write className="ab-name">Fayrouz El-Saadi</Write>
          </h1>
          <p className="intro">I'm <b>Fayrouz</b>, a digital designer. I mainly design <b>websites and apps</b>, and I also do graphic design: logos, posters, ads, brochures, branding, video graphics and drawings.</p>
          <div className="ab-row">
            <Btn to="/contact" label="Work with me" page="Contact" />
            <Btn to="/work" label="See my work" page="My work" className="ghost" />
          </div>
        </div>
        <Polaroid photo="/images/fayrouz.jpg" slides={slides} dockRef={dockRef} />
      </section>

      <section className="make navyband" data-t="1">
        <div className="make-head">
          <h2 className="title"><TiltText text="What I" /> <span className="serif acc">make</span></h2>
          <p className="bodytxt">Mainly UX/UI, plus everything graphic. Pick one to see the work.</p>
        </div>
        <div className="groups">
          <div className="grp main">
            <span className="label">UX/UI · mainly</span>
            <ul>{main.map((c, i) => item(c, i))}</ul>
            <div className="pol-dock" ref={dockRef} aria-hidden="true" />
          </div>
          <div className="grp">
            <span className="label">Graphic design &amp; more</span>
            <ul>{rest.map((c, i) => item(c, i + 2))}</ul>
          </div>
        </div>
      </section>

      <section className="story paperband" data-t="0">
        <div><h2 className="title"><TiltText text="My" /> <span className="serif acc">story</span></h2></div>
        <div>
          <div className="slotnote">
            <span className="label">Space for your story</span>
            <p>A few lines in your own words go here: how you got into design, what you love working on, and what you want people to know about you.</p>
          </div>
          <div className="facts">
            <div className="fact"><span className="label">Mainly</span><span className="serif">UX/UI</span><span className="label">Websites &amp; apps</span></div>
            <div className="fact"><span className="label">Also</span><span className="serif">Graphic</span><span className="label">Print, brand, motion</span></div>
            <div className="fact"><span className="label">Available for</span><span className="serif">Freelance</span><span className="label">Projects</span></div>
          </div>
        </div>
      </section>

      <section className="tools paperband" data-t="0">
        <Write className="tools-script">Tools</Write>
        <h2 className="title"><TiltText text="Tools &" /> <span className="serif acc">programs</span></h2>
        <div className="chips">
          {tools.map((t, i) => <span key={t.id} className="chip" style={{ "--r": tilts[i % tilts.length] }}>{t.name}</span>)}
        </div>
      </section>

      <section className="ab-cta paperband" data-t="0">
        <h2 className="bigtitle"><TiltText text="Got a project" /> <span className="serif acc">in mind?</span></h2>
        <div className="ab-row center">
          <Btn to="/contact" label="Let's talk" page="Contact" />
          <Btn to="/process" label="How I work" page="Process" className="ghost" />
        </div>
      </section>

      {createPortal(
        <div className={"peek" + (peek ? " on" : "")} ref={peekRef} aria-hidden="true">
          {peek && <PhImg label={peek.name} color={peek.v} src={peek.src} alt="" />}
        </div>,
        document.body
      )}
    </div>
  );
}

export default About;
