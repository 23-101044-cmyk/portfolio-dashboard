import CrudPage from "../components/CrudPage";

export const SKILL_GROUPS = [
  { value: "ui", label: "UI" }, { value: "ux", label: "UX" }, { value: "visual", label: "Visual" }, { value: "branding", label: "Branding" },
  { value: "design", label: "Design" }, { value: "tools", label: "Tools" }, { value: "soft", label: "Soft skills" }, { value: "other", label: "Other" },
];
const LEVELS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: ["", "Beginner", "Basic", "Good", "Very good", "Expert"][n] + ` (${n}/5)` }));

const fields = [
  { name: "name", label: "Skill", required: true, min: 2, max: 80, placeholder: "UI Design" },
  { name: "slug", label: "Slug", type: "slug", from: "name", required: true, max: 80 },
  { name: "skill_group", label: "Group", type: "select", options: SKILL_GROUPS, required: true },
  { name: "proficiency", label: "Level", type: "select", options: LEVELS, empty: "No level" },
  { name: "description", label: "Description", type: "textarea", max: 300, rows: 3 },
  { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 999, required: true },
  { name: "is_visible", label: "Show on the website", type: "checkbox" },
];

function Skills() {
  return (
    <CrudPage
      table="skills"
      what="skill"
      head={{ tag: "About me", title: "My", serif: "skills", text: "Shown on the About page of the portfolio, grouped by type." }}
      fields={fields}
      blank={{ name: "", slug: "", skill_group: "ui", proficiency: "", description: "", is_visible: true }}
      prepare={(row) => ({ ...row, proficiency: row.proficiency ? Number(row.proficiency) : null })}
      searchKeys={["name", "skill_group", "description"]}
      filters={{ all: "All groups", options: SKILL_GROUPS, test: (r, f) => r.skill_group === f }}
      columns={[
        { label: "Skill", render: (r) => <div className="cellmain"><b>{r.name}</b>{r.description && <small>{r.description}</small>}</div> },
        { label: "Group", render: (r) => <span className="pill violet plain">{(SKILL_GROUPS.find((g) => g.value === r.skill_group) || {}).label || r.skill_group}</span> },
        { label: "Level", render: (r) => (r.proficiency ? <span className="dots" aria-label={r.proficiency + " out of 5"}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= r.proficiency ? "on" : ""} />)}</span> : <span className="sub">—</span>) },
        { label: "Status", render: (r) => (r.is_visible ? <span className="pill green">Visible</span> : <span className="pill">Hidden</span>) },
        { label: "Order", className: "num", render: (r) => r.sort_order },
      ]}
    />
  );
}

export default Skills;
