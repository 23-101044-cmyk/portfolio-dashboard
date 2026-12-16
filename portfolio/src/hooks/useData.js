import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabase";

const DataContext = createContext(null);

// loads the content every page shares, once
export function DataProvider({ children }) {
  const [data, setData] = useState({ ready: false, error: null, content: [], profile: null, categories: [], tools: [], contacts: [], work: [] });

  useEffect(() => {
    async function load() {
      const [content, profile, categories, tools, contacts, work] = await Promise.all([
        supabase.from("page_content").select("page,section,content_key,content,sort_order").order("sort_order"),
        supabase.from("profile").select("full_name,headline,short_bio,long_bio").eq("id", 1).single(),
        supabase.from("categories").select("id,name,slug,description,group_label,short_label,sort_order").eq("is_active", true).order("sort_order"),
        supabase.from("tools").select("id,name,tool_group,sort_order").order("sort_order"),
        supabase.from("contact_methods").select("id,method_type,label,value,sort_order").order("sort_order"),
        supabase.from("projects").select("id,title,slug,category_id,sort_order,thumb:media!projects_thumbnail_media_id_fkey(bucket_id,storage_path,alt_text)").order("sort_order"),
      ]);
      const failed = [content, profile, categories, tools, contacts].find((r) => r.error);
      setData({
        ready: true,
        error: failed ? failed.error.message : null,
        content: content.data || [],
        profile: profile.data,
        categories: categories.data || [],
        tools: (tools.data || []).filter((t) => !/placeholder/i.test(t.name)),
        contacts: contacts.data || [],
        work: work.data || [],
      });
    }
    load();
  }, []);

  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

// text for one page/section/key, e.g. txt("home", "hero", "title")
export function usePageText(page) {
  const { content } = useData();
  const rows = content.filter((r) => r.page === page);
  const txt = (section, key) => {
    const row = rows.find((r) => r.section === section && r.content_key === key);
    return row ? row.content : "";
  };
  const list = (section, key) => rows.filter((r) => r.section === section && r.content_key === key).map((r) => r.content);
  return { txt, list };
}

// fetches extra rows for one page (projects, skills...)
export function useQuery(run, deps) {
  const [state, setState] = useState({ loading: true, rows: null, error: null });
  useEffect(() => {
    let alive = true;
    setState({ loading: true, rows: null, error: null });
    run().then(({ data, error }) => {
      if (alive) setState({ loading: false, rows: data, error: error ? error.message : null });
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

// address of a picture or file saved in the media table
// "site" files live in the website's own public folder, the rest in Supabase Storage
export function mediaUrl(m) {
  if (!m || !m.storage_path) return "";
  if (m.bucket_id === "site") return process.env.PUBLIC_URL + "/" + m.storage_path;
  return supabase.storage.from(m.bucket_id).getPublicUrl(m.storage_path).data.publicUrl;
}

// thumbnails of the real projects: all of them, or one category's
export function useThumbs() {
  const { work } = useData();
  const pics = work.filter((p) => p.thumb).map((p) => ({ src: mediaUrl(p.thumb), alt: p.thumb.alt_text || p.title, category: p.category_id }));
  const byCat = (id) => pics.filter((p) => p.category === id);
  return { pics, byCat };
}
