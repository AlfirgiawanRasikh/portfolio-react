import ReturnSky from './ReturnSky';

// A stack of keycap-shaped paper cutouts. Only the assembled sheet rotates.
const layers = Array.from({ length: 14 }, (_, i) => ({
  size: 490 * .879 ** i,
  angle: i * 10.5,
}));

function PaperTunnel() {
  const id = 'iris';
  return (
    <svg className="portal-iris" viewBox="-500 -500 1000 1000" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={`${id}-blue`} x1=".2" y1="0" x2=".8" y2="1">
          <stop stopColor="#437ee2"/><stop offset=".38" stopColor="#2349be"/>
          <stop offset="1" stopColor="#071451"/>
        </linearGradient>
        <linearGradient id={`${id}-ink`} x2=".82" y2=".9">
          <stop stopColor="#203794"/><stop offset=".65" stopColor="#0c1b68"/>
          <stop offset="1" stopColor="#060d44"/>
        </linearGradient>
        <linearGradient id={`${id}-paper`} x2=".9" y2=".6">
          <stop stopColor="#e6a85b"/><stop offset=".35" stopColor="#fff5d8"/>
          <stop offset="1" stopColor="#f7d396"/>
        </linearGradient>
        <rect id={`${id}-frame`} x="-100" y="-100" width="200" height="200" rx="47"/>
      </defs>
      {layers.map(({ size, angle }, i) => (
        <g key={i} transform={`rotate(${angle}) scale(${size / 100})`}>
          <use href={`#${id}-frame`} fill={`url(#${id}-${['ink', 'blue', 'paper'][i % 3]})`} />
          <use href={`#${id}-frame`} transform="scale(.975)" stroke={i % 3 === 2 ? '#af712d' : '#b3d2ff'}
            strokeOpacity=".56" strokeWidth=".36" strokeDasharray={i % 3 === 1 ? '.3 2.1' : 'none'} strokeLinecap="round" />
          <use href={`#${id}-frame`} transform="scale(.92)" fill="#060d41" opacity=".17"/>
        </g>
      ))}
    </svg>
  );
}

function PausePortal() {
  return (
    <button className="portal-pause" type="button" aria-label="Pause animation" aria-pressed="false">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M6 5h4v14H6zm8 0h4v14h-4z"/><path d="M7 4l12 8-12 8z"/>
      </svg>
    </button>
  );
}

// Print one star field, then fly through rotated copies at different depths.
const trails = Array.from({ length: 36 }, (_, i) => {
  const radius = 30 + (i * 29) % 65;
  const length = i % 3 ? 2 + i % 7 : 15;
  return (
    <g key={i} transform={`rotate(${i * 10 + (i * 7) % 9}) translate(0 -${radius})`}
      fill={i % 3 ? '#b7ddff' : '#ffe6a7'}>
      <path d={`M0 ${length} L-.22 0 H.22Z`} opacity=".65" />
      <circle r={i % 3 ? .28 : .55} />
    </g>
  );
});

function HomePassage() {
  return (
    <div className="return-wipe" aria-hidden="true" data-lenis-prevent="">
      <div className="return-tunnel">
        <svg className="return-gate" viewBox="-155 -155 310 310" fill="none">
          <defs>
            <g id="flight-stars">
              <circle r="82" stroke="#77c8ff" strokeWidth=".24" opacity=".55" />
              <circle r="80" stroke="#ffdfa1" strokeWidth=".55" strokeDasharray=".1 3.25" strokeLinecap="round" />
              {trails}
            </g>
          </defs>
          <circle className="return-wave" r="76" stroke="#ffde98" strokeWidth="153" />
          <circle className="return-wave" r="75.5" stroke="#2759ae" strokeWidth="152" />
          <circle className="return-wave" r="74" stroke="#070f3d" strokeWidth="149" />
        </svg>
        <div className="return-glow" />
        {[0, 1, 2, 3].map(layer => (
          <svg key={layer} className="return-flight" viewBox="-100 -100 200 200" fill="none">
            <use href="#flight-stars" />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function ReturnPortal() {
  return (
    <div className="return-portal">
      <div className="portal-window">
        <ReturnSky />
        <a className="return-key" href="#home" aria-label="Back to the beginning"
          onClick={event => {
            // The animated passage handles normal clicks first. Keep the same
            // precise jump on reduced-motion devices without a flight.
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            window.dispatchEvent(new CustomEvent('portfolio:scroll-to-top', { detail: { instant: true } }));
          }}>
          <span className="return-inscription">
            <span className="return-star" aria-hidden="true">★</span>
            <span className="return-label">Back to the</span>
            <em>beginning.</em>
            <span className="return-arrow" aria-hidden="true">↑</span>
          </span>
        </a>
        <PausePortal />
      </div>
      <HomePassage />
    </div>
  );
}

export default function WorkPortal() {
  return (
    <div className="work-portal">
      <div className="portal-window">
        <div className="portal-depth">
          <div className="portal-rings"><PaperTunnel /></div>
        </div>
        <div className="portal-arrival">
          <div className="portal-note">
            <div className="portal-copy">
              <span className="portal-star" aria-hidden="true">★</span>
              <p>Welcome to my <em>workshop.</em></p>
            </div>
          </div>
        </div>
        <svg className="portal-eye" viewBox="-200 -200 400 400" aria-hidden="true" fill="none">
          <g stroke="currentColor" strokeLinecap="round">
            <circle r="101" strokeWidth="1.5" />
            <circle r="112" strokeDasharray=".1 8" strokeWidth="2.5" />
            <circle r="127" strokeDasharray=".1 12" strokeWidth="2" />
            <ellipse rx="188" ry="50" transform="rotate(-27)" />
            <ellipse rx="166" ry="40" transform="rotate(-27)" />
          </g>
          <g fill="currentColor">
            <circle cx="120" cy="-96" r="7" />
            <circle cx="-129" cy="26" r="4" />
            <circle r="38" />
          </g>
        </svg>
        <PausePortal />
      </div>
    </div>
  );
}
