import { useData, usePageText, useQuery, useThumbs } from "../hooks/useData";
import { supabase } from "../supabase";
import PageHead from "../components/PageHead";
import WorkCard from "../components/WorkCard";

// every category, with how many projects are in it
function Work() {
  const { categories } = useData();
  const { txt } = usePageText("work");
  const { byCat } = useThumbs();
  const { rows } = useQuery(() => supabase.from("projects").select("category_id"), []);
  const count = (id) => (rows ? rows.filter((p) => p.category_id === id).length : null);

  return (
    <div className="pagecont">
      <PageHead title={txt("head", "title")} serif={txt("head", "title_serif")} text={txt("head", "text")} />
      <section className="paperband" data-t="0">
        <ul className="workgrid">
          {categories.map((c, i) => {
            const n = count(c.id);
            const pics = byCat(c.id);
            return (
              <li key={c.id}>
                <WorkCard to={"/work/" + c.slug} title={c.name} tag={c.group_label} script={c.short_label} color={(i % 5) + 1}
                  src={pics[0] && pics[0].src} src2={pics[1] && pics[1].src}
                  note={n === null ? "" : n === 1 ? "1 project" : `${n} projects`} />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export default Work;
