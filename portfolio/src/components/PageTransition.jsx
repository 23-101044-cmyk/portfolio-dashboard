import { createContext, useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { topo } from "./TopoBg";
import { reduced, tween } from "../hooks/useFrame";
import "./PageTransition.css";

const GoContext = createContext(() => {});

// the navy topo sheet sweeps down over the page, the page changes, then it sweeps away
export function PageTransition({ children }) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [label, setLabel] = useState("");
  const [show, setShow] = useState(false);

  const goTo = (path, name) => {
    if (busy.current) return;
    if (path.startsWith("#")) {
      const el = document.querySelector(path);
      if (el) el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
      return;
    }
    busy.current = true;
    setLabel(name || "");
    const h = window.innerHeight * 1.1;
    const nogl = document.documentElement.classList.contains("nogl");
    topo.only = 1;
    topo.wave = 1;
    tween(reduced() || nogl ? 10 : 700, (p) => (topo.cover = h * p), () => {
      setShow(true);
      navigate(path);
      window.scrollTo(0, 0);
      setTimeout(() => {
        setShow(false);
        tween(reduced() || nogl ? 10 : 800, (p) => (topo.cover = h * (1 - p)), () => {
          topo.cover = 0;
          topo.wave = 0;
          topo.only = 0;
          busy.current = false;
        });
      }, 700);
    });
  };

  return (
    <GoContext.Provider value={goTo}>
      {children}
      <div className={"pagetx" + (show ? " on" : "")} aria-hidden="true">
        <b className="bigtitle">{label}</b>
      </div>
    </GoContext.Provider>
  );
}

export function useGoTo() {
  return useContext(GoContext);
}
