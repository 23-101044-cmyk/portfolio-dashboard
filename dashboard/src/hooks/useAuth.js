import { createContext, createElement, useContext, useEffect, useState } from "react";
import { supabase } from "../supabase";

const AuthContext = createContext(null);

// is this signed-in user on the admin list?
async function checkAdmin(user) {
  if (!user) return false;
  const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  return !error && !!data;
}

// friendlier words for what Supabase Auth sends back
export function authMessage(error) {
  const m = (error && error.message) || "";
  if (/invalid login credentials/i.test(m)) return "Wrong email or password.";
  if (/email not confirmed/i.test(m)) return "This email hasn't been confirmed yet.";
  if (/rate limit|too many/i.test(m)) return "Too many tries. Wait a minute and try again.";
  if (/fetch|network/i.test(m)) return "Can't reach the server. Check your connection.";
  return m || "Something went wrong. Try again.";
}

// keeps the session (it survives a page refresh) and whether the user is an admin
export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, isAdmin: false });

  useEffect(() => {
    let alive = true;
    const apply = async (session) => {
      const isAdmin = await checkAdmin(session && session.user);
      if (alive) setState({ loading: false, session, isAdmin });
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      // run outside the auth callback so supabase isn't called while it holds its lock
      setTimeout(() => apply(session), 0);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: authMessage(error) };
    const ok = await checkAdmin(data.user);
    if (!ok) {
      await supabase.auth.signOut();
      return { error: "This account isn't allowed to manage the portfolio." };
    }
    setState({ loading: false, session: data.session, isAdmin: true });
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setState({ loading: false, session: null, isAdmin: false });
  };

  const value = { ...state, user: state.session ? state.session.user : null, signIn, signOut };
  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  return useContext(AuthContext);
}
