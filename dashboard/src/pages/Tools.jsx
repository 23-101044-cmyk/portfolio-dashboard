import CrudPage from "../components/CrudPage";

export const TOOL_GROUPS = ["design", "prototyping", "research", "development", "illustration", "motion", "collaboration", "other"]
  .map((g) => ({ value: g, label: g.charAt(0).toUpperCase() + g.slice(1) }));

const fields = [
  { name: "name", label: "Name", required: true, min: 1, max: 80, placeholder: "Figma" },
  { name: "slug", label: "Slug", type: "slug", from: "name", required: true, max: 80 },
  { name: "tool_group", label: "Group", type: "select", options: TOOL_GROUPS, required: true },
  { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 999, required: true },
];

// programs and technologies: picked on each project, and listed on the About page
function Tools() {
  return (
    <CrudPage
      table="tools"
      what="technology"
      head={{ tag: "Work", title: "Tools &", serif: "technologies", text: "The programs you use. Pick them on each project; they also appear under Tools & programs on the About page." }}
      select="*, project_tools(count)"
      fields={fields}
      blank={{ name: "", slug: "", tool_group: "design" }}
      searchKeys={["name", "tool_group"]}
      filters={{ all: "All groups", options: TOOL_GROUPS, test: (r, f) => r.tool_group === f }}
      blockDelete={(r) => {
        const n = r.project_tools && r.project_tools[0] ? r.project_tools[0].count : 0;
        return n ? `“${r.name}” is used on ${n} project${n > 1 ? "s" : ""}. Remove it from them first.` : null;
      }}
      columns={[
        { label: "Name", render: (r) => <b>{r.name}</b> },
        { label: "Group", render: (r) => <span className="pill violet plain">{r.tool_group}</span> },
        { label: "Projects", render: (r) => (r.project_tools && r.project_tools[0] ? r.project_tools[0].count : 0) },
        { label: "Order", className: "num", render: (r) => r.sort_order },
      ]}
    />
  );
}

export default Tools;
