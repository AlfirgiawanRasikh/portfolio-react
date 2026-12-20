import { starPath } from '../components/star';
import { useLayoutEffect, useRef } from 'react';
import { setupWork } from '../motion/workMotion';
import NightFlight from '../components/NightFlight';
import creamPaperTexture from '../assets/cream-paper-texture.png';
import '../styles/experience-reboot.css';

const experiences = [
  {
    number: '01',
    category: 'INDEPENDENT CLIENT WORK',
    period: 'PROJECT-BASED  /  2+ YEARS',
    title: 'Freelance PC Builder',
    company: 'INDEPENDENT CLIENT PROJECTS',
    description:
      'Planning PC builds around each client’s needs and budget. Selecting compatible components, assembling the system, and preparing its initial setup.',
    details: ['Component selection', 'PC assembly', 'Initial setup'],
  },
  {
    number: '02',
    category: 'ONLINE STORE OPERATIONS',
    period: 'FEBRUARY 2025 TO PRESENT',
    title: 'Marketplace Seller',
    company: 'ITEMKU  /  ZENENZENSTORE',
    description:
      'Managing the day-to-day activity of my Itemku store, from keeping product listings organised to communicating with buyers and handling incoming orders.',
    details: ['Store management', 'Product listings', 'Buyer communication'],
  },
  {
    number: '03',
    category: 'INTERNSHIP',
    period: 'OCTOBER TO DECEMBER 2025',
    title: 'Full Stack Developer',
    company: 'PT ATRINDO ASIA GLOBAL',
    description:
      'Contributed to web application development using PHP and MariaDB, with phpMyAdmin supporting database management during the development process.',
    details: ['PHP', 'MariaDB', 'phpMyAdmin'],
  },
];


// Each chapter ends at the same height, including the join to the arrow.
const thread = [
  'M1390 342 C1590 313 1770 220 1860 331 S1844 512 1784 439 S1840 380 1992 380 H2880',
  'H3490 C3650 380 3702 259 3810 332 S3684 489 3680 389 S3850 380 3990 380 H4800',
  'H5420 C5575 380 5730 455 5760 365 S5584 302 5632 380 S5810 380 5940 380 H6650',
  'C6740 380 6748 442 6692 485 S6648 585 6690 652 L6690 686 L6668 662 L6690 686 L6712 662',
];
const starts = ['', 'M2880 380', 'M4800 380', 'M6650 380'];

