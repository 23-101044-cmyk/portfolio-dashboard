import { useRef } from "react";
import { useData, usePageText, useThumbs } from "../hooks/useData";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import DragPile from "../components/DragPile";
import WorkCarousel from "../components/WorkCarousel";
import LineType from "../components/LineType";
import "./Sec2.css";

// where each photo sits in the pile: left %, top %, tilt
const PILE = [[0, 10, -8], [22, 0, 5], [42, 14, -3], [12, 32, 7], [36, 36, -6]];

function Sec2() {
  const { profile, categories } = useData();
  const { txt } = usePageText("home");
  const secRef = useRef(null);

  const { pics, byCat } = useThumbs();
  // categories that already have work come first
  const sorted = [...categories].sort((a, b) => (byCat(b.id).length > 0) - (byCat(a.id).length > 0));
  const pile = sorted.slice(0, PILE.length);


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
        <DragPile hint="Grab a photo and drop it anywhere on the page" homes={PILE}
          items={pile.map((c, i) => ({ key: c.id, label: c.name, color: (i % 5) + 1, src: pics[i] && pics[i].src, alt: pics[i] && pics[i].alt }))} />
      </div>
      <div className="sec2carousel">
        <WorkCarousel items={sorted.map((c) => ({ key: c.id, name: c.name, to: "/work/" + c.slug, src: byCat(c.id)[0] && byCat(c.id)[0].src, alt: byCat(c.id)[0] && byCat(c.id)[0].alt }))} />
      </div>
    </section>
  );
}

export default Sec2;
