import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Both portals share the canvas and the same flight clock. Only the visible
// passage subscribes to the ticker.
export function portalMotion(workshop, draw = () => {}, clear = () => {}) {
  const portals = [workshop, document.querySelector('.return-portal')].filter(Boolean);
  const passages = portals.map(portal => connectPortal(portal, draw, clear));
  const resume = () => passages.forEach(p => { if (p.isActive) p.resume(); });
  const index = new MutationObserver(resume);
  index.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', resume);
  return {
    get isActive() { return passages.some(p => p.isActive); },
    resume,
    kill() {
      index.disconnect();
      document.removeEventListener('visibilitychange', resume);
      passages.forEach(p => p.kill());
    },
  };
}

function connectPortal(portal, draw, clear) {
  const stage = portal.querySelector('.portal-window');
  const iris = stage.querySelector('.portal-iris');
  const pause = stage.querySelector('.portal-pause');
  const key = stage.querySelector('.return-key');
  const marks = stage.querySelector('.return-dial-marks');
  const currents = stage.querySelectorAll('.return-current');
  const flight = { plunge: 0 };
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const idleInterval = touch ? .032 : .0155;
  let crossing;
  let phase = .046;
  let speed = 0;
  let paused = false;
  let lastPaint = 0;
  let previous = 0;
  let trigger;
  let height = 0;
  let travel = 0;

  function paint(self) {
    const distance = self.progress * (self.end - self.start);
    const top = Math.max(0, height - distance);
    const entry = Math.min(1, distance / height);
    if (key) {
      // The dial and the 3D objects accelerate together. Only a click can
      // start the final plunge, even at the very bottom of the page.
      iris.style.transform = 'rotate(' + (-phase * 180 - 44 * flight.plunge) + 'deg)';
      marks.style.transform = 'rotate(' + (phase * 360 + 64 * flight.plunge) + 'deg)';
      currents.forEach((plate, i) => {
        const t = (phase * 2 + i / currents.length) % 1;
        const scale = .9 + .65 * t + 1.48 * t * t;
        plate.style.transform = `rotate(${i * 80 - 65 * t}deg) scale(${scale})`;
        plate.style.opacity = .56 * Math.sin(Math.PI * t) * (1 - flight.plunge);
      });
    } else {
      const ratio = gsap.utils.clamp(0, 1, (distance - height) / travel);
      flight.plunge = gsap.utils.clamp(0, 1, (ratio - .4) / .27);
      iris.style.transform = 'rotate(' + (phase * 180) + 'deg)';
    }
    const plunge = flight.plunge;
    draw(phase, -top * 10 / height, entry * (1 - Math.pow(plunge, 5)), plunge, Boolean(key));
  }

  function tick(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    speed *= Math.exp(-dt * 3.7);
    phase = (phase + dt * (.062 + speed)) % 2;
    // Keep the phase continuous on fast displays. The click-through flight
    // always uses every frame, even when the unattended loop is capped.
    const interval = speed < .001 ? idleInterval : (touch ? .0155 : 0);
    if (!crossing && time - lastPaint < interval) return;
    lastPaint = time;
    paint(trigger);
  }

  function sync(self) {
    gsap.ticker.remove(tick);
    previous = self.progress;
    speed = 0;
    if (!self.isActive || document.hidden || document.body.classList.contains('index-open')) {
      iris.style.removeProperty('will-change');
      return;
    }
    iris.style.willChange = 'transform';
    paint(self);
    if (!paused) gsap.ticker.add(tick);
  }

  trigger = ScrollTrigger.create({
    trigger: portal, start: 'top bottom',
    // The cream key fills the screen at 67%. Stop both clocks behind it.
    end: key ? 'bottom top' : () => '+=' + (window.innerHeight + .67 * (portal.offsetHeight - stage.offsetHeight)),
    onRefresh(self) {
      height = window.innerHeight;
      travel = Math.max(1, portal.offsetHeight - stage.offsetHeight);
      sync(self);
    },
    onToggle(self) {
      if (!self.isActive) clear();
      sync(self);
    },
    onUpdate(self) {
      if (!self.isActive || document.hidden || !height) return;
      if (paused) paint(self);
      else speed = Math.min(.47, speed + Math.abs(self.progress - previous) * 3.2);
      previous = self.progress;
    },
  });
  const resume = () => {
    if (trigger.isActive && (document.hidden || document.body.classList.contains('index-open'))) clear();
    sync(trigger);
  };
  const toggle = () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    resume();
  };
  stage.dataset.playing = '';
  pause.addEventListener('click', toggle);
  function takeFlight(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (crossing) return;
    crossing = flyHome(portal, key, flight, () => {
      crossing.revert();
      crossing = null;
      if (trigger.isActive) resume();
    });
  }
  key?.addEventListener('click', takeFlight);
  return {
    get isActive() { return trigger.isActive; },
    resume,
    kill() {
      crossing?.revert();
      key?.removeEventListener('click', takeFlight);
      gsap.ticker.remove(tick);
      trigger.kill();
      pause.removeEventListener('click', toggle);
      delete stage.dataset.playing;
    },
  };
}

