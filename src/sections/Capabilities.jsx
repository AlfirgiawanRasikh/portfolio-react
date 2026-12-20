import { starPath } from '../components/star';
import { capabilities } from '../data/portfolio';
import SkillPrint from '../components/SkillPrint';
import '../styles/capabilities.css';

function ToolkitIllustration() {
  return (
    <div className="toolkit-scene" aria-hidden="true">
      <svg className="toolkit-chart" viewBox="-360 -325 720 650" fill="none">
        <defs>
          <linearGradient id="toolkit-sun" x2="0" y2="1">
            <stop stopColor="#fff5da" />
            <stop offset="1" stopColor="#ffce7d" />
          </linearGradient>
          <pattern id="toolkit-hatching" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 1H8" stroke="#b26d2b" strokeOpacity=".24" />
          </pattern>
          <path id="toolkit-nut" fillRule="evenodd"
            d="M0-25L22-12.5V12.5L0 25L-22 12.5V-12.5ZM11 0a11 11 0 1 0-22 0a11 11 0 1 0 22 0" />
        </defs>
        <g className="toolkit-sun">
          <circle r="221" fill="url(#toolkit-sun)" />
          <circle r="221" fill="url(#toolkit-hatching)" />
          <circle r="236" stroke="#ffebb5" />
          <circle r="248" stroke="#a6ceff" strokeWidth="9" strokeDasharray="1 8.74" />
          <circle r="283" stroke="#a6ceff" strokeWidth="3" strokeDasharray=".1 14.6" strokeLinecap="round" />
        </g>
        <g className="toolkit-trail">
          <path d="M-242-182C-337-136-374 19-287 69S-216 6-275 47C-378 118-278 310-33 285S383 78 307-81C276-146 258-77 314-88S307-239 181-260"
            stroke="#b4d7ff" strokeWidth="1.4" />
          <circle cx="-242" cy="-182" r="5" fill="#ffdf9d" />
          <circle cx="181" cy="-260" r="4" fill="#ffdf9d" />
          <path d={starPath} transform="translate(121 -271) scale(.77)" fill="#ffda83" />
          <path d={starPath} transform="translate(-261 171) scale(.61)" fill="#ffda83" />
          <g transform="translate(-275 -67) rotate(-27)">
            <use href="#toolkit-nut" y="6" fill="#bf6625" />
            <use href="#toolkit-nut" fill="#ffcf61" />
          </g>
          <g transform="translate(268 102) rotate(17) scale(.8)">
            <use href="#toolkit-nut" y="6" fill="#5772b4" />
            <use href="#toolkit-nut" fill="#fff1c9" />
          </g>
        </g>
      </svg>
      <div className="toolkit-model">
        <svg className="toolkit-cutout" viewBox="0 0 500 500" stroke="#0b1954" strokeWidth="6" strokeLinejoin="round">
          <g transform="rotate(-6 250 250)">
            <rect x="84" y="191" width="332" height="127" rx="16" fill="#cf7523"/>
            <rect x="99" y="204" width="302" height="110" rx="8" fill="#162c79"/>
            <path fill="#c5defe" d="M130 80v43l23 11 19-16-8-41c43 14 45 63 16 87l42 123-33 9-42-127c-49-2-65-65-17-89Z" />
            <g transform="rotate(30 357 157)">
              <path d="M357 178v163" stroke="#bdd6ff" strokeWidth="18"/>
              <rect x="330" y="56" width="54" height="137" rx="19" fill="#2554c0"/>
              <path d="M330 78h54M330 169h54" stroke="#ffd06a" strokeWidth="13"/>
            </g>
            <rect x="189" y="91" width="137" height="99" rx="12" fill="#fff0c6"/>
            <path d="M198 118h119v62H198Z" fill="#112578"/>
            <path d="M222 134l17 15-17 15m31-1h31" stroke="#fff3cd" fill="none" strokeWidth="9"/>
            <rect x="83" y="279" width="334" height="136" rx="14" fill="#ffbe40"/>
            <path d="M83 289H417" strokeWidth="18"/>
            <path d="M132 280h26v44H132ZM342 280h26v44H342Z" fill="#d4e2ff"/>
            <rect x="188" y="311" width="124" height="74" rx="10" fill="#162c79"/>
            <path d="M228 334l-17 14 17 14m44-28 17 14-17 14m-15-36-14 43" stroke="#ffecbd" strokeWidth="8" fill="none"/>
          </g>
        </svg>
      </div>
    </div>
  );
}

