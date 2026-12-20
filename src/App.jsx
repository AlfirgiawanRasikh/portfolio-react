import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import SiteChrome from './components/SiteChrome';
import MotionDirector from './motion/MotionDirector';
import WorldStage from './scene/WorldStage';
import PortfolioIntro from './components/PortfolioIntro';
import Home from './sections/Home';
import About from './sections/About';
import Experience from './sections/Experience';
import Projects from './sections/Projects';
import WorkPortal, { ReturnPortal } from './components/WorkPortal';
import Capabilities from './sections/Capabilities';
import Contact from './sections/Contact';
import HomeServerCaseStudy from './pages/HomeServerCaseStudy';

function ScrollManager() {
  const location = useLocation();
  const initialLoadHandled = useRef(false);

  useLayoutEffect(() => {
    // Do not let the browser restore the previous scroll position on refresh.
    // The intro screen should always lead into the Home hero, even when the
    // visitor refreshed while the URL still contained #about.
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (!initialLoadHandled.current) {
      initialLoadHandled.current = true;

      // Clear a stale hash only on the initial document load. Internal anchor
      // navigation after this point continues to work as normal.
      const cleanUrl = `${location.pathname}${location.search}`;
      if (window.location.hash) {
        window.history.replaceState(window.history.state, '', cleanUrl);
      }

      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      const frame = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
      return () => cancelAnimationFrame(frame);
    }

    // Read the browser URL instead of React Router's possibly stale initial
    // location hash (replaceState above intentionally does not emit navigation).
    const currentHash = window.location.hash;
    if (currentHash) {
      const id = decodeURIComponent(currentHash.slice(1));
      const frame = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      return () => cancelAnimationFrame(frame);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.search, location.hash]);

  return null;
}

// Opening the index or dismissing the intro doesn't change chapter content.
const Chapters = memo(function Chapters() {
  return (
    <main>
      <div className="home-about-stack">
        <Home />
        <About />
      </div>
      <Experience />
      <WorkPortal />
      <Projects />
      <Capabilities />
      <Contact />
      <ReturnPortal />
    </main>
  );
});

function PortfolioHome({ entered, onEnter }) {
  const [indexOpen, setIndexOpen] = useState(false);
  // Snapshot once per mount. A fresh document still starts at the opening.
  const [returning] = useState(entered);
  useEffect(() => {
    if (!returning) return;
    const frame = requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent('portfolio:intro-enter', { detail: { returning: true } }));
    });
    return () => cancelAnimationFrame(frame);
  }, [returning]);
  return (
    <div className="portfolio-shell">
      <WorldStage />
      <MotionDirector />
      <SiteChrome open={indexOpen} onToggle={() => setIndexOpen((value) => !value)} />
      <Chapters />
      {!returning && <PortfolioIntro onEnter={onEnter} />}
    </div>
  );
}

export default function App() {
  const [entered, setEntered] = useState(() => window.location.pathname === '/projects/home-server');
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<PortfolioHome entered={entered} onEnter={() => setEntered(true)} />} />
        <Route path="/projects/home-server" element={<HomeServerCaseStudy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
