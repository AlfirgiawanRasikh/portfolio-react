import { profile } from '../data/portfolio';
import { HeroWorld } from '../components/WorldArtwork';
import SnowRidge from '../components/SnowRidge';
import '../styles/hero-title-layout.css';
import '../styles/night-journey.css';

export default function Home() {
  const nameParts = profile.name.toUpperCase().split(' ');

  return (
    <>
      <span className="hero-extent" aria-hidden="true" />
      <section id="home" className="hero-section">
        <HeroWorld />
        <div className="hero-copy">
          <div className="hero__subt__wrap hero-eyebrow" aria-label="The Digital World Of">
            <div className="hero__subt__dot" aria-hidden="true" />
            <div className="hero__subt__text">THE DIGITAL WORLD OF</div>
            <div className="hero__subt__dot" aria-hidden="true" />
          </div>
          <h1 className="hero-title" aria-label={profile.name.toUpperCase()}>
            {nameParts.map((part, wordIndex) => (
              <span
                className="hero-title-word"
                key={`${part}-${wordIndex}`}
                style={{ '--word-weight': part.length }}
                aria-hidden="true"
              >
                {Array.from(part).map((character, characterIndex) => (
                  <span className="hero-title-char" key={`${character}-${characterIndex}`}>
                    {character}
                  </span>
                ))}
              </span>
            ))}
          </h1>
        </div>
      </section>
      <div className="hero-overlay-layer">
        <SnowRidge />
        <a href="#about" className="hero-scroll-prompt" aria-label="Scroll to Explore">
          <span className="hero-scroll-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" focusable="false">
              <path d="M8 3.1v8.8m0 0 3.25-3.25M8 11.9 4.75 8.65" />
            </svg>
          </span>
          <span className="hero-scroll-label">Scroll to Explore</span>
        </a>
      </div>
    </>
  );
}
