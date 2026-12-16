import { useEffect, useRef } from "react";
import { usePageText } from "../hooks/useData";
import TiltText from "../components/TiltText";
import Sphere from "../components/Sphere";
import SwapWord from "../components/SwapWord";
import "./Hero.css";

function Hero() {
  const { txt, list } = usePageText("home");
  const titleRef = useRef(null);
  const title = txt("hero", "title");

  // "DIGITAL DESIGNER" always fills the width of the screen
  useEffect(() => {
    const el = titleRef.current;
    const fit = () => {
      el.style.fontSize = "100px";
      const gutter = Math.max(window.innerWidth * 0.023, 16);
      const room = window.innerWidth - gutter * 2;
      el.style.fontSize = Math.min((100 * room) / el.scrollWidth, window.innerHeight * 0.22, 300) + "px";
    };
    fit();
    window.addEventListener("resize", fit);
    document.fonts && document.fonts.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [title]);

  return (
    <section className="hero paperband" data-t="0" data-r="1">
      <Sphere />
      <div className="herotop label">
        <span>{txt("hero", "top_left")}</span>
        <span>{txt("hero", "top_right")}</span>
      </div>
      <h1 className="herotitle" aria-label={`${txt("hero", "hello")} ${title}`}>
        <span className="herohi label" aria-hidden="true">{txt("hero", "hello")}</span>
        <span className="herodd bigtitle" ref={titleRef}><TiltText text={title} /></span>
        <span className="herothat serif" aria-hidden="true">
          {txt("hero", "that")} <SwapWord words={list("hero", "swap")} />
        </span>
      </h1>
      <div className="herobottom">
        <article className="herocard">
          <span className="label">{txt("hero", "card_label")}</span>
          <span className="serif herocardtitle">{txt("hero", "card_title")}</span>
          <hr />
          <span className="label">{txt("hero", "card_sub")}</span>
        </article>
        <div className="scrollcue label"><i />Scroll</div>
      </div>
    </section>
  );
}

export default Hero;
