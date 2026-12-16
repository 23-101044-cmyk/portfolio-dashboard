import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { reduced } from "../hooks/useFrame";
import "./LineType.css";

// text that types itself in when it comes into view: line by line, each word fading in after the last
function LineType({ text, as: Tag = "p", className = "" }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const words = (text || "").split(/\s+/).filter(Boolean);

  // work out which line each word sits on, so the delays run line by line
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      let line = -1, top = null, k = 0;
      [...el.children].forEach((w) => {
        if (top === null || Math.abs(w.offsetTop - top) > 4) { line += 1; top = w.offsetTop; k = 0; }
        w.style.setProperty("--d", (line * 0.42 + k * 0.055).toFixed(3) + "s");
        k += 1;
      });
    };
    place();
    window.addEventListener("resize", place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [text]);

  return (
    <Tag ref={ref} className={"linetype " + (on ? "on " : "") + className} aria-label={text}>
      {words.map((w, i) => <span key={i} aria-hidden="true">{w} </span>)}
    </Tag>
  );
}

export default LineType;
