import { useEffect, useState } from "react";
import { useGoTo } from "./PageTransition";
import Btn from "./Btn";
import { reduced, finePointer } from "../hooks/useFrame";
import "./Navbar.css";

const ICONS = [
  <g key="fe"><circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" strokeWidth="1.6" /><text x="22" y="27.5" textAnchor="middle" fill="currentColor" fontFamily="DM Serif Display" fontSize="16">FE</text></g>,
  <g key="pen" fill="none" stroke="currentColor"><path d="M8 36C14 14 30 14 36 36" strokeWidth="2" /><path d="M8 36 15 12M36 36 29 12" strokeWidth="1.4" /><rect x="5" y="33" width="6" height="6" strokeWidth="1.6" /><rect x="33" y="33" width="6" height="6" strokeWidth="1.6" /></g>,
  <path key="cur" d="M12 6v30l8-7 5 11 5-2-5-11h10Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  <path key="lay" d="M8 8h28v28H8ZM8 16h28M16 16v20" fill="none" stroke="currentColor" strokeWidth="2" />,
  <path key="cube" d="M22 6 36 14v16L22 38 8 30V14Z M22 22 36 14M22 22 8 14M22 22v16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  <path key="ph" d="M18 5h8a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4ZM19 9h6" fill="none" stroke="currentColor" strokeWidth="2" />,
];

export const LINKS = [
  { to: "/", label: "Home" },
  { to: "/work", label: "My work" },
  { to: "/about", label: "About me" },
  { to: "/process", label: "Process" },
  { to: "/contact", label: "Contact" },
];

function Navbar({ name }) {
  const goTo = useGoTo();
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState(0);
  const [mode, setMode] = useState("light");

  // the middle icon swaps every second
  useEffect(() => {
    if (reduced()) return;
    const id = setInterval(() => setIcon((i) => i + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const toggleMode = (e) => {
    const next = mode === "light" ? "dark" : "light";
    const apply = () => {
      document.documentElement.dataset.mode = next;
      setMode(next);
    };
    if (!document.startViewTransition || reduced()) return apply();
    const x = e.clientX || window.innerWidth - 60;
    const y = e.clientY || 30;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      )
    ).catch(() => {});
  };

  const first = name.split(" ")[0] || "";
  const rest = name.split(" ").slice(1).join(" ");

  return (
    <header>
      <div className="navleft">
        <a className="brand" href="/" onClick={(e) => { e.preventDefault(); goTo("/", "Home"); }} aria-label={name + ", home"}>
          <span className="serif">{first}</span>
          <b>{rest}</b>
        </a>
        <span className="navicon" aria-hidden="true">
          <svg viewBox="0 0 44 44" key={icon}>{ICONS[icon % ICONS.length]}</svg>
        </span>
      </div>
      <nav className="navright" aria-label="Main">
        <Btn to="/contact" label="Let's talk" page="Contact" className="navtalk" />
        <button className="modebtn" type="button" onClick={toggleMode} aria-label="Switch between light and dark mode">
          {mode === "light" ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
          )}
        </button>
        <div
          className={"cdmenu" + (open ? " open" : "")}
          onPointerEnter={() => finePointer() && setOpen(true)}
          onPointerLeave={() => finePointer() && setOpen(false)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
        >
          <button className="cdhalf left" type="button" aria-label="Menu" aria-expanded={open} aria-controls="cdlinks" onClick={() => setOpen(!open)}>
            <i className="cddisc" />
          </button>
          <ul className="cdlinks" id="cdlinks">
            {LINKS.map((l) => (
              <li key={l.to}>
                <a href={l.to} tabIndex={open ? 0 : -1} onClick={(e) => { e.preventDefault(); setOpen(false); goTo(l.to, l.label); }}>{l.label}</a>
              </li>
            ))}
          </ul>
          <span className="cdhalf right" aria-hidden="true"><i className="cddisc" /></span>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
