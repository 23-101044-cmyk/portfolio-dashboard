import "./Field.css";

// one form field: label, input, help text and its error
function Field({ f, value, error, onChange }) {
  const id = "f-" + f.name;
  const common = {
    id, name: f.name, "aria-invalid": !!error, "aria-describedby": error ? id + "-err" : f.help ? id + "-help" : undefined,
    disabled: f.disabled, placeholder: f.placeholder,
  };
  const count = f.max && typeof value === "string" ? `${value.length}/${f.max}` : null;

  let input;
  if (f.type === "textarea") {
    input = <textarea {...common} rows={f.rows || 4} value={value || ""} onChange={(e) => onChange(f.name, e.target.value)} />;
  } else if (f.type === "select") {
    input = (
      <select {...common} value={value ?? ""} onChange={(e) => onChange(f.name, e.target.value)}>
        {!f.required || !value ? <option value="">{f.empty || "Choose…"}</option> : null}
        {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else if (f.type === "checkbox") {
    return (
      <label className={"field check" + (f.full ? " full" : "")} htmlFor={id}>
        <input {...common} type="checkbox" checked={!!value} onChange={(e) => onChange(f.name, e.target.checked)} />
        <span className="switch" aria-hidden="true" />
        <span className="checktext"><b>{f.label}</b>{f.help && <small id={id + "-help"}>{f.help}</small>}</span>
      </label>
    );
  } else if (f.type === "chips") {
    const list = value || [];
    input = (
      <div className="chipsel" role="group" aria-labelledby={id + "-label"}>
        {f.options.map((o) => {
          const on = list.includes(o.value);
          return (
            <button type="button" key={o.value} className={"chipopt" + (on ? " on" : "")} aria-pressed={on}
              onClick={() => onChange(f.name, on ? list.filter((x) => x !== o.value) : [...list, o.value])}>
              {o.label}
            </button>
          );
        })}
        {!f.options.length && <span className="fieldhelp">Nothing to choose yet.</span>}
      </div>
    );
  } else {
    const type = { number: "number", date: "date", url: "url", email: "email", password: "password" }[f.type] || "text";
    input = <input {...common} type={type} value={value ?? ""} min={f.minValue} max={f.maxValue}
      onChange={(e) => onChange(f.name, e.target.value)} autoComplete={f.autoComplete || "off"} />;
  }

  return (
    <div className={"field" + (f.full || f.type === "textarea" || f.type === "chips" ? " full" : "") + (error ? " bad" : "")}>
      <div className="fieldtop">
        <label htmlFor={id} id={id + "-label"} className="label">{f.label}{f.required && <i aria-hidden="true"> *</i>}</label>
        {count && <span className={"label fieldcount" + (value.length > f.max ? " over" : "")}>{count}</span>}
      </div>
      {input}
      {error ? <p className="fielderr" id={id + "-err"} role="alert">{error}</p>
        : f.help && <p className="fieldhelp" id={id + "-help"}>{f.help}</p>}
    </div>
  );
}

export default Field;
