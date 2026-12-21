import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "./Toast";
import { SITE } from "../supabase";
import Icon from "./Icons";
import "./Layout.css";

const MENU = [
  { group: "Dashboard", items: [{ to: "/", label: "Overview", icon: "overview" }] },
  { group: "Work", items: [
    { to: "/projects", label: "Projects", icon: "projects" },
    { to: "/categories", label: "Categories", icon: "categories" },
    { to: "/tools", label: "Technologies", icon: "tools" },
  ] },
  { group: "About me", items: [
    { to: "/skills", label: "Skills", icon: "skills" },
    { to: "/services", label: "Services", icon: "services" },
    { to: "/education", label: "Education", icon: "education" },
    { to: "/profile", label: "Profile", icon: "profile" },
  ] },
  { group: "Inbox", items: [{ to: "/messages", label: "Messages", icon: "messages" }] },
];

// sidebar + top bar around every dashboard page
function Layout() {
  const { user, signOut } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  const logout = async () => {
    setLeaving(true);
    await signOut();
    toast("You've signed out.", "info");
  };

  const current = MENU.flatMap((g) => g.items).find((i) => i.to === location.pathname);

  return (
    <div className={"shell" + (open ? " menuopen" : "")}>
      <a className="skip" href="#main">Skip to content</a>
      <aside className="side" aria-label="Dashboard menu">
        <div className="sidetop">
          <NavLink to="/" className="brand" aria-label="Overview">
            <span className="script">Fayrouz</span>
            <span className="label">Portfolio dashboard</span>
          </NavLink>
          <button type="button" className="iconbtn sideclose" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
        </div>
        <nav className="sidenav">
          {MENU.map((g) => (
            <div key={g.group} className="sidegroup">
              <span className="label sidegrouptitle">{g.group}</span>
              <ul>
                {g.items.map((i) => (
                  <li key={i.to}>
                    <NavLink to={i.to} end={i.to === "/"} className="sidelink">
                      <Icon name={i.icon} /><span>{i.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="sidefoot">
          <a className="sidelink" href={SITE} target="_blank" rel="noreferrer"><Icon name="link" /><span>View live site</span></a>
          <div className="whoami">
            <span className="avatar" aria-hidden="true">{(user && user.email ? user.email[0] : "F").toUpperCase()}</span>
            <div><span className="label">Signed in as</span><p title={user && user.email}>{user && user.email}</p></div>
          </div>
          <button type="button" className="btn ghost logout" onClick={logout} disabled={leaving}>
            {leaving ? <span className="spin" /> : <Icon name="out" />} Log out
          </button>
        </div>
      </aside>
      <div className="sideshade" onClick={() => setOpen(false)} aria-hidden="true" />

      <div className="mainwrap">
        <header className="topbar">
          <button type="button" className="iconbtn menubtn" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <span className="label crumbs">Dashboard <i>/</i> {current ? current.label : "Page"}</span>
          <a className="btn ghost small" href={SITE} target="_blank" rel="noreferrer">Live site ↗</a>
        </header>
        <main id="main" className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
