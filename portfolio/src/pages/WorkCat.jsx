import { useParams } from "react-router-dom";
import { useData, useQuery, mediaUrl } from "../hooks/useData";
import { supabase } from "../supabase";
import PageHead from "../components/PageHead";
import WorkCard from "../components/WorkCard";
import Btn from "../components/Btn";
import NotFound from "./NotFound";

// the .glb attached to a project, if it has one
const modelOf = (p) => {
  const f = (p.project_images || []).find((x) => x.media && /gltf|glb/.test(x.media.mime_type || ""));
  return f ? mediaUrl(f.media) : null;
};

// all the projects in one category
function WorkCat() {
  const { slug } = useParams();
  const { categories } = useData();
  const cat = categories.find((c) => c.slug === slug);
  const { loading, rows } = useQuery(
    () => supabase.from("projects").select("id,title,slug,short_description,sort_order,project_date,thumb:media!projects_thumbnail_media_id_fkey(bucket_id,storage_path,alt_text),project_images(media(bucket_id,storage_path,mime_type))").eq("category_id", cat ? cat.id : "").order("sort_order"),
    [cat && cat.id]
  );
  if (!cat) return <NotFound />;

  return (
    <div className="pagecont">
      <PageHead title={cat.name} serif={cat.group_label} text={cat.description}>
        <div><Btn to="/work" label="All categories" page="My work" /></div>
      </PageHead>
      <section className="paperband" data-t="0">
        {loading && <p className="loadingtxt">Loading projects…</p>}
        {!loading && rows && !rows.length && <p className="loadingtxt">No projects in this category yet.</p>}
        <ul className="workgrid">
          {(rows || []).map((p, i) => (
            <li key={p.id}>
              <WorkCard to={"/project/" + p.slug} title={p.title} note={p.short_description} script={cat.short_label} color={(i % 5) + 1}
                src={mediaUrl(p.thumb)} alt={p.thumb && p.thumb.alt_text} model={modelOf(p)} year={p.project_date ? String(p.project_date).slice(0, 4) : ""} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default WorkCat;
