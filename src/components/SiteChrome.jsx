import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  ['01', 'About', '#about'],
  ['02', 'Experience', '#experience'],
  ['03', 'Projects', '#projects'],
  ['04', 'Capabilities', '#capabilities'],
  ['05', 'Correspondence', '#contact'],
];

const SAILOR_MOON_IMAGE = 'https://freepngimg.com/thumb/sailor_moon/21094-8-sailor-moon-free-download.png';
const SAILOR_MOON_CREDIT = 'Sailor Moon artwork by Scott Ward via FreePNGimg, licensed CC BY-NC 4.0.';

export default function SiteChrome({ open, onToggle }) {
  const location = useLocation();
  const homePrefix = location.pathname === '/' ? '' : '/';

  useEffect(() => {
    document.body.classList.toggle('index-open', open);
    return () => document.body.classList.remove('index-open');
  }, [open]);

  useEffect(() => {
    const header = document.querySelector('.site-chrome');
    const light = new Set();
    const portals = document.querySelectorAll('.work-portal, .return-portal');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target.matches('.work-portal, .return-portal')) {
          header.classList.toggle('over-portal', entry.isIntersecting);
          continue;
        }
        if (entry.isIntersecting) light.add(entry.target);
        else light.delete(entry.target);
      }
      header.classList.toggle('is-paper', light.size > 0);
    }, { rootMargin: '-4% 0px -94% 0px' });
    portals.forEach(portal => observer.observe(portal));
    document.querySelectorAll('.case-overview, .case-operations, #about, .project-spread:nth-child(even), .projects-archive, .letter-paper, .letter-footer')
      .forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <>
      <header className="site-chrome" aria-label="Site navigation">
        <a
          href={`${homePrefix}#home`}
          className="chrome-crest"
          aria-label="Back to top"
          title={SAILOR_MOON_CREDIT}
          onClick={(event) => {
            if (homePrefix) return;
            event.preventDefault();
            if (open) onToggle?.();
            window.dispatchEvent(new CustomEvent('portfolio:scroll-to-top'));
          }}
        >
          <img
            className="sailor-moon-mark"
            onLoad={event => { event.currentTarget.dataset.loaded = 'true'; }}
            src={SAILOR_MOON_IMAGE}
            alt="Sailor Moon"
            width="120"
            height="120"
            loading="eager"
            decoding="async"
          />
        </a>
        <button className="chrome-side chrome-index" type="button" onClick={onToggle} aria-expanded={open} aria-controls="site-index" aria-label={open ? 'Close index' : 'Open index'}>
          <span className="trg-note__hold">
            <span className="subtitle__text lined trg-note__text">THE INDEX</span>
            <span className="trg-note__svg" aria-hidden="true">
              <svg
                className={`index-trigger-icon ${open ? 'is-open' : ''}`}
                width="100%"
                viewBox="0 0 52 52"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect className="trg-note__background" width="52" height="52" rx="26" fill="#FEF1D0" />
                <rect className="trg-note__border" x="2.5" y="2.5" width="47" height="47" rx="23.5" stroke="currentColor" />
                <g className="trg-note__dots">
                  <rect className="trg-note__dot" x="20" y="20" width="3.5" height="3.5" rx="1.75" fill="currentColor" />
                  <rect className="trg-note__dot" x="20" y="28.5" width="3.5" height="3.5" rx="1.75" fill="currentColor" />
                  <rect className="trg-note__dot" x="28.5" y="20" width="3.5" height="3.5" rx="1.75" fill="currentColor" />
                  <rect className="trg-note__dot" x="28.5" y="28.5" width="3.5" height="3.5" rx="1.75" fill="currentColor" />
                </g>
              </svg>
            </span>
          </span>
        </button>
      </header>

      <div id="site-index" className={`index-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="index-overlay-inner">
          <p className="eyebrow index-kicker">A SMALL MAP OF THIS WORLD</p>
          <nav className="index-links" aria-label="Chapter index">
            {links.map(([number, label, href]) => (
              <a key={number} href={`${homePrefix}${href}`} onClick={onToggle} tabIndex={open ? 0 : -1}>
                <span>{number}</span><strong>{label}</strong><b aria-hidden="true">↗</b>
              </a>
            ))}
            <Link to="/projects/home-server" onClick={onToggle} tabIndex={open ? 0 : -1}>
              <span>06</span><strong>Home server study</strong><b aria-hidden="true">↗</b>
            </Link>
          </nav>
          <div className="index-footer">
            <span>ALFIRGIAWAN RASIKH</span>
            <span>JAKARTA · INDONESIA</span>
            <a href="https://freepngimg.com/png/21094-sailor-moon-free-download" target="_blank" rel="noreferrer noopener">
              Artwork credit: Scott Ward / FreePNGimg · CC BY-NC 4.0
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
