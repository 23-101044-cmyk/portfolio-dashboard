import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase, mediaUrl, SITE } from "../supabase";
import { useAuth } from "../hooks/useAuth";
import { dbMessage, fmtDate } from "../lib/form";
import Icon from "../components/Icons";
import "../components/CrudPage.css";
import "./Overview.css";

const count = (table, build) => {
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  if (build) q = build(q);
  return q;
};

// first page after logging in: numbers, latest work, shortcuts
function Overview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [byCat, setByCat] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await Promise.all([
        count("projects", (q) => q.eq("status", "published")),
        count("projects", (q) => q.eq("status", "draft")),
        count("categories"),
        count("categories", (q) => q.eq("is_active", true)),
        count("skills"),
        count("services", (q) => q.eq("is_placeholder", false)),
        count("education", (q) => q.eq("is_placeholder", false)),
        count("tools"),
        count("contact_messages", (q) => q.eq("status", "new")),
        supabase.from("projects").select("id,title,slug,status,updated_at,thumb:media!projects_thumbnail_media_id_fkey(bucket_id,storage_path,mime_type)").order("updated_at", { ascending: false }).limit(5),
        supabase.from("categories").select("id,name,projects(count)").order("sort_order"),
      ]);
      if (!alive) return;
      const bad = res.find((r) => r.error);
      if (bad) { setError(dbMessage(bad.error)); return; }
      const n = res.map((r) => r.count || 0);
      setStats({ published: n[0], drafts: n[1], categories: n[2], activeCats: n[3], skills: n[4], services: n[5], education: n[6], tools: n[7], messages: n[8] });
      setRecent(res[9].data);
      setByCat(res[10].data.map((c) => ({ id: c.id, name: c.name, n: c.projects[0] ? c.projects[0].count : 0 })).sort((a, b) => b.n - a.n));
    })();
    return () => { alive = false; };
  }, []);

  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const max = Math.max(1, ...byCat.map((c) => c.n));

  const cards = stats && [
    { to: "/projects?status=published", label: "Published projects", value: stats.published, note: `${stats.drafts} draft${stats.drafts === 1 ? "" : "s"}`, tone: "violet" },
    { to: "/categories", label: "Categories", value: stats.categories, note: `${stats.activeCats} live on the site`, tone: "lilac" },
    { to: "/skills", label: "Skills", value: stats.skills, note: "on the About page", tone: "lime" },
    { to: "/services", label: "Services", value: stats.services, note: "real (not samples)", tone: "peach" },
    { to: "/education", label: "Education", value: stats.education, note: "entries", tone: "pink" },
    { to: "/messages", label: "New messages", value: stats.messages, note: `${stats.tools} technologies listed`, tone: "navy" },
  ];

  return (
    <>
      <header className="pagehead hellohead">
        <div>
          <span className="script hello">{hello},</span>
          <h1 className="title">Fayrouz <span className="serif acc">dashboard</span></h1>
          <p className="sub pagetext">Signed in as {user && user.email}. Everything you change here updates the live portfolio.</p>
        </div>
        <div className="pageactions">
          <Link className="btn" to="/projects"><span className="plus">+</span> New project</Link>
          <a className="btn ghost" href={SITE} target="_blank" rel="noreferrer">Open portfolio ↗</a>
        </div>
      </header>

      {error && <div className="emptybox bad panel"><p><b>Couldn't load the numbers.</b> {error}</p></div>}

      <section className="statgrid" aria-label="Quick numbers">
        {(cards || Array.from({ length: 6 }, () => null)).map((c, i) => c ? (
          <Link key={c.label} to={c.to} className={"stat " + c.tone}>
            <span className="label">{c.label}</span>
            <b className="statnum">{c.value}</b>
            <span className="statnote">{c.note} →</span>
          </Link>
        ) : <div key={i} className="stat loading" aria-hidden="true"><span className="spin" /></div>)}
      </section>

      <div className="overgrid">
        <section className="panel">
          <div className="panelhead"><h2 className="label">Recently edited</h2><Link to="/projects" className="label acc">All projects →</Link></div>
          {!stats ? <div className="skeleton"><span /><span /><span /></div> : !recent.length ? <p className="sub">No projects yet.</p> : (
            <ul className="recent">
              {recent.map((p) => (
                <li key={p.id}>
                  <span className="thumb">{p.thumb && /^image\//.test(p.thumb.mime_type || "image/") ? <img src={mediaUrl(p.thumb)} alt="" /> : <Icon name="image" />}</span>
                  <div className="cellmain"><b>{p.title}</b><small>{fmtDate(p.updated_at)}</small></div>
                  <span className={"pill " + (p.status === "published" ? "green" : p.status === "draft" ? "orange" : "")}>{p.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panelhead"><h2 className="label">Projects per category</h2><Link to="/categories" className="label acc">Categories →</Link></div>
          {!stats ? <div className="skeleton"><span /><span /><span /></div> : (
            <ul className="bars">
              {byCat.map((c) => (
                <li key={c.id}>
                  <Link to={"/projects?category=" + c.id}>
                    <span className="barname">{c.name}</span>
                    <span className="bartrack"><i style={{ width: (c.n / max) * 100 + "%" }} /></span>
                    <span className="barnum">{c.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default Overview;
