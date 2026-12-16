import { useRef } from "react";
import { usePageText } from "../hooks/useData";
import { useInView } from "../hooks/useInView";
import "./Sec1.css";

// words between *stars* in the database text are shown in the violet serif
function Sec1() {
  const { txt } = usePageText("home");
  const ref = useRef(null);
  const seen = useInView(ref);
  let n = 0;
  const parts = txt("sec1", "statement").split(/(\*[^*]+\*)/).filter(Boolean);

  return (
    <section className="sec1 navyband" data-t="1">
      <div className="sec1badge label">
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="22" cy="22" r="20" /><text x="22" y="27" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="DM Serif Display" fontSize="15">FE</text></svg>
        {txt("sec1", "badge")}
      </div>
      <h2 className={"sec1title bigtitle" + (seen ? " in" : "")} ref={ref}>
        {parts.map((part, i) => {
          const fancy = part.startsWith("*");
          const words = part.replace(/\*/g, "").split(/(\s+)/);
          return words.map((w, j) =>
            /^\s+$/.test(w) || !w ? w : (
              <span className="sec1word" key={i + "-" + j}>
                <i className={fancy ? "serif acc" : ""} style={{ "--d": (n++ * 0.035).toFixed(3) + "s" }}>{w}</i>
              </span>
            )
          );
        })}
      </h2>
    </section>
  );
}

export default Sec1;
