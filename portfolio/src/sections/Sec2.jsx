import { useRef, useState } from "react";
import { useData, usePageText, useThumbs } from "../hooks/useData";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import PhImg from "../components/PhImg";
import WorkCarousel from "../components/WorkCarousel";
import LineType from "../components/LineType";
import "./Sec2.css";

// where each photo sits in the pile: left %, top %, tilt
const PILE = [[0, 10, -8], [22, 0, 5], [42, 14, -3], [12, 32, 7], [36, 36, -6]];

function Sec2() {
  const { profile, categories } = useData();
  const { txt } = usePageText("home");
  const [lifted, setLifted] = useState(-1);
  const secRef = useRef(null);

  const { pics, byCat } = useThumbs();
  // categories that already have work come first
  const sorted = [...categories].sort((a, b) => (byCat(b.id).length > 0) - (byCat(a.id).length > 0));
  const pile = sorted.slice(0, PILE.length);

  // hovered photo lifts, the others get pushed away from it
  const push = (i, j) => {
    if (lifted < 0 || i === lifted) return "0px 0px";
    const [x0, y0] = PILE[lifted];
    const [x, y] = PILE[i];
    const dx = x - x0, dy = y - y0, m = Math.hypot(dx, dy) || 1;
    return `${((dx / m) * 48).toFixed(0)}px ${((dy / m) * 48).toFixed(0)}px`;
  };

  return (
    <section className="sec2 paperband" id="about" data-t="0" ref={secRef}>
      <div className="sec2left">
        <h2 className="title"><TiltText text={txt("sec2", "title")} /> <span className="serif">{txt("sec2", "title_serif")}</span></h2>
        <article className="sec2text">
          <LineType text={profile && profile.short_bio} />
          <Btn to="/about" label={txt("sec2", "button")} page="About me" />
        </article>
      </div>
      <div className="sec2right">
        <div className="sec2pile" onPointerLeave={() => setLifted(-1)}>
          {pile.map((c, i) => (
            <PhImg
              key={c.id}
              label={c.name}
              color={(i % 5) + 1}
              src={pics[i] && pics[i].src}
              alt={pics[i] && pics[i].alt}
              className={"sec2pic" + (lifted === i ? " lift" : "")}
              style={{ left: PILE[i][0] + "%", top: PILE[i][1] + "%", rotate: PILE[i][2] + "deg", translate: push(i), zIndex: lifted === i ? 9 : i }}
              onEnter={() => setLifted(i)}
            />
          ))}
          {pile.map((c, i) => (
            <button key={"b" + c.id} className="sec2hit" type="button" aria-label={"Lift " + c.name}
              style={{ left: PILE[i][0] + "%", top: PILE[i][1] + "%", rotate: PILE[i][2] + "deg", zIndex: 20 + i }}
              onPointerEnter={() => setLifted(i)} onFocus={() => setLifted(i)} onClick={() => setLifted(lifted === i ? -1 : i)} />
          ))}
        </div>
        <p className="label sec2hint">{txt("sec2", "hint")}</p>
      </div>
      <div className="sec2carousel">
        <WorkCarousel items={sorted.map((c) => ({ key: c.id, name: c.name, to: "/work/" + c.slug, src: byCat(c.id)[0] && byCat(c.id)[0].src, alt: byCat(c.id)[0] && byCat(c.id)[0].alt }))} />
      </div>
    </section>
  );
}

export default Sec2;