function ChapterDial() {
  return (
    <nav className="toolkit-dial" aria-label="Capability categories">
      <div>
        <svg viewBox="-250 -250 500 500" aria-hidden="true" fill="none">
          <defs>
            <circle id="dial-spark" r="4" />
          </defs>
          <g stroke="#96c1ff">
            <circle r="207" opacity=".56" />
            <circle r="182" strokeDasharray=".1 9" strokeLinecap="round" strokeWidth="2" />
            <circle r="163" opacity=".42" />
            <circle r="147" strokeWidth="9" strokeDasharray=".9 6.8" />
            <circle r="132" stroke="#ffda93" opacity=".8" />
          </g>
          <g fill="currentColor">
            {capabilities.map((group, index) => (
              <use key={group.number} href="#dial-spark"
                transform={`rotate(${(index + .5) * 360 / capabilities.length}) translate(0 -207)`} />
            ))}
          </g>
        </svg>
      </div>
      <div className="toolkit-needle" aria-hidden="true">
        <svg viewBox="-250 -250 500 500">
          <path d="M0-175L9-135L0-141L-9-135Z" fill="#ffe2a0" />
          <path d="M0-175V-141L-9-135Z" fill="#e5a254" />
          <circle cy="135" r="6" fill="#ffe2a0" />
        </svg>
      </div>
      <div className="toolkit-lens" aria-hidden="true">
        {capabilities.map((group, i) => <SkillPrint key={group.number} index={i} />)}
      </div>
      {capabilities.map((group, i) => (
        <a key={group.number} href={`#capability-${group.number}`} aria-label={`${group.number} ${group.title}`}
          style={{ '--angle': `${i * 360 / capabilities.length}deg` }}
          onClick={(event) => {
            if (!event.detail) document.getElementById(`capability-${group.number}`)?.focus({ preventScroll: true });
          }}>
          {group.number}
        </a>
      ))}
    </nav>
  );
}

function ToolkitCover() {
  return (
    <header className="toolkit-cover">
      <div className="toolkit-intro">
        <span className="toolkit-chapter"><span className="project-number">04</span> Capabilities</span>
        <h2 id="toolkit-heading"><span>Inside my</span> <em>toolkit.</em></h2>
        <p className="toolkit-lead">A practical set of technologies and technical areas developed through projects, internship work, and <span>self-directed</span> experimentation.</p>
        <a className="toolkit-explore" href="#toolkit-atlas">
          <span aria-hidden="true">↓</span> Explore {capabilities.length} categories
        </a>
      </div>
      <ToolkitIllustration />
    </header>
  );
}

export default function Capabilities() {
  return (
    <section id="capabilities" className="chapter toolkit" aria-labelledby="toolkit-heading">
      <ToolkitCover />
      <div className="toolkit-atlas" id="toolkit-atlas" tabIndex={-1}>
        <ChapterDial />
        <div className="toolkit-groups">
          {capabilities.map((group, index) => (
            <article className="toolkit-group" id={`capability-${group.number}`} key={group.number}
              aria-labelledby={`skill-heading-${group.number}`} tabIndex={-1}>
              <SkillPrint index={index} />
              <div className="toolkit-text">
                <span className="toolkit-folio">{group.number}</span>
                <h3 id={`skill-heading-${group.number}`}>{group.title}</h3>
                <ul>
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
