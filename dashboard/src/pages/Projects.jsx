import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase, mediaUrl, SITE } from "../supabase";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/Confirm";
import { dbMessage, fmtDate } from "../lib/form";
import { removeMedia } from "../lib/upload";
import PageHead from "../components/PageHead";
import Icon from "../components/Icons";
import { Skeleton } from "../components/CrudPage";
import ProjectForm, { STATUS } from "./ProjectForm";
import "../components/CrudPage.css";
import "./Projects.css";

const SELECT = "id,title,slug,category_id,status,is_featured,is_placeholder,short_description,description,client_name,project_url,prototype_url,project_date,sort_order,updated_at,thumbnail_media_id,"
  + "thumb:media!projects_thumbnail_media_id_fkey(id,bucket_id,storage_path,mime_type,alt_text),"
  + "project_tools(tool_id),project_images(id,sort_order,caption,media(id,bucket_id,storage_path,mime_type,alt_text))";


// all projects: list, filter, add, edit, delete
function Projects() {
  const toast = useToast();
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [q, setQ] = useState("");
  const cat = params.get("category") || "";
  const status = params.get("status") || "";

  const load = useCallback(async () => {
    setLoading(true);
    const [p, c, t] = await Promise.all([
      supabase.from("projects").select(SELECT).order("sort_order").order("created_at", { ascending: false }),
      supabase.from("categories").select("id,name,slug,storage_folder,is_active").order("sort_order"),
      supabase.from("tools").select("id,name,tool_group").order("sort_order"),
    ]);
    const err = p.error || c.error || t.error;
    if (err) setLoadError(dbMessage(err, "project"));
    else { setRows(p.data); setCats(c.data); setTools(t.data.filter((x) => !/placeholder/i.test(x.name))); setLoadError(""); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (!cat || r.category_id === cat) && (!status || r.status === status)
      && (!t || [r.title, r.slug, r.short_description, r.client_name].some((x) => (x || "").toLowerCase().includes(t))));
  }, [rows, q, cat, status]);

  const catName = (id) => (cats.find((c) => c.id === id) || {}).name || "—";

  const remove = async (r) => {
    const ok = await confirm({ title: `Delete “${r.title}”?`, text: "The project, its pictures and its links to technologies will be removed from the dashboard and the live portfolio. You can't undo this." });
    if (!ok) return;
    setBusyId(r.id);
    const files = [r.thumb, ...(r.project_images || []).map((i) => i.media)];
    const { error } = await supabase.from("projects").delete().eq("id", r.id);
    if (error) { setBusyId(null); toast(dbMessage(error, "project"), "error"); return; }
    await removeMedia(files);
    setBusyId(null);
    setRows((all) => all.filter((x) => x.id !== r.id));
    toast("Project deleted.");
  };

  const quickStatus = async (r, value) => {
    setBusyId(r.id);
    const { error } = await supabase.from("projects").update({ status: value, is_placeholder: false }).eq("id", r.id);
    setBusyId(null);
    if (error) { toast(dbMessage(error, "project"), "error"); return; }
    setRows((all) => all.map((x) => (x.id === r.id ? { ...x, status: value, is_placeholder: false } : x)));
    toast(value === "published" ? "Project is live on the portfolio." : `Project moved to ${value}.`);
  };

  return (
    <>
      <PageHead tag="Work" title="My" serif="projects" text="Everything in your portfolio. Published projects show on the website straight away.">
        <button type="button" className="btn" onClick={() => setEditing({})} disabled={loading || !cats.length}><span className="plus">+</span> Add project</button>
      </PageHead>

      <section className="panel">
        <div className="paneltools">
          <label className="searchbox">
            <Icon name="search" />
            <input type="search" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
          </label>
          <select className="filtersel" value={cat} onChange={(e) => setFilter("category", e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="filtersel" value={status} onChange={(e) => setFilter("status", e.target.value)} aria-label="Filter by status">
            <option value="">Any status</option>
            {STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <span className="label count">{loading ? "Loading…" : `${shown.length} of ${rows.length}`}</span>
        </div>

        {loading ? <Skeleton rows={6} /> : loadError ? (
          <div className="emptybox bad"><p><b>Couldn't load projects.</b> {loadError}</p><button className="btn small" onClick={load}>Try again</button></div>
        ) : !shown.length ? (
          <div className="emptybox">
            <span className="script">{rows.length ? "no matches" : "nothing yet"}</span>
            <p>{rows.length ? "No project matches these filters." : "Add your first project and it will show up here."}</p>
          </div>
        ) : (
          <div className="tablewrap">
            <table className="datatable">
              <thead><tr><th>Project</th><th>Category</th><th>Status</th><th>Tech</th><th>Updated</th><th className="actions"><span className="vh">Actions</span></th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className={busyId === r.id ? "busy" : ""}>
                    <td data-label="Project">
                      <div className="cellthumb">
                        <span className="thumb">{r.thumb && /^image\//.test(r.thumb.mime_type || "image/") ? <img src={mediaUrl(r.thumb)} alt="" loading="lazy" /> : <Icon name="image" />}</span>
                        <div className="cellmain">
                          <b>{r.title} {r.is_featured && <span className="star" title="Featured">★</span>}</b>
                          <small>{r.short_description || "/project/" + r.slug}</small>
                        </div>
                      </div>
                    </td>
                    <td data-label="Category">{catName(r.category_id)}</td>
                    <td data-label="Status">
                      <select className={"statussel " + r.status} value={r.status} onChange={(e) => quickStatus(r, e.target.value)} aria-label={"Status of " + r.title} disabled={busyId === r.id}>
                        {STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      {r.is_placeholder && <span className="pill orange samplepill">Sample</span>}
                    </td>
                    <td data-label="Tech" className="num">{(r.project_tools || []).length}</td>
                    <td data-label="Updated"><span className="sub">{fmtDate(r.updated_at)}</span></td>
                    <td className="actions">
                      {r.status === "published" && <a className="iconbtn" href={`${SITE}/project/${r.slug}`} target="_blank" rel="noreferrer" title="View on the website" aria-label={"View " + r.title + " on the website"}><Icon name="eye" /></a>}
                      <button type="button" className="iconbtn" title="Edit" aria-label={"Edit " + r.title} onClick={() => setEditing(r)}><Icon name="edit" /></button>
                      <button type="button" className="iconbtn del" title="Delete" aria-label={"Delete " + r.title} onClick={() => remove(r)} disabled={busyId === r.id}>
                        {busyId === r.id ? <span className="spin" /> : <Icon name="trash" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <ProjectForm project={editing} cats={cats} tools={tools} defaultCat={cat}
          nextOrder={rows.reduce((m, r) => Math.max(m, r.sort_order || 0), 0) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }} />
      )}
    </>
  );
}

export default Projects;
