import { useEffect, useRef } from "react";
import { useData, usePageText, useThumbs } from "../hooks/useData";
import { useFrame, clamp } from "../hooks/useFrame";
import { useGoTo } from "../components/PageTransition";
import TiltText from "../components/TiltText";
import Btn from "../components/Btn";
import PhImg from "../components/PhImg";
import "./Sec4.css";

// scrolling down moves this row of cards sideways
function Sec4() {
  const { categories } = useData();
  const { txt } = usePageText("home");
  const { byCat } = useThumbs();
  const goTo = useGoTo();
  const secRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);

  // the section is as tall as the row is wide, so the scroll lasts the whole row
  useEffect(() => {
    const size = () => {
      const track = trackRef.current;
      if (!track || !secRef.current) return;
      secRef.current.style.height = track.scrollWidth - window.innerWidth + window.innerHeight + "px";
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(trackRef.current);
    window.addEventListener("resize", size);
    return () => { ro.disconnect(); window.removeEventListener("resize", size); };
  }, [categories.length]);

  useFrame(() => {
    const sec = secRef.current, track = trackRef.current;
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = clamp(-r.top / (sec.offsetHeight - window.innerHeight || 1));
    track.style.transform = `translateX(${-(track.scrollWidth - window.innerWidth) * p}px)`;
    barRef.current.style.width = p * 100 + "%";
  });

  return (
    <section className="sec4 blackband" data-t="2" ref={secRef}>
      <div className="sec4sticky">
        <div className="sec4track" ref={trackRef}>
          <div className="sec4intro">
            <h2 className="title"><TiltText text={txt("sec4", "title")} /><br /><span className="serif">{txt("sec4", "title_serif")}</span></h2>
            <p className="bodytxt">{txt("sec4", "text")}</p>
          </div>
          {categories.map((c, i) => (
            <a className="sec4card" key={c.id} href={"/work/" + c.slug} onClick={(e) => { e.preventDefault(); goTo("/work/" + c.slug, c.name); }}>
              <div className="sec4img">
                <PhImg label={c.name} color={(i % 5) + 1} src={byCat(c.id)[0] && byCat(c.id)[0].src} alt={byCat(c.id)[0] && byCat(c.id)[0].alt} />
                <PhImg label={c.name} color={((i + 3) % 5) + 1} className="alt" src={(byCat(c.id)[1] || byCat(c.id)[0] || {}).src} />
              </div>
              <div className="sec4meta label"><span>{c.name}</span><em>{c.group_label}</em></div>
            </a>
          ))}
          <div className="sec4end script">
            <p>{txt("sec4", "end")}</p>
            <Btn to="/work" label={txt("sec4", "button")} page="My work" />
          </div>
        </div>
        <div className="sec4bar" aria-hidden="true"><i ref={barRef} /></div>
      </div>
    </section>
  );
}

export default Sec4;
