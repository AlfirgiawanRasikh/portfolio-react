import { starPath } from '../components/star';
import { profile } from '../data/portfolio';
import FieldBook from '../components/FieldBook';
import '../styles/contact.css';

function LetterFlight() {
  return (
    <div className="letter-flight" aria-hidden="true">
      <div className="letter-moon">
        <svg viewBox="0 0 640 500" fill="none">
          <defs>
            <path id="letter-star" d={starPath} />
            <linearGradient id="letter-light" x2="0" y2="1">
              <stop stopColor="#fff6d9" /><stop offset="1" stopColor="#ffcf75" />
            </linearGradient>
          </defs>
          <circle cx="351" cy="247" r="178" fill="url(#letter-light)" />
          <path d="M290 80a178 178 0 0 0 199 279A178 178 0 0 1 290 80" fill="#edac50" opacity=".32" />
          <g fill="#db8d37" opacity=".18">
            <circle cx="250" cy="148" r="18" /><circle cx="280" cy="128" r="8" />
            <circle cx="470" cy="165" r="14" /><circle cx="479" cy="184" r="4" />
            <circle cx="451" cy="134" r="6" />
          </g>
        </svg>
      </div>
      <div className="letter-sky">
        <svg viewBox="0 0 640 500" fill="none" stroke="#cde5ff" strokeLinecap="round">
          <circle cx="351" cy="247" r="202" strokeDasharray=".1 11" strokeWidth="2.7" />
          <circle cx="351" cy="247" r="214" strokeDasharray=".1 11" strokeDashoffset="4" strokeWidth="2" opacity=".6" />
          <circle cx="351" cy="247" r="239" strokeOpacity=".36" />
          <path d="M10 317C100 285 109 195 62 198C16 201 88 260 101 213C109 182 32 158 55 125Q68 101 110 104" stroke="#fff3c9" strokeWidth="2" strokeDasharray="5 9" />
          <g stroke="none" fill="#ffe09a">
            <use href="#letter-star" transform="translate(79 364) rotate(-10) scale(.85)" />
            <use href="#letter-star" transform="translate(539 99) rotate(14) scale(.68)" />
            <use href="#letter-star" transform="translate(568 369) rotate(10) scale(.48)" />
            <circle cx="10" cy="317" r="4" /><circle cx="225" cy="44" r="5" />
            <circle cx="608" cy="220" r="3" /><circle cx="202" cy="439" r="4" />
          </g>
        </svg>
      </div>
      <svg className="letter-fallback" viewBox="0 0 640 500" fill="none" stroke="#102562" strokeWidth="4" strokeLinejoin="round">
        <path d="M99 77L191 53L168 124L140 104L123 115L121 89Z" fill="#fff6db" />
        <path d="M121 89L191 53L135 100L123 115" fill="#ffd26d" />
        <g transform="rotate(-5 350 250)">
          <path d="M339 295h49v128h-49Z" fill="#20439c" />
          <path d="M319 337h89v22h-89Zm0 72h89v20h-89Z" fill="#ffbc46" />
          <path d="M291 167l116-31q83-12 83 76v91l-132 47Z" fill="#346be3" />
          <path d="M219 324V227a71 71 0 1 1 142 0v123Z" fill="#ffcf65" />
          <path d="M231 313v-86a59 59 0 1 1 118 0v109Z" fill="#0d1e63" />
          <path d="M219 324l142 26-99 54-153-31Z" fill="#2856bc" stroke="#ffd269" />
          <path d="M394 236V94l75-17v42l-63 14v103Z" fill="#fa543f" />
          <circle cx="400" cy="235" r="13" fill="#ffd269" />
          <use href="#letter-star" transform="translate(446 258) scale(1.3)" fill="#ffe299" stroke="none" />
          <g transform="translate(247 274) rotate(-8)">
            <rect x="-90" y="-54" width="180" height="108" rx="7" fill="#fff3d5" />
            <path d="M-85-49L0 12L85-49M-85 48L-19 0M85 48L19 0" stroke="#daa050" />
            <circle cy="9" r="20" fill="#d93722" stroke="none" />
            <use href="#letter-star" transform="translate(0 9) scale(.62)" fill="#ffdb6f" stroke="none" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function WinterHorizon() {
  return (
    <svg className="letter-horizon" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <path id="letter-pine" d="M0 0l-7 22 4-2-8 17 6-2-10 19 13-2v10h4V52l13 2-10-19 6 2-8-17 4 2Z" />
      </defs>
      <path fill="#739cf1" d="M0 64L98 24l176 89 109-34 149 51 184-87 56 24 46-27 141 63 153-17 95-45 30 15 107-43 96 40V180H0Z" />
      <path fill="#c1deff" d="M0 64L98 24l118 60-82-31 19 22-59-36-7 24-5-14-48 22Zm532 66L716 43l56 24 46-27 95 43-83-25 21 22-37-18-77 38 32-27-40-12 3 15-22-14-62 38 20-22ZM1112 86l95-45 30 15 107-43 96 40-88-21 24 26-40-20-67 34 19-21-57 21-19-14Z" />
      <path fill="#345cbe" d="M0 86l87-18 125 47 88-22 110 29 129-38 53 26 44-8 145 32 91-41 29 7 139-35 126 37 94-25 95-4 85-30v137H0Z" />
      <path fill="#173781" d="M0 72Q160 90 307 148Q480 106 672 146Q880 102 1060 122Q1250 150 1440 70V180H0Z" />
      <g fill="#173781">
        {[12,49,74,116,143,177,246,1202,1224,1255,1290,1349,1376,1418].map((x,i) =>
          <use key={x} href="#letter-pine" transform={`translate(${x} ${85+Math.min(x,1440-x)*.21}) scale(${[1.13,.6,.84,.43,.7][i%5]}) translate(0 -57)`} />
        )}
      </g>
      <path fill="#fff0cb" d="M0 114Q116 94 332 145T811 151Q934 136 1101 151T1440 106V180H0Z" />
    </svg>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="closing-chapter correspondence" aria-labelledby="contact-heading">
      <div className="letter-inner">
        <div className="letter-skyline" aria-hidden="true" />
        <div className="letter-copy">
          <div className="letter-message">
            <p className="letter-kicker"><span className="project-number">05</span> Correspondence</p>
            <h2 id="contact-heading"><span>Let’s stay</span> <em>in touch.</em></h2>
            <a className="letter-invite" href="#contact-links">Email &amp; socials <span aria-hidden="true">↓</span></a>
          </div>
          <LetterFlight />
        </div>
        <WinterHorizon />
      </div>
      <div className="letter-paper" id="contact-links" tabIndex={-1}>
        <p className="letter-thanks">Thank you for wandering through</p>
        <div className="letter-links">
          <a className="letter-email" href={`mailto:${profile.email}`}>
            {profile.email}<span aria-hidden="true">↗</span>
          </a>
          <div className="letter-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <FieldBook />
      </div>
      <footer className="letter-footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Made in {profile.location}</span>
      </footer>
    </section>
  );
}
