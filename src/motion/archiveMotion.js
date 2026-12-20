import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// The shared canvas lives outside the expanding paper. Give it the same
// progress and vertical displacement without measuring the DOM on each tick.
export const archiveFrames = new WeakMap();

export function animateArchive(details, motion) {
  const panel = details.querySelector('.archive-pages');
  const opening = !details.open || details.hasAttribute('data-closing');
  details.toggleAttribute('data-closing', !opening);
  panel.inert = !opening;

  if (!motion.current) {
    details.open = true;
    const height = panel.scrollHeight;
    const tools = document.querySelector('.toolkit-model');
    const models = panel.querySelectorAll('[data-project-model]');
    const page = { height: 0, reveal: 0 };
    const origin = tools && tools.getBoundingClientRect().top + window.scrollY - height;
    if (tools) archiveFrames.set(tools, { page, origin });
    models.forEach(model => archiveFrames.set(model, { page }));

    function finish(open) {
      motion.current = null;
      timeline.revert();
      panel.style.removeProperty('height');
      if (tools) archiveFrames.delete(tools);
      models.forEach(model => archiveFrames.delete(model));
      panel.inert = false;
      details.removeAttribute('data-closing');
      details.open = open;
      // Closing sends a native toggle event. Opening already sent it at the start.
      if (open && details.isConnected) ScrollTrigger.refresh();
    }

    const first = panel.firstElementChild;
    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => finish(true),
      onReverseComplete: () => finish(false),
      onUpdate: () => { panel.style.height = page.height + 'px'; },
    });
    timeline
      .to(page, { height, duration: .82, ease: 'power1.inOut' }, 0)
      .to(page, { reveal: 1, duration: .48, ease: 'power2.out' }, .28)
      .from(first.querySelector('.project-visual'), { opacity: 0, duration: .42 }, .24)
      .from(first.querySelectorAll('.project-copy > *'), {
        opacity: 0, y: 18, stagger: .05, duration: .38, ease: 'power2.out',
      }, .24);
    motion.current = { timeline, dispose: () => finish(false) };
    timeline.progress(opening ? 0 : 1, true);
    panel.style.height = page.height + 'px';
  }

  const { timeline, dispose } = motion.current;
  if (opening) timeline.timeScale(1).play();
  else if (!timeline.time()) dispose();
  else timeline.timeScale(1.65).reverse();
}
