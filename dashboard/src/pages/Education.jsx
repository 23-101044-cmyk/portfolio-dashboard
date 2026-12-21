import CrudPage from "../components/CrudPage";
import { fmtDate } from "../lib/form";

const fields = [
  { name: "institution", label: "University / school", required: true, min: 2, max: 150, placeholder: "Egypt University of Informatics" },
  { name: "qualification", label: "Degree / certificate", required: true, min: 2, max: 150, placeholder: "Bachelor's degree" },
  { name: "field_of_study", label: "Field of study", max: 150, placeholder: "Digital Arts & Design", full: true },
  { name: "start_date", label: "Start date", type: "date" },
  { name: "end_date", label: "End date", type: "date", hidden: (v) => v.is_current,
    check: (v, all) => (all.start_date && v < all.start_date ? "The end date is before the start date." : null) },
  { name: "is_current", label: "I'm still studying here", type: "checkbox", full: true },
  { name: "description", label: "Description", type: "textarea", max: 1000, rows: 3 },
  { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 999, required: true },
  { name: "is_visible", label: "Show on the website", type: "checkbox" },
];

function Education() {
  return (
    <CrudPage
      table="education"
      what="education entry"
      head={{ tag: "About me", title: "My", serif: "education", text: "Your studies, shown as a timeline on the About page." }}
      fields={fields}
      blank={{ institution: "", qualification: "", field_of_study: "", start_date: "", end_date: "", is_current: false, description: "", is_visible: true }}
      prepare={(row) => ({ ...row, is_placeholder: false })}
      searchKeys={["institution", "qualification", "field_of_study"]}
      columns={[
        { label: "Qualification", render: (r) => <div className="cellmain"><b>{r.qualification}</b><small>{r.institution}{r.field_of_study ? " · " + r.field_of_study : ""}</small></div> },
        { label: "Dates", render: (r) => <span className="sub">{fmtDate(r.start_date)} – {r.is_current ? "Now" : fmtDate(r.end_date)}</span> },
        { label: "Status", render: (r) => (r.is_placeholder ? <span className="pill orange">Sample</span> : r.is_visible ? <span className="pill green">Visible</span> : <span className="pill">Hidden</span>) },
        { label: "Order", className: "num", render: (r) => r.sort_order },
      ]}
    />
  );
}

export default Education;
