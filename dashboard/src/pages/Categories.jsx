import { Link } from "react-router-dom";
import CrudPage from "../components/CrudPage";

const GROUPS = ["UX/UI", "Graphic", "Motion", "3D", "Other"].map((g) => ({ value: g, label: g }));

const fields = (v, editing) => [
  { name: "name", label: "Name", required: true, min: 2, max: 80, placeholder: "Poster Designs" },
  { name: "slug", label: "Link name (slug)", type: "slug", from: "name", required: true, max: 80, help: "Used in the address: /work/your-slug" },
  { name: "group_label", label: "Group", type: "select", options: GROUPS, required: true, help: "UX/UI ones show first on the About page." },
  { name: "short_label", label: "Short label", max: 20, placeholder: "Posters", help: "One word for small spaces." },
  { name: "description", label: "Description", type: "textarea", max: 400, rows: 3 },
  { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 999, required: true },
  { name: "is_active", label: "Show on the website", type: "checkbox", help: "Hidden categories hide their projects too." },
];

// work categories: projects are connected to one of these
function Categories() {
  return (
    <CrudPage
      table="categories"
      what="category"
      head={{ tag: "Work", title: "Work", serif: "categories", text: "Every project belongs to a category. They make up the Work menu and the merry-go-round on the home page." }}
      select="*, projects(count)"
      fields={fields}
      blank={{ name: "", slug: "", group_label: "Graphic", short_label: "", description: "", is_active: true }}
      // the storage folder for uploads follows the slug when the category is made
      prepare={(row, v, isNew) => (isNew ? { ...row, storage_folder: row.slug } : row)}
      searchKeys={["name", "slug", "group_label"]}
      filters={{ all: "All groups", options: GROUPS, test: (r, f) => r.group_label === f }}
      blockDelete={(r) => {
        const n = count(r);
        return n ? `“${r.name}” still has ${n} project${n > 1 ? "s" : ""}. Move or delete them first.` : null;
      }}
      columns={[
        { label: "Category", render: (r) => <div className="cellmain"><b>{r.name}</b><small>/work/{r.slug}</small></div> },
        { label: "Group", render: (r) => <span className="pill plain">{r.group_label || "—"}</span> },
        { label: "Projects", render: (r) => <Link className="countlink" to={"/projects?category=" + r.id}>{count(r)} →</Link> },
        { label: "Status", render: (r) => (r.is_active ? <span className="pill green">Live</span> : <span className="pill">Hidden</span>) },
        { label: "Order", className: "num", render: (r) => r.sort_order },
      ]}
    />
  );
}

const count = (r) => (r.projects && r.projects[0] ? r.projects[0].count : 0);

export default Categories;
