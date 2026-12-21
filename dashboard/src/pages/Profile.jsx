import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useToast } from "../components/Toast";
import { validate, toRow, dbMessage } from "../lib/form";
import PageHead from "../components/PageHead";
import Field from "../components/Field";
import { Skeleton } from "../components/CrudPage";
import "../components/CrudPage.css";

const fields = [
  { name: "full_name", label: "Full name", required: true, min: 2, max: 120 },
  { name: "headline", label: "Headline", max: 150, placeholder: "UX/UI & digital designer" },
  { name: "short_bio", label: "Short bio", type: "textarea", required: true, min: 20, max: 400, rows: 3, help: "Shown on the home page next to the photo pile." },
  { name: "long_bio", label: "My story", type: "textarea", max: 3000, rows: 7, help: "Shown under “My story” on the About page." },
  { name: "location", label: "Location", max: 120, placeholder: "Cairo, Egypt" },
  { name: "availability", label: "Availability", max: 120, placeholder: "Open to freelance" },
  { name: "years_experience", label: "Years of experience", type: "number", minValue: 0, maxValue: 60 },
];

// the single profile row (id 1) the portfolio reads its bio from
function Profile() {
  const toast = useToast();
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    supabase.from("profile").select("*").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) { setLoadError(dbMessage(error)); return; }
      const v = {};
      fields.forEach((f) => { v[f.name] = data ? data[f.name] ?? "" : ""; });
      setValues(v);
    });
  }, []);

  const change = (n, v) => { setValues((x) => ({ ...x, [n]: v })); setErrors((e) => ({ ...e, [n]: undefined })); };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate(fields, values);
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Fix the highlighted fields first.", "error"); return; }
    setSaving(true);
    const { error } = await supabase.from("profile").upsert({ id: 1, ...toRow(fields, values) });
    setSaving(false);
    if (error) toast(dbMessage(error, "profile"), "error"); else toast("Profile saved. The website shows it now.");
  };

  return (
    <>
      <PageHead tag="About me" title="My" serif="profile" text="Your name and the words about you on the home and About pages." />
      <section className="panel">
        {loadError ? <div className="emptybox bad"><p>{loadError}</p></div> : !values ? <Skeleton rows={4} /> : (
          <form className="drawerform profileform" onSubmit={save} noValidate>
            <div className="formgrid">
              {fields.map((f) => <Field key={f.name} f={f} value={values[f.name]} error={errors[f.name]} onChange={change} />)}
            </div>
            <div className="formfoot static">
              <button type="submit" className="btn" disabled={saving}>{saving ? <><span className="spin" /> Saving…</> : "Save profile"}</button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}

export default Profile;
