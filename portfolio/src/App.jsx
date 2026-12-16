import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { DataProvider, useData } from "./hooks/useData";
import { PageTransition } from "./components/PageTransition";
import TopoBg from "./components/TopoBg";
import Preloader from "./components/Preloader";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Work from "./pages/Work";
import WorkCat from "./pages/WorkCat";
import Project from "./pages/Project";
import About from "./pages/About";
import Process from "./pages/Process";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

function Site() {
  const { ready, error, profile } = useData();
  const [loaded, setLoaded] = useState(false);
  const name = (profile && profile.full_name) || "Fayrouz El-Saadi";

  return (
    <PageTransition>
      <TopoBg />
      {!loaded && <Preloader name={name} onDone={() => setLoaded(true)} />}
      <Navbar name={name} />
      <main className="maincont" id="top">
        {error && <p className="loadingtxt">Couldn't load content: {error}</p>}
        {ready && (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<WorkCat />} />
            <Route path="/project/:slug" element={<Project />} />
            <Route path="/about" element={<About />} />
            <Route path="/process" element={<Process />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </main>
      {ready && <Footer />}
    </PageTransition>
  );
}

function App() {
  return (
    <DataProvider>
      <Site />
    </DataProvider>
  );
}

export default App;
