import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import CrudPage from "../components/CrudPage";

// services I offer, shown on the About page
function Services() {
  const [cats, setCats] = useState([]);
  useEffect(() => {
    supabase.from("categories").select("id,name").order("sort_order").then(({ data }) => setCats((data || []).map((c) => ({ value: c.id, label: c.name }))));
  }, []);

  const fields = [
    { name: "title", label: "Service", required: true, min: 2, max: 120, placeholder: "Website Design" },
    { name: "slug", label: "Slug", type: "slug", from: "title", required: true, max: 80 },
    { name: "short_description", label: "Short description", type: "textarea", required: true, min: 10, max: 300, rows: 3, help: "One or two lines, shown on the website." },
    { name: "description", label: "More details", type: "textarea", max: 2000, rows: 4 },
    { name: "category_id", label: "Related work category", type: "select", options: cats, empty: "None", help: "Links the service to that category's work." },
    { name: "sort_order", label: "Order", type: "number", minValue: 0, maxValue: 999, required: true },
    { name: "is_visible", label: "Show on the website", type: "checkbox" },
  ];

  return (
    <CrudPage
      table="services"
      what="service"
      head={{ tag: "About me", title: "My", serif: "services", text: "What clients can hire you for. Sample rows are hidden from the website until you edit and save them." }}
      select="*, categories(name)"
      fields={fields}
      blank={{ title: "", slug: "", short_description: "", description: "", category_id: "", is_visible: true }}
      // saving a row means it's real content now, not a sample
      prepare={(row) => ({ ...row, is_placeholder: false })}
      searchKeys={["title", "short_description"]}
      columns={[
        { label: "Service", render: (r) => <div className="cellmain"><b>{r.title}</b>{r.short_description && <small>{r.short_description}</small>}</div> },
        { label: "Category", render: (r) => (r.categories ? r.categories.name : <span className="sub">—</span>) },
        { label: "Status", render: (r) => (r.is_placeholder ? <span className="pill orange">Sample</span> : r.is_visible ? <span className="pill green">Visible</span> : <span className="pill">Hidden</span>) },
        { label: "Order", className: "num", render: (r) => r.sort_order },
      ]}
    />
  );
}

export default Services;
