import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/Confirm";
import { dbMessage } from "../lib/form";
import PageHead from "../components/PageHead";
import Icon from "../components/Icons";
import { Skeleton } from "../components/CrudPage";
import "../components/CrudPage.css";
import "./Messages.css";

const STATES = ["new", "read", "replied", "archived", "spam"];

// messages sent from the contact form on the portfolio
function Messages() {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from("contact_messages").select("*, services(title)").order("created_at", { ascending: false });
    if (err) setError(dbMessage(err, "message")); else { setRows(data); setError(""); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (m, status) => {
    const patch = { status, read_at: m.read_at || new Date().toISOString() };
    const { error: err } = await supabase.from("contact_messages").update(patch).eq("id", m.id);
    if (err) { toast(dbMessage(err, "message"), "error"); return; }
    setRows((all) => all.map((x) => (x.id === m.id ? { ...x, ...patch } : x)));
    if (open && open.id === m.id) setOpen({ ...m, ...patch });
  };

  const view = (m) => { setOpen(m); if (m.status === "new") setStatus(m, "read"); };

  const remove = async (m) => {
    const ok = await confirm({ title: "Delete this message?", text: `From ${m.sender_name}. You can't undo this.` });
    if (!ok) return;
    const { error: err } = await supabase.from("contact_messages").delete().eq("id", m.id);
    if (err) { toast(dbMessage(err, "message"), "error"); return; }
    setRows((all) => all.filter((x) => x.id !== m.id));
    if (open && open.id === m.id) setOpen(null);
    toast("Message deleted.");
  };

  const shown = rows.filter((r) => !filter || r.status === filter);

  return (
    <>
      <PageHead tag="Inbox" title="Contact" serif="messages" text="What people send through the contact form on your portfolio." />
      <section className="panel">
        <div className="paneltools">
          <div className="tabs" role="tablist">
            {["", ...STATES].map((s) => (
              <button key={s || "all"} type="button" role="tab" aria-selected={filter === s} className={"tab" + (filter === s ? " on" : "")} onClick={() => setFilter(s)}>
                {s || "All"} <span>{s ? rows.filter((r) => r.status === s).length : rows.length}</span>
              </button>
            ))}
          </div>
        </div>
        {loading ? <Skeleton /> : error ? (
          <div className="emptybox bad"><p>{error}</p><button className="btn small" onClick={load}>Try again</button></div>
        ) : !shown.length ? (
          <div className="emptybox"><span className="script">all quiet</span><p>No messages here yet.</p></div>
        ) : (
          <div className="inbox">
            <ul className="msglist">
              {shown.map((m) => (
                <li key={m.id}>
                  <button type="button" className={"msgrow" + (m.status === "new" ? " unread" : "") + (open && open.id === m.id ? " on" : "")} onClick={() => view(m)}>
                    <span className="avatar small">{m.sender_name[0].toUpperCase()}</span>
                    <span className="cellmain"><b>{m.sender_name}</b><small>{m.subject || m.message}</small></span>
                    <span className="label msgdate">{new Date(m.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  </button>
                </li>
              ))}
            </ul>
            <article className="msgread">
              {!open ? <p className="sub">Pick a message to read it.</p> : (
                <>
                  <div className="msghead">
                    <div>
                      <h2>{open.subject || "No subject"}</h2>
                      <p className="sub">{open.sender_name} · <a className="acc" href={"mailto:" + open.sender_email}>{open.sender_email}</a></p>
                      {open.services && <span className="pill violet plain">About: {open.services.title}</span>}
                    </div>
                    <button type="button" className="iconbtn del" aria-label="Delete message" onClick={() => remove(open)}><Icon name="trash" /></button>
                  </div>
                  <p className="msgbody">{open.message}</p>
                  <div className="msgactions">
                    <a className="btn small" href={`mailto:${open.sender_email}?subject=${encodeURIComponent("Re: " + (open.subject || "your message"))}`} onClick={() => setStatus(open, "replied")}>Reply by email</a>
                    <select className="filtersel" value={open.status} onChange={(e) => setStatus(open, e.target.value)} aria-label="Message status">
                      {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </>
              )}
            </article>
          </div>
        )}
      </section>
    </>
  );
}

export default Messages;
