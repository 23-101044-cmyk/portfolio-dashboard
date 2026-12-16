import { useRef } from "react";
import { useData, usePageText } from "../hooks/useData";
import { useFrame, reduced } from "../hooks/useFrame";
import { useInView } from "../hooks/useInView";
import TiltText from "../components/TiltText";
import "./Sec6.css";

// tools sliding past, faster when you scroll faster
function Sec6() {
  const { tools } = useData();
  const { txt } = usePageText("home");
  const trackRef = useRef(null);
  const scriptRef = useRef(null);
  const seen = useInView(scriptRef);
  const move = useRef({ x: 0, last: window.scrollY, speed: 0 });

  useFrame(() => {
    const m = move.current, track = trackRef.current;
    if (!track) return;
    m.speed += (window.scrollY - m.last - m.speed) * 0.2;
    m.last = window.scrollY;
    m.x += reduced() ? 0 : 0.6 + Math.min(8, Math.abs(m.speed) * 0.2);
    const half = track.scrollWidth / 2 || 1;
    track.style.transform = `translateX(${-(m.x % half)}px)`;
  });

  return (
    <section className="sec6 paperband" data-t="0">
      <span className={"sec6script script writeon" + (seen ? " on" : "")} ref={scriptRef} aria-hidden="true">{txt("sec6", "title")}</span>
      <div className="sec6head">
        <h2 className="title"><TiltText text={txt("sec6", "title")} /><br /><span className="serif">{txt("sec6", "title_serif")}</span></h2>
        <p className="bodytxt">{txt("sec6", "text")}</p>
      </div>
      <div className="sec6marquee">
        <ul className="sec6track" ref={trackRef}>
          {[...tools, ...tools].map((t, i) => <li key={i} aria-hidden={i >= tools.length}>{t.name}</li>)}
        </ul>
      </div>
    </section>
  );
}

export default Sec6;