// Match the opening to the actual key, even when only part of the dial is
// visible. Keep flying through the hand-off so the page jump stays hidden.
function flyHome(portal, key, flight, complete) {
  const wipe = portal.querySelector('.return-wipe');
  const tunnel = wipe.querySelector('.return-tunnel');
  const gate = wipe.querySelector('.return-gate');
  const glow = wipe.querySelector('.return-glow');
  const waves = wipe.querySelectorAll('.return-wave');
  const layers = wipe.querySelectorAll('.return-flight');
  const dial = portal.querySelector('.celestial-dial');
  const rect = key.getBoundingClientRect();
  const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
  const aperture = rect.width / Math.max(window.innerWidth, window.innerHeight);
  // At full size the smallest wave covers even the corners of a square.
  const zoom = 1.55 / aperture;
  const approach = t => (Math.pow(zoom, t) - 1) / (zoom - 1);
  const hold = event => event.preventDefault();
  wipe.addEventListener('wheel', hold, { passive: false });
  wipe.classList.add('is-crossing');
  const timeline = gsap.timeline({ onComplete: complete })
    .set(tunnel, { y: offset })
    .set(gate, { scale: aperture })
    .to(portal.querySelector('.portal-pause'), { autoAlpha: 0, duration: .24 }, 0)
    .to(key, { scale: .96, duration: .22, ease: 'sine.out' }, 0)
    .to(key, { scale: 1.45, opacity: 0, duration: .53, ease: 'power1.in' }, .22)
    .to([dial, key], { y: -offset, duration: 1.14, ease: 'sine.inOut' }, .14)
    .to(tunnel, { y: 0, duration: 1.14, ease: 'sine.inOut' }, .14)
    .to(flight, { plunge: 1, duration: 1.55, ease: 'power1.in' }, .1)
    .to(dial, { scale: zoom, duration: 1.5, ease: approach }, .2)
    .to(gate, { scale: 1.55, duration: 1.5, ease: approach }, .2)
    .to(gate, { opacity: 1, duration: .44, ease: 'sine.inOut' }, .25)
    .fromTo(glow, { scale: aperture }, { scale: 1.25, duration: 1.5, ease: approach }, .2)
    .to(glow, { opacity: .95, duration: .85, ease: 'sine.inOut' }, .58)
    .to(glow, { opacity: 0, duration: .85, ease: 'sine.inOut' }, 1.65);

  layers.forEach((layer, i) => {
    const start = .26 + i * .46;
    timeline
      .fromTo(layer, { scale: .045, rotation: i * 47 },
        { scale: 2.15, rotation: i * 47 - 28, duration: 1.62, ease: 'power2.in' }, start)
      .to(layer, { opacity: 1, duration: .54, ease: 'sine.inOut' }, start)
      .to(layer, { opacity: 0, duration: .5, ease: 'sine.in' }, start + 1.12);
  });

  timeline
    .call(() => window.dispatchEvent(new CustomEvent('portfolio:scroll-to-top', {
      detail: { instant: true },
    })), null, 1.76)
    .to(waves, {
      attr: { r: 153, 'stroke-width': 0 }, duration: 1.47,
      stagger: { each: .035, from: 'end' }, ease: 'sine.inOut',
    }, 1.98);
  // Only revert the flight. A context that also owns the instant scroll
  // would capture unrelated hero tweens restored during ScrollTrigger.update().
  return {
    revert() {
      timeline.revert();
      wipe.removeEventListener('wheel', hold);
      wipe.classList.remove('is-crossing');
      flight.plunge = 0;
    },
  };
}