// A paper theatre behind each model. The sky stays still while the foreground opens.
function NightWindow({ index }) {
  const id = 'work-' + index;
  const dots = [152, 162, 172];
  return (
    <div className="work-window" aria-hidden="true">
      <svg className="work-print" viewBox="0 0 500 540" fill="none">
        <defs>
          <path id={id + '-arch'} d="M100 430V213a150 150 0 0 1 300 0v217a14 14 0 0 1-14 14H114a14 14 0 0 1-14-14Z"/>
          <clipPath id={id + '-mask'}><use href={'#' + id + '-arch'}/></clipPath>
          <linearGradient id={id + '-ink'} x2="0" y2="1">
            <stop stopColor="#06134c"/><stop offset=".56" stopColor={['#3578df','#6267c4','#2b72ca'][index]}/>
            <stop offset="1" stopColor="#ffcb81"/>
          </linearGradient>
          <pattern id={id + '-grain'} width="510" height="172" patternUnits="userSpaceOnUse">
            <image href={creamPaperTexture} width="510" height="172" preserveAspectRatio="none"/>
          </pattern>
          <path id={id + '-star'} d={starPath}/>
        </defs>
        <g stroke="#a3ceff" strokeLinecap="round">
          {dots.map(r => <path key={r} d={`M${250-r} 401V213a${r} ${r} 0 0 1 ${2*r} 0v188`}
            strokeWidth="1.9" strokeDasharray=".1 10" opacity={1 - (r - 152) / 36}/>)}
          <ellipse cx="250" cy="289" rx="242" ry="76" transform={`rotate(${index===1 ? 19 : -21} 250 289)`} />
        </g>
        <g clipPath={'url(#' + id + '-mask)'}>
          <rect x="100" y="62" width="300" height="387" fill={'url(#' + id + '-ink)'}/>
          {Array.from({ length: 51 }, (_, n) =>
            <circle key={n} cx={110 + (n*83)%283} cy={68 + (n*n*13+n*7)%200} r={n%4===0?1.65:.88} fill="#fff5cd"/>)}
          <g transform={`translate(${[302,185,307][index]} 153)`}>
            <circle r="56" stroke="#ffdd93" opacity=".4"/>
            <circle r="46" stroke="#ffdd93" opacity=".6"/>
            <path d={index===1 ? 'M-21-31A38 38 0 1 0 32 19A35 35 0 0 1-21-31' : 'M-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0'} fill="#ffdc89"/>
          </g>
          <path fill="#ffebc4" d="M53 271Q83 227 125 242Q152 209 190 257Q213 239 223 272ZM286 233Q301 204 332 210Q357 168 383 201Q410 190 420 231Z"/>
          <path fill="#9dbfff" d="M54 322L99 269L135 284L178 246L240 315L338 247L405 309V453H55Z"/>
          <path fill="#3058b8" d="M62 281L152 345L190 314L270 340L376 267L420 301V450H62Z"/>
          <path fill="#0c2275" d="M81 305Q241 417 427 317V460H81Z"/>
          <path fill="#091555" d="M83 391Q197 351 421 415V455H83Z"/>
          <rect width="500" height="475" fill={'url(#' + id + '-grain)'} opacity=".27" style={{mixBlendMode:'multiply'}}/>
        </g>
        <use href={'#'+id+'-arch'} stroke="#ffe2a7" strokeWidth="2"/>
        <path stroke="#ffe3a2" d="M92 437V213a158 158 0 0 1 316 0v224M74 453H426M133 462H367"/>
        <g fill="#ffe4a4">
          <use href={'#'+id+'-star'} x="250" y="49"/>
          <circle cx="422" cy="172" r="5"/>
          <circle cx="78" cy="338" r="5"/>
          <use href={'#'+id+'-star'} transform={`translate(${index === 1 ? 336 : 164} 124) scale(.46)`}/>
          <circle cx="92" cy="437" r="4"/><circle cx="408" cy="437" r="4"/>
        </g>
        <ellipse cx="250" cy="416" rx="107" ry="10" fill="#02062d" opacity=".5"/>
      </svg>
      <div className="work-miniature">
        <svg className="work-fallback" viewBox="0 0 200 160" fill="#ffedc6" stroke="#0a2062" strokeWidth="4" strokeLinejoin="round">
          {index === 1 ? <>
            <path d="M32 51H168V142H32Z"/><path fill="#3663c6" d="M45 82H94V142H45ZM107 82H154V121H107Z"/>
            {Array.from({length:7},(_,n)=><path key={n} d={`M${37+n*18} 24h18l${(n-2.5)*4} 32q-10 22-22 0Z`} fill={n%2?'#ffc458':'#ffedc6'}/>)}
          </> : <>
            <rect x="29" y="18" width="142" height="109" rx="10"/><rect x="39" y="28" width="122" height="81" rx="6" fill="#183c9c"/>
            <path d="M29 127H171L194 144H6Z"/>
            <path d={index === 0 ? starPath : 'M78 54L61 68L78 82M124 54L141 68L124 82M108 46L93 91'}
              transform={index === 0 ? 'translate(100 68)' : undefined} stroke="#ffda84" strokeWidth="6"/>
          </>}
        </svg>
      </div>
    </div>
  );
}

