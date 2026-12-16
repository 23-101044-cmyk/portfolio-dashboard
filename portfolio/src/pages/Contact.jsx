import { useState } from "react";
import { useData, usePageText } from "../hooks/useData";
import { supabase } from "../supabase";
import PageHead from "../components/PageHead";
import "./Contact.css";

// contact details from the database, and a form that saves messages to it
function Contact() {
  const { contacts } = useData();
  const { txt } = usePageText("contact");
  const [form, setForm] = useState({ sender_name: "", sender_email: "", subject: "", message: "" });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const send = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) { setError("Your message needs at least 10 characters."); return; }
    setState("sending");
    setError("");
    const { error: err } = await supabase.from("contact_messages").insert({ ...form, subject: form.subject || null });
    if (err) { setState("idle"); setError("That didn't send. Please try again."); return; }
    setState("sent");
    setForm({ sender_name: "", sender_email: "", subject: "", message: "" });
  };

  const href = (c) => (c.method_type === "email" ? "mailto:" + c.value : c.method_type === "phone" ? "tel:" + c.value.replace(/\s/g, "") : null);

  return (
    <div className="pagecont">
      <PageHead title={txt("head", "title")} serif={txt("head", "title_serif")} text={txt("head", "text")} />
      <section className="contactsec paperband" data-t="0">
        <ul className="contactlist">
          {contacts.map((c) => (
            <li key={c.id}>
              <span className="label">{c.label}</span>
              {href(c) ? <a href={href(c)}>{c.value}</a> : <span>{c.value}</span>}
            </li>
          ))}
        </ul>
        <form className="contactform" onSubmit={send}>
          <label htmlFor="sender_name">Name</label>
          <input id="sender_name" name="sender_name" required minLength={2} maxLength={120} value={form.sender_name} onChange={change} autoComplete="name" />
          <label htmlFor="sender_email">Email</label>
          <input id="sender_email" name="sender_email" type="email" required value={form.sender_email} onChange={change} autoComplete="email" />
          <label htmlFor="subject">Subject</label>
          <input id="subject" name="subject" maxLength={200} value={form.subject} onChange={change} />
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" required rows={6} maxLength={5000} value={form.message} onChange={change} />
          {error && <p className="contacterr" role="alert">{error}</p>}
          {state === "sent" && <p className="contactok" role="status">{txt("form", "sent")}</p>}
          <button className="btn" type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : txt("form", "button")}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Contact;
