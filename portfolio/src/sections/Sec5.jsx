import { useRef } from "react";
import { useData, usePageText, useThumbs } from "../hooks/useData";
import { useFrame, clamp } from "../hooks/useFrame";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import PhImg from "../components/PhImg";
import "./Sec5.css";

// a small navy block grows until it fills the screen, with columns of work sliding inside
function Sec5() {
  const { categories } = useData();
  const { txt } = usePageText("home");
  const { pics } = useThumbs();
  const secRef = useRef(null);
  const blockRef = useRef(null);
  const colsRef = useRef(null);
  const textRef = useRef(null);

  useFrame(() => {
    const sec = secRef.current;
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = clamp(-r.top / (sec.offsetHeight - window.innerHeight || 1));
    const e = 1 - Math.pow(1 - p, 3);
    blockRef.current.style.transform = `scale(${0.22 + 0.78 * e})`;
    blockRef.current.style.borderRadius = 40 * (1 - e) + "px";
    colsRef.current.style.opacity = clamp((p - 0.2) / 0.3);
    textRef.current.style.opacity = clamp((p - 0.5) / 0.3);
  });

  const column = (c) => Array.from({ length: 5 }, (_, j) => categories[(c * 3 + j) % (categories.length || 1)]).filter(Boolean);

  return (
    <section className="sec5 paperband" data-t="0" ref={secRef}>
      <div className="sec5sticky">
        <p className="sec5pre title"><TiltText text={txt("sec5", "pre")} /> <span className="serif">{txt("sec5", "pre_serif")}</span></p>
        <div className="sec5block" ref={blockRef}>
          <div className="sec5cols" ref={colsRef} aria-hidden="true">
            {[0, 1, 2, 3].map((c) => (
              <div className="sec5col" key={c}>
                <div className="sec5colin">
                  {[...column(c), ...column(c)].map((cat, j) => {
                    const pic = pics.length ? pics[(c * 5 + (j % 5)) % pics.length] : null;
                    return <PhImg key={j} label={cat.name} color={((c + j) % 5) + 1} src={pic && pic.src} />;
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="sec5cont" ref={textRef}>
            <h2 className="bigtitle">{txt("sec5", "title")}<br /><span className="serif acc">{txt("sec5", "title_serif")}</span></h2>
            <Btn to="/work" label={txt("sec5", "button")} page="My work" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Sec5;
