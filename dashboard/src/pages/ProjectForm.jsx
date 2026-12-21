import { useEffect, useMemo, useState } from "react";
import { supabase, mediaUrl } from "../supabase";
import { useToast } from "../components/Toast";
import { validate, toRow, dbMessage, slugify } from "../lib/form";
import { checkFile, uploadMedia, removeMedia } from "../lib/upload";
import Modal from "../components/Modal";
import Field from "../components/Field";
import Icon from "../components/Icons";

export const STATUS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

// add / edit one project: details, category, technologies, links and pictures
function ProjectForm({ project, cats, tools, defaultCat, nextOrder, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !project.id;
  const [values, setValues] = useState(() => isNew
    ? { title: "", slug: "", category_id: defaultCat || "", status: "draft", is_featured: false, short_description: "", description: "", client_name: "", project_date: "", project_url: "", prototype_url: "", sort_order: nextOrder, tools: [], alt: "" }
    : {
      title: project.title, slug: project.slug, category_id: project.category_id, status: project.status, is_featured: project.is_featured,
      short_description: project.short_description || "", description: project.description || "", client_name: project.client_name || "",
      project_date: project.project_date || "", project_url: project.project_url || "", prototype_url: project.prototype_url || "",
      sort_order: project.sort_order, tools: (project.project_tools || []).map((t) => t.tool_id), alt: (project.thumb && project.thumb.alt_text) || "",
    });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState("");
  // pictures
  const [cover] = useState(project.thumb || null); // what's saved now
  const [coverFile, setCoverFile] = useState(null); // new file picked
  const [coverGone, setCoverGone] = useState(false);
  const [gallery] = useState(() => (project.project_images || []).filter((i) => i.media).sort((a, b) => a.sort_order - b.sort_order));
  const [galleryGone, setGalleryGone] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [fileError, setFileError] = useState("");

  const coverPreview = useMemo(() => (coverFile ? URL.createObjectURL(coverFile) : null), [coverFile]);
  const newPreviews = useMemo(() => newFiles.map((f) => ({ f, url: URL.createObjectURL(f) })), [newFiles]);
  useEffect(() => () => { coverPreview && URL.revokeObjectURL(coverPreview); }, [coverPreview]);
  useEffect(() => () => newPreviews.forEach((p) => URL.revokeObjectURL(p.url)), [newPreviews]);

  const hasCover = !!coverFile || (!!cover && !coverGone);

  const fields = [
    { name: "title", label: "Project title", required: true, min: 2, max: 150, placeholder: "GoVenture travel app" },
    { name: "slug", label: "Link name (slug)", type: "slug", required: true, max: 80, help: "Its page: /project/" + (values.slug || "your-slug") },
    { name: "category_id", label: "Category", type: "select", required: true, options: cats.map((c) => ({ value: c.id, label: c.name + (c.is_active ? "" : " (hidden)") })) },
    { name: "status", label: "Status", type: "select", required: true, options: STATUS, help: "Only published projects show on the website.",
      check: (v) => (v === "published" && !hasCover ? "Add a cover image before publishing." : null) },
    { name: "short_description", label: "Short description", type: "textarea", required: true, min: 10, max: 300, rows: 2, help: "Shown on the project card and at the top of its page." },
    { name: "description", label: "Full description", type: "textarea", max: 5000, rows: 6 },
    { name: "client_name", label: "Client", max: 120, placeholder: "Personal / university / client name" },
    { name: "project_date", label: "Date", type: "date" },
    { name: "project_url", label: "Live link", type: "url", placeholder: "https://…" },
    { name: "prototype_url", label: "Prototype link", type: "url", placeholder: "https://figma.com/proto/…" },
    { name: "tools", label: "Technologies used", type: "chips", virtual: true, options: tools.map((t) => ({ value: t.id, label: t.name })) },
    { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 9999, required: true },
    { name: "is_featured", label: "Featured project", type: "checkbox", help: "Mark your best work." },
    { name: "alt", label: "Cover image description (alt text)", virtual: true, max: 200, full: true, help: "Describe the picture for screen readers." },
  ];

  const change = (name, value) => {
    setValues((v) => {
      const next = { ...v, [name]: value };
      if (name === "title" && !slugTouched) next.slug = slugify(value);
      return next;
    });
    if (name === "slug") setSlugTouched(true);
    setErrors((e) => ({ ...e, [name]: undefined, ...(name === "title" && !slugTouched ? { slug: undefined } : {}) }));
  };

  const pickCover = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const err = checkFile(file) || (!/^image\//.test(file.type) ? "The cover has to be an image." : null);
    if (err) { setFileError(err); return; }
    setFileError(""); setCoverFile(file); setErrors((x) => ({ ...x, status: undefined }));
  };
  const pickGallery = (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    const bad = files.map(checkFile).find(Boolean);
    if (bad) { setFileError(bad); return; }
    if (gallery.length + newFiles.length + files.length > 20) { setFileError("A project can have up to 20 extra pictures."); return; }
    setFileError(""); setNewFiles((n) => [...n, ...files]);
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate(fields, values);
    if (!errs.slug && values.slug) {
      const { data } = await supabase.from("projects").select("id").eq("slug", values.slug.trim()).neq("id", project.id || "00000000-0000-0000-0000-000000000000").limit(1);
      if (data && data.length) errs.slug = "Another project already uses this link name.";
    }
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Fix the highlighted fields first.", "error"); return; }

    const folderCat = cats.find((c) => c.id === values.category_id);
    const row = { ...toRow(fields, values), is_placeholder: false };
    try {
      // 1. the project itself
      setSaving("Saving project…");
      let id = project.id;
      if (isNew) {
        const { data, error } = await supabase.from("projects").insert(row).select("id").single();
        if (error) throw error;
        id = data.id;
      } else {
        const { error } = await supabase.from("projects").update(row).eq("id", id);
        if (error) throw error;
      }
      const folder = `projects/${folderCat.storage_folder}/${values.slug.trim()}`;

      // 2. cover image
      const oldCover = project.thumb;
      if (coverFile) {
        setSaving("Uploading cover…");
        const m = await uploadMedia(coverFile, folder, values.alt.trim());
        const { error } = await supabase.from("projects").update({ thumbnail_media_id: m.id }).eq("id", id);
        if (error) throw error;
        if (oldCover) await removeMedia([oldCover]);
      } else if (coverGone && oldCover) {
        const { error } = await supabase.from("projects").update({ thumbnail_media_id: null }).eq("id", id);
        if (error) throw error;
        await removeMedia([oldCover]);
      } else if (cover && (cover.alt_text || "") !== values.alt.trim()) {
        await supabase.from("media").update({ alt_text: values.alt.trim() || null }).eq("id", cover.id);
      }

      // 3. technologies: replace the links with what's picked now
      setSaving("Saving technologies…");
      const before = (project.project_tools || []).map((t) => t.tool_id);
      const add = values.tools.filter((t) => !before.includes(t));
      const drop = before.filter((t) => !values.tools.includes(t));
      if (drop.length) {
        const { error } = await supabase.from("project_tools").delete().eq("project_id", id).in("tool_id", drop);
        if (error) throw error;
      }
      if (add.length) {
        const { error } = await supabase.from("project_tools").insert(add.map((tool_id) => ({ project_id: id, tool_id, sort_order: values.tools.indexOf(tool_id) })));
        if (error) throw error;
      }

      // 4. extra pictures
      if (galleryGone.length) {
        setSaving("Removing pictures…");
        const gone = (project.project_images || []).filter((i) => galleryGone.includes(i.id));
        const { error } = await supabase.from("project_images").delete().in("id", galleryGone);
        if (error) throw error;
        await removeMedia(gone.map((i) => i.media));
      }
      let order = gallery.reduce((m, g) => Math.max(m, g.sort_order || 0), 0);
      for (let i = 0; i < newFiles.length; i++) {
        setSaving(`Uploading picture ${i + 1} of ${newFiles.length}…`);
        const m = await uploadMedia(newFiles[i], folder, values.title.trim());
        const { error } = await supabase.from("project_images").insert({ project_id: id, media_id: m.id, image_role: "gallery", sort_order: ++order });
        if (error) throw error;
      }

      setSaving("");
      toast(isNew ? "Project added." + (values.status === "published" ? " It's live on the portfolio." : "") : "Project saved.");
      onSaved();
    } catch (err) {
      setSaving("");
      toast(dbMessage(err, "project"), "error");
    }
  };

  const busy = !!saving;
  const get = (n) => fields.find((f) => f.name === n);
  const fieldEl = (n) => <Field key={n} f={get(n)} value={values[n]} error={errors[n]} onChange={change} />;

  return (
    <Modal title={isNew ? "New project" : "Edit project"} tag="Projects" onClose={onClose} busy={busy} wide>
      <form className="drawerform" onSubmit={save} noValidate>
        <div className="formgrid">
          <span className="label formsection">Basics</span>
          {["title", "slug", "category_id", "status", "short_description"].map(fieldEl)}

          <span className="label formsection">Cover image</span>
          <div className="field full">
            <div className={"coverbox" + (errors.status && !hasCover ? " bad" : "")}>
              {hasCover ? (
                <img src={coverPreview || mediaUrl(cover)} alt="" />
              ) : (
                <div className="coverempty"><Icon name="image" /><span>No cover yet</span></div>
              )}
              <div className="coverbtns">
                <label className="btn small">
                  {hasCover ? "Replace" : "Upload image"}
                  <input type="file" accept="image/*" onChange={pickCover} disabled={busy} hidden />
                </label>
                {hasCover && <button type="button" className="btn small ghost" disabled={busy}
                  onClick={() => { if (coverFile) setCoverFile(null); else setCoverGone(true); }}>Remove</button>}
              </div>
            </div>
            <p className="fieldhelp">JPG, PNG or WEBP, up to 10 MB. It shows on the cards and at the top of the project page.</p>
          </div>
          {fieldEl("alt")}

          <span className="label formsection">Details</span>
          {["description", "client_name", "project_date", "tools"].map(fieldEl)}

          <span className="label formsection">Links</span>
          {["project_url", "prototype_url"].map(fieldEl)}

          <span className="label formsection">More pictures</span>
          <div className="field full">
            <div className="gallerygrid">
              {gallery.filter((g) => !galleryGone.includes(g.id)).map((g) => (
                <figure key={g.id} className="galleryitem">
                  {/^video\//.test(g.media.mime_type || "") ? <video src={mediaUrl(g.media)} muted /> : <img src={mediaUrl(g.media)} alt="" />}
                  <button type="button" className="galleryx" aria-label="Remove picture" onClick={() => setGalleryGone((x) => [...x, g.id])} disabled={busy}>×</button>
                </figure>
              ))}
              {newPreviews.map((p, i) => (
                <figure key={p.url} className="galleryitem new">
                  {/^video\//.test(p.f.type) ? <video src={p.url} muted /> : <img src={p.url} alt="" />}
                  <span className="label newtag">New</span>
                  <button type="button" className="galleryx" aria-label="Remove picture" onClick={() => setNewFiles((n) => n.filter((_, j) => j !== i))} disabled={busy}>×</button>
                </figure>
              ))}
              <label className="galleryadd">
                <span className="plus">+</span><span className="label">Add</span>
                <input type="file" accept="image/*,video/mp4,video/webm" multiple onChange={pickGallery} disabled={busy} hidden />
              </label>
            </div>
            {fileError ? <p className="fielderr" role="alert">{fileError}</p> : <p className="fieldhelp">Shown on the project page under the cover. Up to 20 pictures or short MP4 videos.</p>}
          </div>

          <span className="label formsection">Display</span>
          {["sort_order", "is_featured"].map(fieldEl)}
        </div>

        <div className="formfoot">
          {busy && <span className="label savingtxt">{saving}</span>}
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? <><span className="spin" /> Saving…</> : isNew ? "Add project" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ProjectForm;
