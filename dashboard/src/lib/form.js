// helpers shared by every form

export function slugify(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const isUrl = (v) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v);

// checks values against the field list, returns { fieldName: "message" }
export function validate(fields, values) {
  const errors = {};
  fields.forEach((f) => {
    if (f.hidden && f.hidden(values)) return;
    const raw = values[f.name];
    const v = typeof raw === "string" ? raw.trim() : raw;
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);
    if (f.required && empty) { errors[f.name] = (f.label || "This") + " is required."; return; }
    if (empty) return;
    if (typeof v === "string") {
      if (f.min && v.length < f.min) errors[f.name] = `Use at least ${f.min} characters.`;
      else if (f.max && v.length > f.max) errors[f.name] = `Keep it under ${f.max} characters (now ${v.length}).`;
    }
    if (f.type === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) errors[f.name] = "Only lowercase letters, numbers and dashes.";
    if (f.type === "url" && !isUrl(v)) errors[f.name] = "Use a full link starting with https://";
    if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) errors[f.name] = "That doesn't look like an email.";
    if (f.type === "number") {
      const n = Number(v);
      if (Number.isNaN(n) || !Number.isInteger(n)) errors[f.name] = "Use a whole number.";
      else if (f.minValue !== undefined && n < f.minValue) errors[f.name] = `Must be ${f.minValue} or more.`;
      else if (f.maxValue !== undefined && n > f.maxValue) errors[f.name] = `Must be ${f.maxValue} or less.`;
    }
    if (f.check) { const msg = f.check(v, values); if (msg) errors[f.name] = msg; }
  });
  return errors;
}

// turns the form values into a row for Supabase (trimmed text, empty -> null, numbers as numbers)
export function toRow(fields, values) {
  const row = {};
  fields.forEach((f) => {
    if (f.virtual) return;
    let v = values[f.name];
    if (f.hidden && f.hidden(values)) v = null;
    if (typeof v === "string") v = v.trim();
    if (v === "" || v === undefined) v = f.type === "checkbox" ? false : null;
    if (f.type === "number" && v !== null) v = Number(v);
    row[f.name] = v;
  });
  return row;
}

// what to show when Supabase says no
export function dbMessage(error, what = "record") {
  if (!error) return "";
  const m = error.message || "";
  if (error.code === "23505") {
    const col = (m.match(/_(name|slug|title|storage_folder)_key/) || [])[1];
    return col ? `Another ${what} already uses that ${col.replace("_", " ")}.` : `That ${what} already exists.`;
  }
  if (error.code === "23503") return `This ${what} is still used somewhere else, so it can't be removed yet.`;
  if (error.code === "23514") return "One of the values isn't allowed. Check the fields and try again.";
  if (error.code === "42501" || /row-level security|permission/i.test(m)) return "You don't have permission to do that. Try signing in again.";
  if (/fetch|network/i.test(m)) return "Can't reach the server. Check your connection.";
  if (/JWT|token/i.test(m)) return "Your session ended. Sign in again.";
  return m || "Something went wrong.";
}

export function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
