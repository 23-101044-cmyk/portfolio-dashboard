import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../components/Toast";
import { SITE } from "../supabase";
import "../components/Field.css";
import "./Login.css";

// email + password sign in. There's no sign-up: admin accounts are made in Supabase.
function Login() {
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = "Enter your email.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) errs.email = "That doesn't look like an email.";
    if (!password) errs.password = "Enter your password.";
    else if (password.length < 6) errs.password = "Passwords are at least 6 characters.";
    setErrors(errs);
    setError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    const { error: err } = await signIn(email.trim(), password);
    setBusy(false);
    if (err) { setError(err); return; }
    toast("Welcome back, you're signed in.");
    const to = location.state && location.state.from && location.state.from !== "/login" ? location.state.from : "/";
    navigate(to, { replace: true });
  };

  return (
    <div className="login">
      <section className="loginart" aria-hidden="true">
        <span className="label">Fayrouz El-Saadi · Portfolio</span>
        <h1 className="loginbig">Admin<br /><span className="serif">dashboard</span></h1>
        <span className="script loginscript">welcome back</span>
        <div className="loginblobs"><i /><i /><i /></div>
      </section>

      <section className="loginform">
        <form onSubmit={submit} noValidate>
          <span className="label acc">Sign in</span>
          <h2 className="title">Log <span className="serif acc">in</span></h2>
          <p className="sub">Only the portfolio owner can sign in here.</p>

          {error && <div className="loginerr" role="alert"><b>Couldn't sign in.</b> {error}</div>}

          <div className={"field" + (errors.email ? " bad" : "")}>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" value={email} aria-invalid={!!errors.email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            {errors.email && <p className="fielderr" role="alert">{errors.email}</p>}
          </div>

          <div className={"field" + (errors.password ? " bad" : "")}>
            <label className="label" htmlFor="password">Password</label>
            <div className="pwbox">
              <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password}
                aria-invalid={!!errors.password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              <button type="button" className="pwshow label" onClick={() => setShow(!show)} aria-pressed={show}>{show ? "Hide" : "Show"}</button>
            </div>
            {errors.password && <p className="fielderr" role="alert">{errors.password}</p>}
          </div>

          <button type="submit" className="btn loginbtn" disabled={busy}>
            {busy ? <><span className="spin" /> Signing in…</> : "Sign in"}
          </button>
          <a className="label backlink" href={SITE}>← Back to the portfolio</a>
        </form>
      </section>
    </div>
  );
}

export default Login;
