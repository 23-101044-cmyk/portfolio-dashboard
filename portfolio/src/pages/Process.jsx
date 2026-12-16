import { useRef, useState, useEffect } from "react";
import { usePageText, useQuery, useThumbs } from "../hooks/useData";
import { supabase } from "../supabase";
import { useFrame, clamp, reduced, rnd } from "../hooks/useFrame";
import { useInView } from "../hooks/useInView";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import CursorPics from "../components/CursorPics";
import "./Process.css";

const tilts = Array.from({ length: 20 }, () => (rnd() * 3 - 1.5).toFixed(1));

// the process: a route drawn across the map, each step is a checkpoint
// and the line inks in as you scroll down to it
function Process() {
  const { txt } = usePageText("process");
  const { rows } = useQuery(() => supabase.from("process_steps").select("id,title,tag,description,chips").order("sort_order"), []);
  const steps = rows || [];
  const headRef = useRef(null);
  const seen = useInView(headRef, 0.2);
  const trailRef = useRef(null);
  const routeRef = useRef(null);
  const routeBgRef = useRef(null);
  const walkerRef = useRef(null);
  const flagRef = useRef(null);
  const markRefs = useRef([]);
  const [hits, setHits] = useState([]);
  const len = useRef(0);
  const table = useRef([]);
  const shown = useRef(0);

  // draws the route through every checkpoint and ends at the flag
  useEffect(() => {
    const trail = trailRef.current;
    if (!trail || !steps.length) return;
    let alive = true;
    const build = () => {
      // the page may already be gone (you clicked to another page)
      if (!alive || !trailRef.current || !flagRef.current || !routeRef.current) return;
      const T = trail.getBoundingClientRect();
      const pts = markRefs.current.filter(Boolean).map((m) => {
        const r = m.getBoundingClientRect();
        return [r.left + r.width / 2 - T.left, r.top + r.height / 2 - T.top];
      });
      const f = flagRef.current.getBoundingClientRect();
      pts.unshift([T.width * 0.5, 0]);
      pts.push([f.left - T.left + f.width * 0.18, f.bottom - T.top]);
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1], [c, e] = pts[i];
        const my = e - b, wob = (i % 2 ? 1 : -1) * Math.min(140, T.width * 0.12);
        d += ` C${a + wob},${b + my * 0.55} ${c - wob},${e - my * 0.55} ${c},${e}`;
      }
      routeRef.current.setAttribute("d", d);
      routeBgRef.current.setAttribute("d", d);
      len.current = routeRef.current.getTotalLength();
      routeRef.current.style.strokeDasharray = len.current;
      // remember how far down the page each bit of the route is
      table.current = Array.from({ length: 241 }, (_, k) => routeRef.current.getPointAtLength((len.current * k) / 240).y);
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(trail);
    if (document.fonts) document.fonts.ready.then(build);
    return () => { alive = false; ro.disconnect(); };
  }, [steps.length]);

  useFrame(() => {
    const trail = trailRef.current, route = routeRef.current;
    if (!trail || !route || !len.current) return;
    const T = trail.getBoundingClientRect();
    if (T.bottom < 0 || T.top > window.innerHeight) return;
    // the pin follows a point 80% down the screen, so the route and cards
    // light up as soon as they come into view
    const look = window.innerHeight * 0.8 - T.top;
    const ys = table.current;
    let k = 0;
    while (k < ys.length - 1 && ys[k + 1] <= look) k++;
    const p = reduced() ? 1 : clamp(k / (ys.length - 1));
    shown.current += (p - shown.current) * 0.12;
    route.style.strokeDashoffset = len.current * (1 - shown.current);
    const pt = route.getPointAtLength(len.current * shown.current);
    walkerRef.current.setAttribute("cx", pt.x);
    walkerRef.current.setAttribute("cy", pt.y);
    const next = markRefs.current.map((m) => {
      if (!m) return false;
      const r = m.getBoundingClientRect();
      return pt.y >= r.top - T.top + r.height / 2 - 4;
    });
    if (next.join() !== hits.join()) setHits(next);
  });

  const { pics } = useThumbs();
  return (
    <div className="pagecont">
      <CursorPics images={pics.map((x) => x.src)} />
      <section className="prochead paperband" data-t="0" data-r="1" ref={headRef}>
        <p className="label prolabel">{txt("head", "label")}</p>
        <div className="proctitlewrap">
          <h1 className="bigtitle proctitle"><TiltText text={txt("head", "title")} /> <span className="serif acc">{txt("head", "title_serif")}</span></h1>
          <span className={"script procscript writeon" + (seen ? " on" : "")} aria-hidden="true">{txt("head", "script")}</span>
        </div>
        <div className="procsub">
          <p className="bodytxt">{txt("head", "text")}</p>
          <div className="proclegend label">
            <span><i />{txt("head", "legend_route")}</span>
            <span><i className="pin" />{txt("head", "legend_pin")}</span>
          </div>
        </div>
      </section>

      <section className="proctrail paperband" data-t="0" data-r="1" ref={trailRef}>
        <svg className="procroute" aria-hidden="true">
          <path className="routebg" ref={routeBgRef} />
          <path className="routeline" ref={routeRef} />
          <circle className="walker" ref={walkerRef} r="9" />
        </svg>
        <ol className="procsteps">
          {steps.map((s, i) => (
            <li className={"procstep" + (hits[i] ? " hit" : "")} key={s.id}>
              <span className="procmark" ref={(el) => (markRefs.current[i] = el)} aria-hidden="true">{i + 1}</span>
              <article className="proccard" style={{ "--r": tilts[i % tilts.length] + "deg" }}>
                <p className="label proccardtop"><span>Step {i + 1} of {steps.length}</span><span>{s.tag}</span></p>
                <h2 className="title">{s.title}</h2>
                <p className="proccardtxt">{s.description}</p>
                <ul className="label procchips">{(s.chips || []).map((c) => <li key={c}>{c}</li>)}</ul>
              </article>
            </li>
          ))}
        </ol>
        <div className="procfinish">
          <svg className="procflag" ref={flagRef} viewBox="0 0 80 90" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M14 86V6" />
            <path d="M14 8c14-8 26 8 40 0s16 4 16 4v30s-6-10-18-2-26-6-38 2" fill="currentColor" fillOpacity=".2" />
          </svg>
          <h2 className="bigtitle">{txt("finish", "title")} <span className="serif acc">{txt("finish", "title_serif")}</span></h2>
          <div className="procbtns">
            <Btn to="/contact" label={txt("finish", "button")} page="Contact" />
            <Btn to="/work" label={txt("finish", "button2")} page="My work" className="ghost" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Process;
