import { ScrollTrigger } from 'gsap/ScrollTrigger';

// WorldStage reads these same coordinates, even between two scroll events.
// All position measurements happen on refresh, never in a render loop.
export const workFrames = new WeakMap();
const clamp = x => Math.min(1, Math.max(0, x));

export function setupWork(section) {
  const area = section.querySelector('.experience-horizontal-scroll');
  const sticky = area.firstElementChild;
  const track = section.querySelector('.experience-horizontal-track');
  const line = section.querySelector('.experience-journey-line-path');
  const progress = section.querySelector('.experience-progress-track span');
  const counter = section.querySelector('.experience-counter');
  const chapters = Array.from(section.querySelectorAll('[data-slide-index]'), slide => {
    const art = slide.querySelector('.work-miniature, .work-airship');
    const frame = {};
    workFrames.set(art, frame);
    return { slide, art, frame, sky: slide.querySelector('.work-print') };
  });
  const count = chapters.length - 1;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lengths = [], ends = [0];
  let width, height, top, travel, horizontal;
  let shift = 0, lastExit = -1;
  let current = -1;

  function update() {
    if (!width) return;
    const distance = window.scrollY - top;
    const t = horizontal ? clamp(distance / travel) : 0;
    const position = t * count;
    // Ease through the spaces between chapters, slowing naturally at each title.
    const page = position - .54 * Math.sin(position * Math.PI * 2) / (Math.PI * 2);
    const exit = horizontal ? clamp((distance - travel) / 320) : 0;
    const stageY = horizontal
      ? Math.max(0, -distance) - Math.max(0, distance - travel - 320)
      : -distance;
    const offset = page * width;
    if (horizontal && (shift !== offset || exit !== lastExit)) {
      shift = offset;
      track.style.transform = `translate3d(${-shift}px,0,0)`;
      progress.style.transform = `scaleX(${(page + .16 * exit) / (count + .16)})`;
      // The curled end and arrow belong to the same pre-drawn stroke.
      const leg = Math.floor(page);
      const draw = ends[leg] + lengths[leg] * (leg === count ? exit : page - leg);
      const lift = 180 * clamp((t - .5) / .16);
      line.style.strokeDasharray = `${draw - lift} ${ends.at(-1) + 1}`;
      line.style.strokeDashoffset = -lift;
      lastExit = exit;
      const next = Math.round(page);
      if (next !== current) {
        current = next;
        counter.textContent = next ? `0${next} / 0${count}` : 'INTRO';
      }
    }
    chapters.forEach(({ slide, sky, frame }, i) => {
      frame.left = frame.x - shift;
      frame.top = frame.y + stageY;
      frame.bottom = frame.top + frame.height;
      const delta = horizontal && i ? i - page : (frame.top + frame.height / 2 - height / 2) / height;
      frame.turn = reduced.matches ? 0 : Math.max(-1, Math.min(1, delta));
      frame.arrival = reduced.matches ? 1 : clamp(1.28 - delta * (horizontal ? 1.65 : 2.2));
      if (!i) {
        frame.turn = horizontal ? -Math.min(1,page) : 0;
        if (!reduced.matches) frame.arrival = clamp(1 - Math.max(0, delta) * 1.95);
      }
      if (!frame.revealed && frame.arrival > (horizontal ? .49 : .07)) {
        frame.revealed = true;
        slide.classList.add('is-active');
      }
      if (sky && frame.turn !== frame.previous) {
        sky.style.transform = `translateY(${Math.abs(frame.turn) * 4}%) scale(${1 - .16 * Math.abs(frame.turn)})`;
        frame.previous = frame.turn;
      }
    });
  }

  function measure() {
    width = area.clientWidth;
    height = window.innerHeight;
    horizontal = getComputedStyle(sticky).position === 'sticky';
    if (horizontal && !lengths.length) {
      for (const leg of section.querySelectorAll('.experience-leg')) {
        lengths.push(leg.getTotalLength());
        ends.push(ends.at(-1) + lengths.at(-1));
      }
    }
    travel = horizontal ? area.offsetHeight - sticky.offsetHeight - 320 : 0;
    top = area.getBoundingClientRect().top + window.scrollY;
    const origin = sticky.getBoundingClientRect();
    lastExit = -1;
    for (const { art, frame } of chapters) {
      const box = art.getBoundingClientRect();
      frame.x = box.left + (horizontal ? shift : 0);
      frame.y = box.top - origin.top;
      frame.width = box.width;
      frame.height = box.height;
    }
    if (!horizontal) {
      shift = 0;
      track.style.transform = '';
    }
    update();
  }

  const trigger = ScrollTrigger.create({
    trigger: area, start: 'top bottom', end: 'bottom top',
    onRefresh: measure, onUpdate: update,
  });
  // Late font loads can change the preceding chapter's height, especially
  // on a phone. Refresh the cached page origin only on layout changes.
  const sizes = new ResizeObserver(() => trigger.refresh());
  sizes.observe(sticky);
  if (section.previousElementSibling) sizes.observe(section.previousElementSibling);
  reduced.addEventListener('change', measure);
  return () => {
    sizes.disconnect();
    trigger.kill();
    reduced.removeEventListener('change', measure);
    chapters.forEach(({ art }) => workFrames.delete(art));
  };
}
