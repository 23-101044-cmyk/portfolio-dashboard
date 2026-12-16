import { rnd } from "../hooks/useFrame";

// splits a title into letters that jump and tilt when the mouse goes over them
function TiltText({ text, className = "" }) {
  const hover = (e) => {
    const el = e.target.closest(".letter");
    if (!el) return;
    el.style.setProperty("--t", `translateY(${(-0.06 - rnd() * 0.08).toFixed(3)}em) rotate(${(rnd() * 24 - 12).toFixed(0)}deg)`);
    el.classList.add("hot");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("hot"), 650);
  };
  return (
    <span className={className} onPointerOver={hover} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true">
          {i > 0 && " "}
          <span className="word">
            {[...w].map((ch, j) => <span key={j} className="letter">{ch}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

export default TiltText;
