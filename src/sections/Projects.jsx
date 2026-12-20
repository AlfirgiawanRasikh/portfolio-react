import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animateArchive } from '../motion/archiveMotion';
import ProjectArtwork from '../components/ProjectArtwork';
import ProjectsSky from '../components/ProjectsSky';
import { projects } from '../data/portfolio';
import '../styles/projects-editorial.css';

// Keep the original showcase open. Give every other record the same presentation
// in the archive, preserving source order within each group.
const selected = [];
const archive = [];
for (const project of projects) {
  if (project.featured) selected.push(project);
  else archive.push(project);
}

function followContents(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (target instanceof HTMLDetailsElement && (!target.open || target.hasAttribute('data-closing'))) {
    target.querySelector('summary').click();
  }
  // Lenis handles scrolling on desktop. Move keyboard focus to the same entry.
  if (event.detail === 0) {
    (target?.querySelector('summary') ?? target)?.focus({ preventScroll: true });
  }
}

function ProjectLinks({ project }) {
  return (
    <div className="project-actions">
      {project.live && (
        <a href={project.live} target="_blank" rel="noreferrer" aria-label={`Live site for ${project.title}`}>
          Live site <span aria-hidden="true">↗</span>
        </a>
      )}
      {project.repository && (
        <a href={project.repository} target="_blank" rel="noreferrer" aria-label={`Repository for ${project.title}`}>
          Repository <span aria-hidden="true">↗</span>
        </a>
      )}
      {project.caseStudy && (
        <Link to={project.caseStudy} aria-label={`Case study for ${project.title}`}>
          Case study <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

function ProjectSpread({ project }) {
  const id = `project-${project.art}`;
  return (
    <article className="project-spread" id={id} aria-labelledby={`${id}-title`} tabIndex={-1}>
      <div className="project-spread-inner">
        <div className="project-visual" data-project-model={project.art}>
          <svg className="project-trail" viewBox="0 0 760 560" fill="none" aria-hidden="true">
            <ellipse cx="380" cy="280" rx="358" ry="259" stroke="currentColor" strokeWidth="2.8"
              strokeLinecap="round" strokeDasharray=".1 12" transform="rotate(-14 380 280)" />
            <path d="M11 372C-36 115 720-117 744 110C759 255 583 478 257 527C158 542 92 531 71 503C45 469 92 444 109 478C122 504 79 541 26 539"
              stroke="currentColor" strokeWidth="1.4" />
            <circle cx="592" cy="28" r="5" fill="currentColor" />
            <circle cx="11" cy="372" r="4" fill="currentColor" />
          </svg>
          <div className="project-fallback">
            <ProjectArtwork type={project.art} />
          </div>
        </div>
        <div className="project-copy">
          <div className="project-label">
            <span className="project-number">{project.number}</span>
            {project.category}
            <span className="project-year">{project.year}</span>
          </div>
          <h3 id={`${id}-title`}>{project.title}</h3>
          <p>{project.description}</p>
          <ul className="project-stack" aria-label="Technology stack">
            {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const section = useRef(null);
  const motion = useRef(null);

  useEffect(() => () => motion.current?.dispose(), []);

  function toggleArchive(event) {
    if (!motion.current && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    animateArchive(event.currentTarget.parentElement, motion);
  }

  useEffect(() => {
    // Experience finishes measuring its scroll height after the first jump.
    if (window.location.hash !== '#projects') return;
    const restoreIndex = () => section.current?.scrollIntoView({ behavior: 'instant' });
    window.addEventListener('portfolio:intro-enter', restoreIndex, { once: true });
    return () => window.removeEventListener('portfolio:intro-enter', restoreIndex);
  }, []);

  return (
    <section ref={section} id="projects" className="chapter projects-chapter projects-editorial" aria-labelledby="projects-editorial-title" tabIndex={-1}>
      <div className="projects-entry">
        <header className="projects-cover">
          <div className="projects-aperture" aria-hidden="true" />
          <div className="projects-night" aria-hidden="true" />
          <div className="projects-cover-main">
            <div className="projects-cover-copy">
              <p className="project-label"><span className="project-number">03</span>The workshop</p>
              <h2 id="projects-editorial-title">
                Projects<em>.</em>
              </h2>
              <p className="projects-lead">Applications, backend services and the infrastructure that keeps them running.</p>
            </div>
            <div className="projects-orbit"><ProjectsSky /></div>
            <nav className="projects-contents" aria-label="Jump to a project">
              {selected.map((project) => (
                <a key={project.number} href={`#project-${project.art}`} onClick={followContents}>
                  <span>{project.number}</span>
                  {project.title}
                  <b aria-hidden="true">↘</b>
                </a>
              ))}
              {archive.length > 0 && (
                <a href="#project-archive" onClick={followContents}>
                  <span>+{archive.length}</span> Archive <b aria-hidden="true">↘</b>
                </a>
              )}
            </nav>
          </div>
        </header>
      </div>

      <div className="projects-selection">
        {selected.map((project) => <ProjectSpread key={project.number} project={project} />)}
      </div>

      {archive.length > 0 && (
        <details id="project-archive" className="projects-archive" onToggle={() => {
          if (!motion.current) ScrollTrigger.refresh();
        }}>
          <summary onClick={toggleArchive}>
            <span>Project <em>archive</em></span>
            <span className="project-label">
              <span className="archive-show">Show {archive.length} more projects</span>
              <span className="archive-hide">Close archive</span>
              <b aria-hidden="true" />
            </span>
          </summary>
          <div className="archive-pages" onFocus={() => motion.current?.timeline.progress(1)}>
            {archive.map((project) => <ProjectSpread key={project.number} project={project} />)}
          </div>
        </details>
      )}
    </section>
  );
}
