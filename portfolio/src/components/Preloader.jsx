import { useEffect, useRef, useState } from "react";
import { topo } from "./TopoBg";
import { clamp, ease, reduced, tween } from "../hooks/useFrame";
import "./Preloader.css";

// navy screen with the topo lines, name writing itself and a 0-100 counter
function Preloader({ name, onDone }) {
  const [num, setNum] = useState(0);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const [write, setWrite] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    document.body.classList.add("loading");
    window.scrollTo(0, 0);
    const start = performance.now();
    const dur = reduced() ? 300 : 2900;
    let raf;
    const w = setTimeout(() => setWrite(true), 250);
    const step = (now) => {
      const p = clamp((now - start) / dur);
      setNum(Math.round(ease(p) * 100));
      if (p < 1) raf = requestAnimationFrame(step);
      else finish();
    };
    const finish = () => {
      setOut(true);
      document.body.classList.remove("loading");
      const h = window.innerHeight * 1.1;
      topo.wave = 1;
      tween(reduced() ? 10 : 1000, (p) => (topo.cover = h * (1 - p)), () => {
        topo.cover = 0;
        topo.wave = 0;
        topo.only = 0;
        setGone(true);
      });
      doneRef.current();
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); clearTimeout(w); };
  }, []);

  if (gone) return null;
  const nogl = document.documentElement.classList.contains("nogl");
  return (
    <div className={"preloader" + (out ? " out" : "")} style={nogl ? { background: "var(--navy)" } : null} aria-hidden="true">
      <p className="label pretop">{name}<br />Digital designer</p>
      <div className={"presig script writeon" + (write ? " on" : "")}>{name.split(" ")[0]}</div>
      <div className="prebar"><i style={{ width: num + "%" }} /></div>
      <p className="label prebottom">Loading portfolio</p>
      <div className="prenum bigtitle">{num}</div>
    </div>
  );
}

export default Preloader;
