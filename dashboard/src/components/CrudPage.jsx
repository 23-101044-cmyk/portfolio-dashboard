import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import { useToast } from "./Toast";
import { useConfirm } from "./Confirm";
import { validate, toRow, dbMessage, slugify } from "../lib/form";
import PageHead from "./PageHead";
import Modal from "./Modal";
import Field from "./Field";
import Icon from "./Icons";
import "./CrudPage.css";

// list + add / edit / delete for one table. Each section page just describes its fields and columns.
function CrudPage({ table, what, head, select = "*", order = ["sort_order", true], fields, columns, blank, prepare, blockDelete, searchKeys = [], filters, afterChange, deleteText }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, row = edit
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");

  const [orderCol, orderAsc] = order;
  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table).select(select).order(orderCol, { ascending: orderAsc });
    if (error) setLoadError(dbMessage(error, what));
    else { setRows(data || []); setLoadError(""); }
    setLoading(false);
  }, [table, select, orderCol, orderAsc, what]);

  useEffect(() => { load(); }, [load]);

  const formFields = typeof fields === "function" ? fields(values, editing) : fields;

  const open = (row) => {
    setErrors({});
    if (row) {
      const v = {};
      formFields.forEach((f) => { v[f.name] = row[f.name] ?? (f.type === "checkbox" ? false : ""); });
      const slugF = formFields.find((f) => f.type === "slug");
      setValues({ ...v, __slugTouched: !slugF || !!v[slugF.name] });
      setEditing(row);
    } else {
      const next = (rows.reduce((m, r) => Math.max(m, r.sort_order || 0), 0) || 0) + 1;
      setValues({ ...(typeof blank === "function" ? blank() : blank), sort_order: next, __slugTouched: false });
      setEditing({});
    }
  };
  const close = () => !saving && setEditing(null);

  const change = (name, value) => {
    setValues((v) => {
      const next = { ...v, [name]: value };
      // fill the slug from the title until it's edited by hand
      const slugField = formFields.find((f) => f.type === "slug" && f.from === name);
      if (slugField && !v.__slugTouched) next[slugField.name] = slugify(value);
      if (formFields.find((f) => f.name === name && f.type === "slug")) next.__slugTouched = true;
      return next;
    });
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate(formFields, values);
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Fix the highlighted fields first.", "error"); return; }
    setSaving(true);
    const isNew = !editing.id;
    let row = toRow(formFields, values);
    if (prepare) row = prepare(row, values, isNew, editing);
    const res = isNew
      ? await supabase.from(table).insert(row).select().single()
      : await supabase.from(table).update(row).eq("id", editing.id).select().single();
    setSaving(false);
    if (res.error) { toast(dbMessage(res.error, what), "error"); return; }
    toast(isNew ? `New ${what} added.` : `${cap(what)} saved.`);
    setEditing(null);
    await load();
    afterChange && afterChange();
  };

  const remove = async (row) => {
    const blocked = blockDelete && blockDelete(row);
    if (blocked) { toast(blocked, "error"); return; }
    const name = row.name || row.title || row.institution || what;
    const ok = await confirm({ title: `Delete “${name}”?`, text: deleteText ? deleteText(row) : `This removes it from the dashboard and the live portfolio. You can't undo this.` });
    if (!ok) return;
    setBusyId(row.id);
    const { error } = await supabase.from(table).delete().eq("id", row.id);
    setBusyId(null);
    if (error) { toast(dbMessage(error, what), "error"); return; }
    toast(`${cap(what)} deleted.`);
    setRows((r) => r.filter((x) => x.id !== row.id));
    afterChange && afterChange();
  };

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (!t || searchKeys.some((k) => String(r[k] || "").toLowerCase().includes(t)))
      && (!filter || !filters || filters.test(r, filter)));
  }, [rows, q, filter, filters, searchKeys]);

  return (
    <>
      <PageHead {...head}>
        <button type="button" className="btn" onClick={() => open(null)}><span className="plus">+</span> Add {what}</button>
      </PageHead>

      <section className="panel">
        <div className="paneltools">
          {searchKeys.length > 0 && (
            <label className="searchbox">
              <Icon name="search" />
              <input type="search" placeholder={`Search ${head.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            </label>
          )}
          {filters && (
            <select className="filtersel" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
              <option value="">{filters.all}</option>
              {filters.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          )}
          <span className="label count">{loading ? "Loading…" : `${shown.length} of ${rows.length}`}</span>
        </div>

        {loading ? <Skeleton /> : loadError ? (
          <div className="emptybox bad"><p><b>Couldn't load this list.</b> {loadError}</p><button className="btn small" onClick={load}>Try again</button></div>
        ) : !shown.length ? (
          <div className="emptybox">
            <span className="script">{rows.length ? "no matches" : "nothing yet"}</span>
            <p>{rows.length ? "Nothing matches your search." : `Add your first ${what} and it will show up here.`}</p>
            {!rows.length && <button className="btn small" onClick={() => open(null)}>Add {what}</button>}
          </div>
        ) : (
          <div className="tablewrap">
            <table className="datatable">
              <thead><tr>{columns.map((c) => <th key={c.label} className={c.className}>{c.label}</th>)}<th className="actions"><span className="vh">Actions</span></th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className={busyId === r.id ? "busy" : ""}>
                    {columns.map((c) => <td key={c.label} data-label={c.label} className={c.className}>{c.render(r)}</td>)}
                    <td className="actions">
                      <button type="button" className="iconbtn" aria-label={"Edit " + (r.name || r.title || what)} title="Edit" onClick={() => open(r)}><Icon name="edit" /></button>
                      <button type="button" className="iconbtn del" aria-label={"Delete " + (r.name || r.title || what)} title="Delete" onClick={() => remove(r)} disabled={busyId === r.id}>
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
        <Modal title={editing.id ? `Edit ${what}` : `New ${what}`} tag={[head.title, head.serif].filter(Boolean).join(" ")} onClose={close} busy={saving}>
          <form className="drawerform" onSubmit={save} noValidate>
            <div className="formgrid">
              {formFields.filter((f) => !(f.hidden && f.hidden(values))).map((f) => (
                <Field key={f.name} f={f} value={values[f.name]} error={errors[f.name]} onChange={change} />
              ))}
            </div>
            <div className="formfoot">
              <button type="button" className="btn ghost" onClick={close} disabled={saving}>Cancel</button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? <><span className="spin" /> Saving…</> : editing.id ? "Save changes" : `Add ${what}`}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function Skeleton({ rows = 5 }) {
  return (
    <div className="skeleton" aria-label="Loading" role="status">
      {Array.from({ length: rows }, (_, i) => <span key={i} style={{ animationDelay: i * 0.08 + "s" }} />)}
    </div>
  );
}

export default CrudPage;