export default function Experience() {
  const sectionRef = useRef(null);
  useLayoutEffect(() => setupWork(sectionRef.current), []);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="chapter chapter-blue experience-chapter experience-reboot-chapter"
      aria-labelledby="experience-title"
    >
      <svg
        className="experience-curve-surface"
        viewBox="0 0 1920 557"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="experience-paper-texture-v10"
            patternUnits="userSpaceOnUse"
            width="1920"
            height="650"
          >
            <rect width="1920" height="650" fill="#fcf0d0" />
            <image
              href={creamPaperTexture}
              x="0"
              y="0"
              width="1920"
              height="650"
              preserveAspectRatio="none"
            />
          </pattern>
        </defs>
        <path
          d="M0 0H1920V432C1440 188 480 188 0 432Z"
          fill="url(#experience-paper-texture-v10)"
        />
        <path className="experience-curve-outline" d="M-20 392C460 148 1460 148 1940 392" fill="none" />
      </svg>
      <svg className="work-dawn" viewBox="0 0 1100 270" fill="none" aria-hidden="true">
        <path id="work-trail" d="M-30 35C165 18 210 253 487 187S614 14 520 112S642 290 825 174S963 27 1130 40"
          stroke="#ffda95" pathLength="1" strokeWidth="1.65" strokeLinecap="round"/>
        <g className="work-comet" fill="#ffda88">
          <circle r="15"/><circle r="10" fill="#fff9db"/>
          <circle cx="-32" r="5"/><circle cx="-51" r="3"/><circle cx="-67" r="1.5"/>
        </g>
        <g className="work-starlight" fill="#ffe5a3">
          {[ [176,159,1], [269,119,.47], [384,213,.42], [681,113,.56], [884,160,.84], [946,62,.42] ].map(([x,y,k]) =>
            <circle key={x} cx={x} cy={y} r={k * 6}/>
          )}
        </g>
      </svg>
      <div className="experience-horizontal-scroll">
        <div className="experience-horizontal-sticky">
          <div className="experience-horizontal-topline" aria-hidden="true" />

          <div className="experience-horizontal-viewport">
            <div className="experience-horizontal-track">
              <svg className="experience-journey-line" viewBox="0 0 7680 760" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="work-thread-gold" gradientUnits="userSpaceOnUse" x1="1520" x2="1760" y1="0" y2="0">
                    <stop stopColor="#b76c25"/>
                    <stop offset="1" stopColor="#ffdf99"/>
                  </linearGradient>
                  {thread.map((leg,i) => <path className="experience-leg" key={i} d={starts[i] + leg} />)}
                </defs>
                <path className="experience-journey-line-path" d={thread.join(' ')} strokeDasharray="0 10000"/>
              </svg>

              <section className="experience-intro-panel" data-slide-index="0" aria-label="Work Experience introduction">
                <NightFlight />
                <div className="experience-introduction">
                  <p className="experience-section-label">
                    <span>02</span> A few chapters of hands-on work
                  </p>
                  <h2 id="experience-title">Work <em>Experience.</em></h2>
                  <p className="experience-introduction-copy">
                    From assembling PCs for clients and managing an online store to contributing to a web development team. Different responsibilities, learned through practical work.
                  </p>
                </div>
              </section>

              {experiences.map((item, index) => (
                <article
                  className={`experience-slide experience-slide--${index + 1}`}
                  key={item.number}
                  data-slide-index={index + 1}
                  aria-label={`${item.number}. ${item.title}`}
                >
                  <NightWindow index={index} />
                  <div className="experience-slide-heading">
                    <p className="experience-entry-category">
                      <span className="experience-slide-number">{item.number}</span>
                      {item.category}
                    </p>
                    <h3>{item.title.slice(0, item.title.lastIndexOf(' ') + 1)}<em>{item.title.split(' ').at(-1)}</em></h3>
                    <p className="experience-entry-company">{item.company}</p>
                  </div>

                  <div className="experience-slide-detail">
                    <p className="experience-entry-period">{item.period}</p>
                    <p className="experience-entry-description">{item.description}</p>
                    <div className="experience-entry-skills" aria-label="Work details">
                      {item.details.map((detail) => <span key={detail}>{detail}</span>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="experience-horizontal-footer">
            <span>Scroll to follow the thread</span>
            <div className="experience-progress-track" aria-hidden="true">
              <span />
            </div>
            <span className="experience-counter">INTRO</span>
          </div>
        </div>
      </div>

      <div className="experience-reboot-inner experience-reboot-inner--closing">
        <div className="experience-closing">
          <p>BUILT THROUGH PRACTICE</p>
          <p>LEARNED ALONG THE WAY</p>
        </div>
      </div>
    </section>
  );
}
