import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { workFrames } from './workMotion';

export function setupToolkit(reducedMotion = false) {
  const section = document.querySelector('#capabilities');
  const chapters = section.querySelector('.toolkit-groups');
  const groups = [...chapters.children];
  const dial = section.querySelector('.toolkit-dial');
  const links = dial.querySelectorAll('a');
  const prints = dial.querySelectorAll('.skill-print');
  const needle = dial.querySelector('.toolkit-needle');
  const model = section.querySelector('.toolkit-model');
  const frame = {};
  workFrames.set(model, frame);
  function positionTools(trigger) {
    frame.top = frame.origin - window.scrollY;
    frame.bottom = frame.top + frame.height;
    frame.turn = reducedMotion ? 0 : trigger.progress - .5;
    frame.arrival = reducedMotion ? 1 : Math.min(1, trigger.progress / frame.openAt);
  }
  let active = -1;
  let stops = [];

  // The chapters flow vertically. Only measure their boundaries on refresh.
  function updateDial(trigger) {
    const y = trigger.progress * (trigger.end - trigger.start);
    const next = Math.max(0, stops.findLastIndex(top => y >= top));
    if (next === active) return;
    links[active]?.removeAttribute('aria-current');
    prints[active]?.classList.remove('is-current');
    links[next].setAttribute('aria-current', 'location');
    prints[next].classList.add('is-current');
    needle.style.transform = `rotate(${next * 360 / links.length}deg)`;
    active = next;
  }

  const context = gsap.context(() => {
    // This anchor stays in normal flow. Reuse the miniature renderer and
    // only read its bounds when the page layout changes.
    ScrollTrigger.create({
      trigger: model, start: 'top bottom', end: 'bottom top',
      onRefresh(trigger) {
        const { width, height, left, top } = model.getBoundingClientRect();
        const openAt = window.innerHeight < 520 ? .36 : .44;
        Object.assign(frame, { width, height, left, openAt, origin: top + window.scrollY });
        positionTools(trigger);
      },
      onUpdate: positionTools,
    });
    ScrollTrigger.create({
      trigger: chapters, start: 'top 52%', end: 'bottom 52%',
      onRefresh(trigger) {
        stops = groups.map(group => group.offsetTop);
        updateDial(trigger);
      },
      onUpdate: updateDial,
    });
    if (reducedMotion) return;

    gsap.from(dial, {
      scale: .82, opacity: 0, rotation: -12, ease: 'power2.out',
      scrollTrigger: { trigger: chapters.parentElement, start: 'top 98%', end: 'top 49%', scrub: .2 },
    });
    groups.forEach(group => {
      gsap.timeline({
        scrollTrigger: { trigger: group, start: 'top 89%', once: true },
        defaults: { ease: 'power3.out' },
      })
        .from(group.querySelectorAll('.skill-print, .toolkit-folio, h3'), {
          opacity: 0, y: 24, duration: .62, stagger: .055,
        })
        .from(group.querySelectorAll('li'), { opacity: 0, y: 10, duration: .43, stagger: .032 }, .17);
    });
  }, section);

  return () => {
    context.revert();
    workFrames.delete(model);
    links[active]?.removeAttribute('aria-current');
    prints[active]?.classList.remove('is-current');
    needle.style.removeProperty('transform');
  };
}
