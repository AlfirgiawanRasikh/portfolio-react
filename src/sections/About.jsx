import Reveal from '../components/Reveal';
import '../styles/about-editorial.css';

const areas = [
  {
    title: 'INTERFACES',
    description: 'Designing and building the parts people use every day.',
  },
  {
    title: 'BACKEND & DATA',
    description: 'Application logic, APIs, databases, and how information is organised.',
  },
  {
    title: 'SYSTEMS',
    description: 'Linux, deployment, monitoring, and self-hosted infrastructure.',
  },
  {
    title: 'PC HARDWARE',
    description: 'Exploring components, compatibility, and how to put together a balanced PC build.',
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="chapter chapter-cream about-chapter about-editorial"
      aria-labelledby="about-editorial-title"
    >
      <div className="about-editorial-inner">
        <Reveal className="about-editorial-number" as="div">
          <span>01</span>
        </Reveal>

        <Reveal className="about-editorial-kicker" delay={100} as="div">
          <span className="about-editorial-dot" aria-hidden="true" />
          <span>A LITTLE ABOUT HOW I WORK</span>
        </Reveal>

        <Reveal className="about-editorial-lead-wrap" delay={190} as="div">
          <h2 id="about-editorial-title" className="about-editorial-lead">
            {'I like building things and understanding how they work.'.split(' ').map((word, i) => (
              <span key={word}>{i > 0 && ' '}{word}</span>
            ))}
          </h2>
        </Reveal>

        <Reveal className="about-editorial-support-wrap" delay={280} as="div">
          <p className="about-editorial-support">
            My interests span both software and hardware. I enjoy building web applications,
            working with backend logic and databases, exploring Linux-based infrastructure,
            and learning how PC components work together in a balanced build.
          </p>
        </Reveal>

        <div className="about-editorial-exploration">
          <Reveal className="about-editorial-exploration-label" delay={360} as="div">
            <span>WHAT I ENJOY EXPLORING</span>
            <span className="about-editorial-rule" aria-hidden="true" />
          </Reveal>

          <div className="about-editorial-areas">
            {areas.map((area, index) => (
              <Reveal
                className="about-editorial-area"
                delay={410 + index * 90}
                as="article"
                key={area.title}
              >
                <span className="about-editorial-area-index">0{index + 1}</span>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="about-editorial-signoff" delay={650} as="div">
          <span className="about-editorial-signoff-line" aria-hidden="true" />
          <span>SOFTWARE · SYSTEMS · PC HARDWARE</span>
        </Reveal>
        <div className="chapter-balance" aria-hidden="true" />
      </div>
    </section>
  );
}
