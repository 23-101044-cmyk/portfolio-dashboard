import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { reduced } from "../hooks/useFrame";

// the word after "that" keeps changing: letters drop out, new ones rise in
function SwapWord({ words }) {
  const [index, setIndex] = useState(0);
  const [first, setFirst] = useState(true);
  const boxRef = useRef(null);
  const liveRef = useRef(null);

  useEffect(() => {
    if (!words.length || reduced()) return;
    const id = setInterval(() => { setFirst(false); setIndex((i) => i + 1); }, 2200);
    return () => clearInterval(id);
  }, [words.length]);

  // the box grows or shrinks to fit the new word
  useLayoutEffect(() => {
    const fit = () => { if (liveRef.current && boxRef.current) boxRef.current.style.width = liveRef.current.offsetWidth + "px"; };
    fit();
    document.fonts && document.fonts.ready.then(fit);
  }, [index, words]);

  if (!words.length) return null;
  const now = words[index % words.length];
  const before = index > 0 ? words[(index - 1) % words.length] : null;
  return (
    <span className="swapbox" ref={boxRef}>
      {before && (
        <span className="swapword out" key={"o" + index}>
          {[...before].map((c, i) => <i key={i} style={{ "--d": i * 0.025 + "s" }}>{c}</i>)}
        </span>
      )}
      <span className="swapword" key={"n" + index} ref={liveRef}>
        {[...now].map((c, i) => <i key={i} style={{ "--d": ((first ? 0.9 : 0.18) + i * 0.035).toFixed(3) + "s" }}>{c}</i>)}
      </span>
    </span>
  );
}

export default SwapWord;
