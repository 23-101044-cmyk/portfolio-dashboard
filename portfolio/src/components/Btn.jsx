import { useGoTo } from "./PageTransition";
import "./Btn.css";

export function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 13 13 3M5 3h8v8" />
    </svg>
  );
}

// violet pill button, the text rolls up on hover
function Btn({ to, label, page, className = "" }) {
  const goTo = useGoTo();
  return (
    <a className={"btn " + className} href={to} onClick={(e) => { e.preventDefault(); goTo(to, page || label); }}>
      <span className="btnroll">
        <span><span>{label}</span><span aria-hidden="true">{label}</span></span>
      </span>
      <Arrow />
    </a>
  );
}

export default Btn;
