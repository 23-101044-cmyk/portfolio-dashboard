import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useData, useQuery, mediaUrl } from "../hooks/useData";
import { supabase } from "../supabase";
import PageHead from "../components/PageHead";
import PhImg from "../components/PhImg";
import Btn from "../components/Btn";
import ModelViewer from "../components/ModelViewer";
import { mountModel } from "../lib/model3d";
import { reduced } from "../hooks/useFrame";
import NotFound from "./NotFound";
import "./Project.css";

// one project: its details, goals and the tools used
function Project() {
  const { slug } = useParams();
  const { categories } = useData();
  const { loading, rows } = useQuery(
    () => supabase.from("projects")
      .select("id,title,short_description,description,design_concept,outcome,client_name,project_url,prototype_url,project_date,category_id,project_objectives(objective,sort_order),project_tools(tools(name)),thumb:media!projects_thumbnail_media_id_fkey(bucket_id,storage_path,alt_text),project_images(caption,image_role,sort_order,media(bucket_id,storage_path,mime_type,alt_text))")
      .eq("slug", slug).limit(1),
    [slug]
  );
  if (loading) return <div className="pagecont"><p className="loadingtxt pagehead">Loading…</p></div>;
  const p = rows && rows[0];
  if (!p) return <NotFound />;
  const cat = categories.find((c) => c.id === p.category_id);
  const goals = (p.project_objectives || []).sort((a, b) => a.sort_order - b.sort_order);
  const tools = (p.project_tools || []).map((t) => t.tools && t.tools.name).filter(Boolean);
  const files = (p.project_images || []).sort((a, b) => a.sort_order - b.sort_order).filter((f) => f.media);
  const model = files.find((f) => /gltf|glb/.test(f.media.mime_type || ""));
  const videos = files.filter((f) => /^video\//.test(f.media.mime_type || ""));
  const pics = files.filter((f) => /^image\//.test(f.media.mime_type || ""));
  const cover = mediaUrl(p.thumb);
  const facts = [["Category", cat && cat.name], ["Client", p.client_name], ["Date", p.project_date], ["Tools", tools.join(", ")]].filter((f) => f[1]);
  if (model) return <ModelStage p={p} cat={cat} facts={facts} src={mediaUrl(model.media)} cover={cover} videos={videos} />;

  return (
    <div className="pagecont">
      <PageHead title={p.title} serif={cat ? cat.group_label : ""} text={p.short_description}>
        {cat && <div><Btn to={"/work/" + cat.slug} label={"Back to " + cat.name} page={cat.name} /></div>}
      </PageHead>
      <section className="projmain paperband" data-t="0">
        <div className="projcover">
          {model
            ? <ModelViewer src={mediaUrl(model.media)} poster={cover} alt={model.media.alt_text || p.title} />
            : <PhImg label={p.title} color={2} src={cover} alt={p.thumb && p.thumb.alt_text} />}
          {videos.map((v, i) => (
            <figure className="projmedia" key={"v" + i}>
              <video src={mediaUrl(v.media)} poster={cover} autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} muted loop playsInline controls />
              {v.caption && <figcaption className="label">{v.caption}</figcaption>}
            </figure>
          ))}
          {pics.map((g, i) => (
            <figure className="projmedia" key={"g" + i}>
              <img src={mediaUrl(g.media)} alt={g.media.alt_text || g.caption || p.title} loading="lazy" />
              {g.caption && <figcaption className="label">{g.caption}</figcaption>}
            </figure>
          ))}
        </div>
        <div className="projinfo">
          <ul className="projfacts">
            {facts.map(([k, v]) => <li key={k}><span className="label">{k}</span><span>{v}</span></li>)}
          </ul>
          {p.description && <article><h2 className="label">About the project</h2><p>{p.description}</p></article>}
          {p.design_concept && <article><h2 className="label">Design concept</h2><p>{p.design_concept}</p></article>}
          {goals.length > 0 && (
            <article><h2 className="label">Goals</h2><ul className="projgoals">{goals.map((g, i) => <li key={i}>{g.objective}</li>)}</ul></article>
          )}
          {p.outcome && <article><h2 className="label">Outcome</h2><p>{p.outcome}</p></article>}
          {p.project_url && <a className="projlink" href={p.project_url} target="_blank" rel="noreferrer">Visit the project ↗</a>}
          {p.prototype_url && <a className="projlink" href={p.prototype_url} target="_blank" rel="noreferrer">Open the prototype ↗</a>}
        </div>
      </section>
    </div>
  );
}

// 3D projects: one full-screen section with the model turning behind the text; no footer
function ModelStage({ p, cat, facts, src, cover, videos }) {
  const boxRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.body.classList.add("stagepage");
    return () => document.body.classList.remove("stagepage");
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    setReady(false);
    return mountModel(box, src, { interactive: true, zoom: false, fill: 0.78, spin: !reduced(), speed: 1.1, onReady: () => setReady(true) });
  }, [src]);

  return (
    <section className={"projstage" + (ready ? " ready" : "")}>
      <div className="stagebg" ref={boxRef} aria-label={p.title + " 3D model"} />
      {cover && <img className="stageposter" src={cover} alt="" aria-hidden="true" />}
      <div className="stagetext">
        <h1 className="bigtitle">{p.title} {cat && <span className="serif acc">{cat.group_label}</span>}</h1>
        {p.short_description && <p className="bodytxt">{p.short_description}</p>}
        {cat && <div><Btn to={"/work/" + cat.slug} label={"Back to " + cat.name} page={cat.name} /></div>}
      </div>
      <div className="stageside">
        {videos.slice(0, 1).map((v, i) => (
          <video key={i} className="stagevideo" src={mediaUrl(v.media)} poster={cover} autoPlay={!reduced()} muted loop playsInline />
        ))}
        <ul className="projfacts">
          {facts.map(([k, v]) => <li key={k}><span className="label">{k}</span><span>{v}</span></li>)}
        </ul>
      </div>
      <p className="label stagehint">{ready ? "Drag to turn" : "Loading 3D model…"}</p>
    </section>
  );
}

export default Project;
