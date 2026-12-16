import { useRef } from "react";
import { useData, usePageText, useQuery, useThumbs } from "../hooks/useData";
import { supabase } from "../supabase";
import PageHead from "../components/PageHead";
import AboutFloat, { AboutDock } from "../components/AboutFloat";
import Btn from "../components/Btn";
import "./About.css";

function About() {
  const { profile, tools, categories } = useData();
  const { byCat } = useThumbs();
  const dockRef = useRef(null);
  // one slide per category: its first picture, or an empty frame until work is added
  const slides = categories.map((c) => ({ name: c.name, src: (byCat(c.id)[0] || {}).src }));
  const { txt } = usePageText("about");
  const skills = useQuery(() => supabase.from("skills").select("id,name,skill_group").order("sort_order"), []);
  const services = useQuery(() => supabase.from("services").select("id,title,short_description").order("sort_order"), []);
  const education = useQuery(() => supabase.from("education").select("id,institution,qualification,field_of_study,start_date,end_date,is_current").order("sort_order"), []);

  return (
    <div className="pagecont">
      <PageHead title={txt("head", "title")} serif={txt("head", "title_serif")} />
      <section className="aboutsec1 paperband" data-t="0">
        <AboutFloat photo="/images/fayrouz.jpg" slides={slides} dockRef={dockRef} alt={profile ? "Photo of " + profile.full_name : "Photo of Fayrouz"} />
        <article className="aboutbio">
          <p className="label">{profile && profile.headline}</p>
          <p className="aboutbiotxt">{profile && profile.long_bio}</p>
          <Btn to="/contact" label="Let's talk" page="Contact" />
        </article>
      </section>

      <section className="aboutsec2 navyband" data-t="1">
        <div className="aboutsec2main">
          <h2 className="title">{txt("skills", "title")}</h2>
          <ul className="aboutchips">
            {(skills.rows || []).map((s) => <li key={s.id}>{s.name}</li>)}
          </ul>
        </div>
        <AboutDock dockRef={dockRef} />
      </section>

      <section className="aboutsec3 paperband" data-t="0">
        <h2 className="title">{txt("services", "title")}</h2>
        <ul className="aboutlist">
          {(services.rows || []).map((s, i) => (
            <li key={s.id}>
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.short_description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="aboutsec4 paperband" data-t="0">
        <div>
          <h2 className="title">{txt("tools", "title")}</h2>
          <ul className="aboutchips light">{tools.map((t) => <li key={t.id}>{t.name}</li>)}</ul>
        </div>
        <div>
          <h2 className="title">{txt("education", "title")}</h2>
          <ul className="aboutedu">
            {(education.rows || []).map((e) => (
              <li key={e.id}>
                <h3>{e.qualification}{e.field_of_study ? ", " + e.field_of_study : ""}</h3>
                <p>{e.institution}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default About;
