import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { ToastProvider } from "./components/Toast";
import { ConfirmProvider } from "./components/Confirm";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Projects from "./pages/Projects";
import Categories from "./pages/Categories";
import Skills from "./pages/Skills";
import Services from "./pages/Services";
import Education from "./pages/Education";
import Tools from "./pages/Tools";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

function Loading() {
  return <div className="fullload"><span className="spin big" /><span className="label">Checking your session…</span></div>;
}

// only signed-in admins get in, everyone else goes to the login page
function Protected({ children }) {
  const { loading, session, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!session || !isAdmin) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// the login page is only for people who aren't signed in
function GuestOnly({ children }) {
  const { loading, session, isAdmin } = useAuth();
  if (loading) return <Loading />;
  if (session && isAdmin) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ConfirmProvider>
          <Routes>
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route element={<Protected><Layout /></Protected>}>
              <Route index element={<Overview />} />
              <Route path="projects" element={<Projects />} />
              <Route path="categories" element={<Categories />} />
              <Route path="skills" element={<Skills />} />
              <Route path="services" element={<Services />} />
              <Route path="education" element={<Education />} />
              <Route path="tools" element={<Tools />} />
              <Route path="messages" element={<Messages />} />
              <Route path="profile" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </ConfirmProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
