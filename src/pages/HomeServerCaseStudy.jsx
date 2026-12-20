import { starPath } from '../components/star';
import { Link } from 'react-router-dom';
import MotionDirector from '../motion/MotionDirector';
import '../styles/server-study.css';
import Reveal from '../components/Reveal';
import SiteChrome from '../components/SiteChrome';
import WorldStage from '../scene/WorldStage';
import { useState } from 'react';

const services = [
  ['Public entry', 'Cloudflare Tunnel', 'Public application access without exposing the home network directly.'],
  ['Reverse proxy', 'Nginx', 'Routes incoming requests to the services hosted on the machine.'],
  ['Private access', 'Tailscale', 'Private administration and device-to-device access.'],
  ['Data layer', 'PostgreSQL / Samba', 'Application persistence and network storage.'],
  ['Operations', 'systemd', 'Recurring maintenance, health checks, and scheduled tasks.'],
  ['Recovery', 'Encrypted backups', 'Local and off-site copies with integrity checks.'],
];

function ServerSky() {
  return (
    <div className="server-sky" aria-hidden="true">
      <svg viewBox="-260 -260 520 520" fill="none">
        <defs>
          <radialGradient id="rack-glow">
            <stop stopColor="#88b6ff" /><stop offset="1" stopColor="#365cdf" />
          </radialGradient>
          <path id="rack-star" d={starPath} transform="scale(.8)" />
        </defs>
        <circle r="180" fill="url(#rack-glow)" />
        <g stroke="#aecfff" strokeLinecap="round">
          <circle r="196" strokeDasharray=".1 9" strokeWidth="2.5" />
          <circle r="208" strokeDasharray=".1 9" opacity=".64" strokeWidth="2.5" />
          <ellipse rx="263" ry="78" transform="rotate(-27)" />
          <ellipse rx="247" ry="118" transform="rotate(28)" opacity=".5" />
        </g>
        <g fill="#ffe6a5">
          <use href="#rack-star" x="-174" y="-110" />
          <use href="#rack-star" x="206" y="74" />
          <circle cx="162" cy="-147" r="9"/><circle cx="-134" cy="144" r="5"/>
        </g>
      </svg>
      <div className="case-hero-art" data-project-model="server">
        <div className="server-rack"><span /><span /><span /><span /></div>
      </div>
    </div>
  );
}

// The diagram and its text share one source and one reading order.
function ServiceMap() {
  return (
    <nav className="service-map" aria-label="Go to a service">
      <svg viewBox="-200 -200 400 400" aria-hidden="true" fill="none" stroke="currentColor">
        <circle r="150" strokeDasharray="1 7" strokeWidth="2" />
        <circle r="105" opacity=".52" />
        {services.map(([label], i) => (
          <path key={label} d="M0-150V-125Q0-105 15-91T0-48" transform={`rotate(${60 * i})`} />
        ))}
        {[-1,0,1].map(i => (
          <g key={i} transform={`translate(0 ${i * 30})`} stroke="#fff2d0">
            <rect x="-43" y="-12" width="86" height="24" rx="5" />
            <path d="M-31 0h21" /><circle cx="26" r="2" fill="#ffcb6f"/>
          </g>
        ))}
      </svg>
      {services.map(([label, title], i) => (
        <a key={label} style={{ '--angle': i * 60 + 'deg' }} href={'#service-' + i} aria-label={title}>
          0{i + 1}
        </a>
      ))}
    </nav>
  );
}

export default function HomeServerCaseStudy() {
  const [indexOpen, setIndexOpen] = useState(false);
  return (
    <div className="case-page">
      <WorldStage />
      <MotionDirector caseStudy />
      <SiteChrome open={indexOpen} onToggle={() => setIndexOpen((value) => !value)} />
      <main>
        <section className="case-hero">
          <div className="case-intro">
            <p className="eyebrow">Infrastructure / DevOps · Case study</p>
            <h1 className="display-heading">A small machine.<br /><em>A whole world<br /> of services.</em></h1>
            <p className="case-lead">Self-Hosted Home Server Infrastructure</p>
            <Link to="/#projects" className="back-link">← Back to Projects</Link>
          </div>
          <ServerSky />
        </section>
        <section className="case-section case-overview">
          <div className="chapter-index"><span>01</span><i /> OVERVIEW</div>
          <div className="case-grid">
            <Reveal><h2 className="display-heading">Repurpose.<br /><em>Host. Maintain.</em></h2></Reveal>
            <Reveal delay={120}>
              <p className="lead-copy">The project began by repurposing older hardware into a dedicated Linux server instead of leaving it unused.</p>
              <p>It evolved into a private infrastructure environment for applications, backend APIs, PostgreSQL, network storage, automated deployments, monitoring, and off-site backups.</p>
            </Reveal>
          </div>
        </section>
        <section className="case-section case-services">
          <div className="chapter-index light-index"><span>02</span><i /> SYSTEM MAP</div>
          <Reveal><h2 className="display-heading">Separate jobs.<br /><em>Clear boundaries.</em></h2></Reveal>
          <div className="service-atlas">
            <ServiceMap />
            <div className="service-list">
            {services.map(([label, title, description], index) => (
              <article key={title} className="service-row reveal" id={'service-' + index} tabIndex={-1}>
                <span>0{index + 1} / {label}</span><h3>{title}</h3><p>{description}</p>
              </article>
            ))}
            </div>
          </div>
        </section>
        <section className="case-section case-operations">
          <div className="chapter-index"><span>03</span><i /> OPERATIONS</div>
          <div className="case-grid">
            <Reveal><h2 className="display-heading">Keep it<br /><em>observable.</em></h2></Reveal>
            <Reveal delay={120}>
              <p className="lead-copy">Monitoring and recovery are part of the infrastructure rather than tasks added after deployment.</p>
              <p>The setup includes server health monitoring, SMART disk checks, Telegram alerts, encrypted off-site backups, automated deployment workflows, and restricted AI-assisted operations through Hermes Agent.</p>
              <div className="tag-row case-tags">{['Linux Mint', 'Nginx', 'Cloudflare Tunnel', 'Tailscale', 'PostgreSQL', 'Samba', 'systemd', 'SMART monitoring', 'Telegram', 'rclone', 'age', 'Hermes Agent'].map((tag) => <span key={tag}>{tag}</span>)}</div>
            </Reveal>
          </div>
        </section>
        <section className="case-end">
          <p className="eyebrow">End of case study</p>
          <Link to="/#projects" className="case-end-link">Return to Projects ↗</Link>
        </section>
      </main>
    </div>
  );
}
