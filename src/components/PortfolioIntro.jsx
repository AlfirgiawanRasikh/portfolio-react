import { useLayoutEffect, useRef, useState } from 'react';
import '../styles/portfolio-intro.css';

// Use the same Sailor Moon artwork as the centered site header.
const SAILOR_MOON_IMAGE = 'https://freepngimg.com/thumb/sailor_moon/21094-8-sailor-moon-free-download.png';

export default function PortfolioIntro({ onEnter }) {
  const [progress, setProgress] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [minimumLoadingElapsed, setMinimumLoadingElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const exitTimerRef = useRef(null);
  const artworkRef = useRef(null);

  // Keep the opening's Loading state visible for a short, intentional beat
  // even when the image and 3D assets are already cached by the browser.
  const ready = assetsReady && imageReady && minimumLoadingElapsed;

  useLayoutEffect(() => {
    let alive = true;
    let fallbackTimer;
    let imageFallbackTimer;
    let minimumLoadingTimer;

    document.documentElement.classList.add('portfolio-intro-open');
    document.body.classList.add('portfolio-intro-open');

    // Avoid an instant Loading -> Enter Site swap on fast or cached visits.
    minimumLoadingTimer = window.setTimeout(() => {
      if (alive) setMinimumLoadingElapsed(true);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1650);

    const onProgress = (event) => {
      const { loaded = 0, total = 1 } = event.detail || {};
      const ratio = total > 0 ? loaded / total : 0;
      setProgress((current) => Math.max(current, Math.min(96, Math.round(ratio * 96))));
    };

    const onReady = () => {
      if (!alive) return;
      window.clearTimeout(fallbackTimer);
      setProgress(100);
      setAssetsReady(true);
    };

    window.addEventListener('portfolio:loading-progress', onProgress);
    window.addEventListener('portfolio:assets-ready', onReady);

    // Keep the intro usable if the mountain request stalls; the world can
    // continue loading behind the opening screen after the visitor enters.
    fallbackTimer = window.setTimeout(() => {
      if (!alive) return;
      setProgress(100);
      setAssetsReady(true);
    }, 22000);

    // Follow the rendered image itself. A slow image host shouldn't block
    // Enter Site after the local scene and the opening beat are ready.
    const image = artworkRef.current;
    const finishImageLoad = () => {
      if (!alive) return;
      window.clearTimeout(imageFallbackTimer);
      setImageReady(true);
    };
    image.addEventListener('load', finishImageLoad);
    image.addEventListener('error', finishImageLoad);
    imageFallbackTimer = window.setTimeout(finishImageLoad, 3000);
    if (image.complete) finishImageLoad();

    if (document.documentElement.dataset.portfolioAssetsReady === 'true') {
      onReady();
    }

    return () => {
      alive = false;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(imageFallbackTimer);
      window.clearTimeout(minimumLoadingTimer);
      window.clearTimeout(exitTimerRef.current);
      image.removeEventListener('load', finishImageLoad);
      image.removeEventListener('error', finishImageLoad);
      window.removeEventListener('portfolio:loading-progress', onProgress);
      window.removeEventListener('portfolio:assets-ready', onReady);
      document.body.classList.remove('portfolio-intro-open');
      document.documentElement.classList.remove('portfolio-intro-open');
    };
  }, []);

  const enterSite = () => {
    if (!ready || exiting) return;
    setExiting(true);
    onEnter();
    document.body.classList.remove('portfolio-intro-open');
    document.documentElement.classList.remove('portfolio-intro-open');
    window.dispatchEvent(new CustomEvent('portfolio:intro-enter'));
    exitTimerRef.current = window.setTimeout(() => setDismissed(true), 2220);
  };

  if (dismissed) return null;

  return (
    <div
      className={`portfolio-intro${ready ? ' is-ready' : ''}${exiting ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio opening"
      aria-live="polite"
    >
      <div className="portfolio-intro__paper-grain" aria-hidden="true" />
      <div className="paper-wipe" aria-hidden="true">
        <svg width="0" height="0">
          <defs>
            <clipPath id="paper-edge" clipPathUnits="objectBoundingBox">
              <path d="M.02 0H.95C1 .16 .76 .2 .9 .41C1 .52 .84 .55 .93 .68C1 .81 .82 .98 .53 1C.14 1 .02 .88 .09 .74C.18 .59 .01 .62 .06 .47C.13 .24 .01 .21 .02 0Z" />
            </clipPath>
          </defs>
        </svg>
        {[.14, .51, .36, .02, .2, .53].map((delay, index) => (
          <i key={delay} style={{ '--delay': delay + 's', '--column': index }} />
        ))}
      </div>

      <div className="portfolio-intro__content">
        <div className="portfolio-intro__sailor-wrap">
          <svg className="intro-orbit" viewBox="-120 -120 240 240" aria-hidden="true" fill="none">
            <g stroke="currentColor">
              <circle r="93" opacity=".23" />
              <circle r="101" strokeDasharray=".1 7.45" strokeWidth="2.3" strokeLinecap="round" opacity=".67" />
              <circle className="intro-orbit__progress" r="93" pathLength="100" strokeDasharray="100"
                strokeDashoffset={100 - progress} transform="rotate(-90)" strokeWidth="1.6" />
            </g>
            <circle cx="-93" r="5" fill="currentColor" />
            <circle cx="93" r="5" fill="currentColor" />
          </svg>
          <img
            className="portfolio-intro__sailor"
            ref={artworkRef}
            onError={event => { event.currentTarget.style.visibility = 'hidden'; }}
            src={SAILOR_MOON_IMAGE}
            alt="Sailor Moon"
            width="160"
            height="160"
            draggable="false"
          />
        </div>

        <div className="portfolio-intro__action-slot">
          {!ready ? (
            <div className="portfolio-intro__loading" aria-label={`Loading ${progress}%`}>
              <span>Loading</span>
              <span className="portfolio-intro__loading-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          ) : (
            <button
              className="portfolio-intro__enter"
              type="button"
              onClick={enterSite}
              disabled={exiting}
            >
              Enter Site
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
