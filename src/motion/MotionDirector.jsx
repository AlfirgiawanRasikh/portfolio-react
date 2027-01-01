import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { setupToolkit } from './toolkitMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * One motion director for the entire portfolio.
 * Scroll-linked scenes reverse naturally because their timelines are scrubbed.
 * Desktop gets Lenis inertia; touch devices keep native scrolling.
 */
function animateStudy() {
  gsap.from('.case-intro > *, .server-sky svg', {
    y: 26, opacity: 0, duration: .83, ease: 'power3.out', stagger: .09,
  });
  gsap.to('.server-sky svg', {
    rotate: 28, scale: .86, ease: 'none',
    scrollTrigger: { trigger: '.case-hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.utils.toArray('.case-page .reveal, .case-end-link').forEach((item) => {
    gsap.from(item, {
      y: 28, opacity: .12, duration: .68, ease: 'power3.out',
      scrollTrigger: { trigger: item, start: 'top 94%', once: true },
    });
  });
  const nodes = gsap.utils.toArray('.service-map a');
  let current;
  const highlight = (node) => {
    current?.removeAttribute('aria-current');
    current = node;
    node.setAttribute('aria-current', 'location');
  };
  nodes.forEach(node => {
    ScrollTrigger.create({
      trigger: node.hash, start: 'top 44%', end: 'bottom 44%',
      onEnter: () => highlight(node), onEnterBack: () => highlight(node),
    });
  });
}

// The final paper layer expands through the camera. The next chapter is
// already in place behind the opening, including its real links and planet.
function enterProjects(portal) {
  const note = portal.querySelector('.portal-note');
  const orbit = document.querySelector('.projects-orbit');
  const cover = document.querySelector('.projects-cover');
  const aperture = cover.querySelector('.projects-aperture');
  const stage = portal.querySelector('.portal-window');
  const paperScale = () => 1.36 * Math.hypot(stage.clientWidth, stage.clientHeight) / note.offsetWidth;
  gsap.timeline({
    defaults: { ease: 'power2.out' },
    scrollTrigger: { trigger: portal, start: 'top bottom', end: 'top top', scrub: .15 },
  })
    // Separate the entrance transforms so refreshing a later chapter cannot
    // restore the small, pre-entrance scale when the flight reverses.
    .from('.portal-rings', { scale: .8, duration: 1 }, 0)
    .from('.portal-arrival', { scale: .3, autoAlpha: 0, duration: .72 }, .2)
    .from('.portal-copy > *', { opacity: 0, y: 16, duration: .35, stagger: .065 }, .52);

  gsap.set('.projects-cover-copy > *, .projects-contents a', { y: 28, autoAlpha: 0 });
  const flight = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: portal, start: 'top top', endTrigger: '#projects', end: 'top top',
      scrub: true, invalidateOnRefresh: true,
    },
  });
  flight
    .set('.portal-depth, .portal-note, .portal-eye', { willChange: 'transform' }, .31)
    .fromTo('.portal-copy', { scale: 1, autoAlpha: 1 },
      { scale: .65, autoAlpha: 0, duration: .113, ease: 'power1.in' }, .39)
    .to('.work-portal .portal-pause', { autoAlpha: 0, duration: .07 }, .445)
    .fromTo('.portal-depth', { scale: 1, rotation: 0 },
      { scale: 2.15, rotation: 24, immediateRender: false, duration: .26, ease: 'power2.in' }, .39)
    .fromTo(note, { scale: 1, rotation: 0 },
      { scale: paperScale, rotation: 12, immediateRender: false, ease: 'power2.in', duration: .26 }, .41)
    .set('.portal-depth', { visibility: 'hidden' }, .67)
    .set('.portal-depth, .portal-note', { willChange: 'auto' }, .68)
    .fromTo('.portal-eye', { scale: .035, rotation: -68, autoAlpha: 0 },
      { scale: .78, rotation: 0, autoAlpha: 1, duration: .16, ease: 'power1.out' }, .495)
    .to('.portal-eye', { scale: 2.2, autoAlpha: 0, rotation: 28, duration: .14, ease: 'power2.in' }, .625)
    .set('.portal-eye', { willChange: 'auto' }, .77)
    // Expand one textured disc instead of re-clipping the entire cover,
    // including the engraved planet and its text, on every scroll frame.
    .set([aperture, orbit], { willChange: 'transform' }, .61)
    .set('.projects-night', { willChange: 'opacity' }, .69)
    .fromTo(aperture, { scale: 0 }, {
      scale: () => 1.09 * Math.hypot(stage.clientWidth, stage.clientHeight) / aperture.offsetWidth,
      duration: .205, ease: 'power1.inOut',
    }, .69)
    .fromTo('.projects-night', { opacity: 0 }, { opacity: 1, duration: .085 }, .855)
    .set(aperture, { visibility: 'hidden' }, .945)
    .set('.projects-aperture, .projects-orbit, .projects-night', { willChange: 'auto' }, .97)
    .from(orbit, {
      x: () => (cover.clientWidth - orbit.offsetWidth) / 2 - orbit.offsetLeft,
      y: () => (stage.clientHeight - orbit.offsetHeight) / 2 - orbit.offsetTop,
      scale: .09, rotation: -54, duration: .27, ease: 'power2.inOut',
    }, .69)
    .fromTo(orbit, { opacity: 0 }, { opacity: 1, duration: .035 }, .705)
    .to('.projects-cover-copy > *', {
      y: 0, autoAlpha: 1, duration: .105, stagger: .025, ease: 'power2.out',
    }, .835)
    .to('.projects-contents a', { y: 0, autoAlpha: 1, duration: .075, stagger: { amount: .05 }, ease: 'power2.out' }, .875);
}

export default function MotionDirector({ caseStudy = false }) {
  // Web fonts can rewrap several chapters after the first GSAP measurements.
  // Observe stable layout boxes, never the animating height of the archive.
  useLayoutEffect(() => {
    let refreshFrame;
    const sizes = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    const boxes = caseStudy ? '.case-hero, .case-section' : [
      '.hero-extent', '.home-about-stack', '.experience-horizontal-scroll',
      '.projects-cover', '.projects-selection', '.toolkit-cover',
      '.toolkit-groups', '.letter-inner', '.letter-paper',
    ].join(', ');
    document.querySelectorAll(boxes).forEach(box => sizes.observe(box));
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(refreshFrame);
    };
  }, [caseStudy]);

  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      const clearToolkit = !caseStudy && setupToolkit(true);
      const scrollToTopWithoutMotion = (event) => {
        const topUrl = `${window.location.pathname}${window.location.search}#home`;
        window.history.replaceState(window.history.state, '', topUrl);
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (event.detail?.instant) document.querySelector('.chrome-crest')?.focus({ preventScroll: true });
      };
      window.addEventListener('portfolio:scroll-to-top', scrollToTopWithoutMotion);
      return () => {
        window.removeEventListener('portfolio:scroll-to-top', scrollToTopWithoutMotion);
        if (clearToolkit) clearToolkit();
      };
    }

    let lenis;
    let tickerCallback;
    let mutationObserver;
    let pointerMoveHandler;
    let startHeroOpening;
    let scrollToTopHandler;

    const touch = window.matchMedia('(pointer: coarse)').matches;
    const isDesktopPointer = window.matchMedia('(pointer: fine)').matches && window.innerWidth > 760;

    if (isDesktopPointer) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: .118,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.92,
        touchMultiplier: 1,
      });

      lenis.on('scroll', ScrollTrigger.update);
      tickerCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);

      mutationObserver = new MutationObserver(() => {
        if (document.body.classList.contains('index-open') || document.body.classList.contains('portfolio-intro-open')) lenis.stop();
        else lenis.start();
      });
      mutationObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      if (document.body.classList.contains('portfolio-intro-open')) lenis.stop();
    }

    const onAnchorClick = (event) => {
      if (!lenis || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor || anchor.closest('.index-overlay')) return;
      const id = anchor.getAttribute('href').slice(1);
      const target = id ? document.getElementById(decodeURIComponent(id)) : null;
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, {
        offset: anchor.closest('.service-map') ? -window.innerHeight * .22 : -8,
        duration: 1.2,
        onComplete: () => { if (event.detail === 0) target.focus({ preventScroll: true }); },
      });
    };
    document.addEventListener('click', onAnchorClick);

    // The centered Sailor Moon crest uses an explicit top-scroll action.
    // This avoids competing native/hash scrolling and Lenis anchor handling.
    scrollToTopHandler = (event) => {
      const topUrl = `${window.location.pathname}${window.location.search}#home`;
      window.history.replaceState(window.history.state, '', topUrl);
      if (event.detail?.instant) {
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
        else window.scrollTo({ top: 0, behavior: 'instant' });
        ScrollTrigger.update();
        document.querySelector('.chrome-crest')?.focus({ preventScroll: true });
      } else if (lenis) {
        lenis.scrollTo(0, { duration: 1.25, force: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('portfolio:scroll-to-top', scrollToTopHandler);

    const portal = document.querySelector('.work-portal');
    portal?.classList.add('is-travelling');
    const clearToolkit = !caseStudy && setupToolkit();

    const context = gsap.context(() => {
      if (caseStudy) return animateStudy();
      // 00  -  Opening: restore the slow, staggered hero reveal used before the winter range.
      // Set the opening states in a layout effect so the header/title do not flash before GSAP starts.
      gsap.set('.hero-copy, .chrome-crest, .chrome-index, .hero-scroll-prompt', { autoAlpha: 0 });
      gsap.set('.hero-title-char', { yPercent: 110, rotation: 7, autoAlpha: 0 });
      gsap.set('.snow-ridge', { yPercent: 25 });
      gsap.set('.hero__subt__dot', { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' });
      gsap.set('.hero__subt__text', { y: 11, autoAlpha: 0 });

      const opening = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      opening
        .fromTo('.hero-world-sky', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1 }, 0)
        .fromTo('.hero-stars-back', { autoAlpha: 0, y: -14 }, { autoAlpha: 0.5, y: 0, duration: 2.1 }, 0.12)
        .fromTo('.hero-stars-front', { autoAlpha: 0 }, { autoAlpha: 0.42, duration: 2.2 }, 0.18)
        .fromTo('.hero-aurora', { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 2.5 }, 0.2)
        .fromTo('.hero-horizon-glow', { autoAlpha: 0, scaleX: 0.45 }, { autoAlpha: 1, scaleX: 1, duration: 2.4 }, 0.22)
        // Keep the mountain reveal independent: WorldStage animates FBX peaks from left to right.
        // The parent fades/lifts in; its clip-path is reserved for the About cover below.
        .to('.snow-ridge', { yPercent: 0, duration: 1.62 }, .64)
        .from('.snow-walker', { scale: .38, opacity: 0, duration: 1.45, transformOrigin: '50% 98%' }, .93)
        .fromTo('.hero-copy', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.05 }, 2.16)
        .fromTo('.hero__subt__dot', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.68, stagger: 0.13, ease: 'back.out(1.7)' }, 2.27)
        .fromTo('.hero__subt__text', { y: 11, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out' }, 2.33)
        // Preserve the former dune-era name animation: long lift, gentle rotation settle, slow word stagger.
        .to('.hero-title-char', { yPercent: 0, rotation: 0, autoAlpha: 1, duration: 1.05,
          stagger: { amount: .8, from: 'edges' }, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }, 2.38)
        // Sailor Moon enters on the same late beat as the old moon crest/header.
        .fromTo('.chrome-crest', { autoAlpha: 0, y: -16, scale: 0.92, rotate: -3 }, { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: 0.95, ease: 'power3.out' }, 3.15)
        .fromTo('.chrome-index', { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 3.22)
        .fromTo('.hero-scroll-prompt', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 3.36);

      // Do not start the hero sequence under the intro screen. The Enter Site
      // action starts the exact same staggered title and Sailor Moon entrance.
      startHeroOpening = (event) => {
        if (event.detail?.returning) opening.progress(1);
        else opening.restart();
      };
      window.addEventListener('portfolio:intro-enter', startHeroOpening, { once: true });

      // Living atmosphere: loops only while the opening is in view.
      const horizonPulse = gsap.to('.hero-horizon-glow', {
        scaleX: 1.12,
        opacity: 0.78,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        paused: true,
      });
      const starsTwinkle = gsap.to('.hero-stars-back', {
        opacity: 0.72,
        x: 8,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        paused: true,
      });
      const sailorFloat = gsap.to('.sailor-moon-mark', {
        y: -3,
        rotate: 1.8,
        transformOrigin: '50% 50%',
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        paused: true,
      });
      const fabric = gsap.to('.scarf-tail', {
        rotate: -13, scaleY: .75, transformOrigin: '58.67% 19.6%', repeat: -1, yoyo: true,
        ease: 'sine.inOut', duration: 1.32, paused: true,
      });
      const sky = [horizonPulse, starsTwinkle, sailorFloat, fabric];
      ScrollTrigger.create({
        trigger: '.hero-extent',
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => sky.forEach(animation => animation.paused(!self.isActive)),
      });

      // Hero: the landscape rises, turns and scales with scroll; reverse scroll reverses it.
      const heroScroll = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.15,
        },
      });
      heroScroll
        .to('.hero-horizon-glow', { scale: 1.34, y: -28, autoAlpha: 0.92, ease: 'none' }, 0);

      gsap.to('.snow-ridge', {
        y: () => -window.innerHeight * .68, scale: 1.17, ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
      });

      // About moves one viewport during this transition. Clip only the
      // foreground. The title clears the paper before the two meet.
      gsap.timeline({
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top top', scrub: true },
        defaults: { ease: 'none' },
      })
        .fromTo('.hero-overlay-layer', { clipPath: 'inset(0 0 0% 0)' },
          { clipPath: 'inset(0 0 100% 0)', duration: 1 }, 0)
        .to('.hero-copy', { yPercent: -545, duration: 1 }, 0)
        .to('.hero-title, .hero-eyebrow', { opacity: 0, duration: .39 }, 0);

      // The About chapter physically covers the Scroll to Explore prompt.
      // Drive every visual value from ScrollTrigger progress so the prompt is
      // restored reliably when scrolling back up. Avoid autoAlpha here: its
      // discrete visibility:hidden state can leave the prompt hidden after a
      // scrubbed transition is interrupted or reversed.
      const heroScrollPrompt = document.querySelector('.hero-scroll-prompt');
      if (heroScrollPrompt) {
        gsap.fromTo(heroScrollPrompt, {
          opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)',
        }, {
          opacity: 0, y: -8, clipPath: 'inset(0% 0% 100% 0%)',
          ease: 'none', immediateRender: false,
          scrollTrigger: {
            trigger: '.about-chapter', start: 'top bottom', end: 'top 88%', scrub: true,
            onLeave: () => { heroScrollPrompt.style.pointerEvents = 'none'; },
            onEnterBack: () => { heroScrollPrompt.style.pointerEvents = ''; },
            onLeaveBack: () => { heroScrollPrompt.style.pointerEvents = ''; },
          },
        });
      }

      // Pointer drift is deliberately low-amplitude, like a slow floating diorama.
      const pointerTargets = gsap.utils.toArray('.about-illustration');
      if (isDesktopPointer && pointerTargets.length) {
        const pointerX = pointerTargets.map((node) => gsap.quickTo(node, 'x', { duration: 2.4, ease: 'power2.out' }));
        const pointerY = pointerTargets.map((node) => gsap.quickTo(node, 'y', { duration: 2.8, ease: 'power2.out' }));
        pointerMoveHandler = (event) => {
          const px = (event.clientX / window.innerWidth - 0.5) * 2;
          const py = (event.clientY / window.innerHeight - 0.5) * 2;
          pointerX.forEach((quick, index) => quick(px * (index % 2 ? -7 : 7)));
          pointerY.forEach((quick, index) => quick(py * (index % 2 ? 4 : -4)));
        };
        window.addEventListener('pointermove', pointerMoveHandler, { passive: true });
      }

      // 01  -  About illustration rises into view and drifts out as the chapter passes.
      gsap.from('.about-editorial-lead span', {
        opacity: .23, stagger: .09, duration: .32, ease: 'none',
        scrollTrigger: { trigger: '.about-editorial-lead', start: 'top 86%', end: 'bottom 56%', scrub: .2 },
      });
      const garden = document.querySelector('.about-illustration svg');
      if (garden) gsap.fromTo(garden,
        { y: 130, rotate: -5, scale: 0.88, transformOrigin: '50% 80%' },
        { y: -35, rotate: 3, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.about-chapter', start: 'top bottom', end: 'bottom top', scrub: 1 } },
      );

      // The paper edge recedes as the stars and the airship come into view.
      gsap.fromTo('.experience-curve-surface',
        { scaleY: 1.46 }, {
          scaleY: .53, transformOrigin: 'top', ease: 'power1.inOut',
          scrollTrigger: { trigger: '#experience', start: 'top bottom', end: 'top top', scrub: true },
        });
      gsap.timeline({
        scrollTrigger: { trigger: '#experience', start: 'top 96%', end: 'top -16%', scrub: .12 },
        defaults: { ease: 'none', duration: 1 },
      })
        .fromTo('#work-trail', { attr: { 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 } },
          { attr: { 'stroke-dashoffset': 0 } }, 0)
        .fromTo('.work-comet', { offsetDistance: '0%' }, { offsetDistance: '100%' }, 0)
        .from('.work-starlight', { opacity: 0, duration: .34 }, .19)
        .to('.work-dawn', { opacity: 0, duration: .24 }, .76);
      // Measure the section in normal flow. A sticky child already pinned
      // during a viewport resize would give the wrong entrance position.
      const flight = gsap.timeline({
        scrollTrigger: { trigger: '.experience-horizontal-scroll', start: 'top 81%', end: 'top top', scrub: .18 },
        defaults: { ease: 'power2.out' },
      });
      if (touch) {
        // Move the printed landscape as one layer, keeping the 3D airship independent.
        flight.from('.flight-print', { y: 52, opacity: .15, duration: 1.25 }, 0);
      } else {
        flight.from('.flight-moon', { y: 178, opacity: .12, duration: 1.32 }, 0)
          .from('.flight-lights', { opacity: 0, duration: .77 }, .19)
          .from('.flight-distance', { y: 45, x: -32, opacity: 0, duration: 1.05 }, .04)
          .from('.flight-peaks', { y: 92, opacity: 0, duration: 1 }, .09)
          .from('.flight-valley', { y: 148, opacity: 0, duration: .94 }, .21);
      }
      flight.from('.experience-section-label, #experience-title, #experience-title em, .experience-introduction-copy',
        { y: 38, opacity: 0, duration: .69, stagger: .11 }, .07);

      enterProjects(portal);
      const cover = document.querySelector('.toolkit-cover');
      gsap.timeline({
        scrollTrigger: { trigger: '#capabilities', start: 'top 78%', end: 'top 6%', scrub: .23 },
        defaults: { ease: 'power3.out', duration: .8 },
      })
        .from('.toolkit-sun', { rotation: -30, scale: .43, opacity: 0, duration: 1.12 }, 0)
        .from('.toolkit-trail', { rotation: -20, scale: .81, opacity: 0, duration: 1.32 }, .14)
        .from(cover.querySelectorAll('.toolkit-chapter, h2 > *, .toolkit-lead, .toolkit-explore'), {
          y: 32, opacity: 0, stagger: .09,
        }, .08);

      gsap.fromTo('.letter-skyline', { scaleY: 2.2 }, {
        scaleY: .52, ease: 'none',
        scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top top', scrub: true },
      });

      gsap.timeline({
        scrollTrigger: { trigger: '#contact', start: 'top 82%', once: true },
        defaults: { ease: 'power3.out' },
      })
        .from('.letter-kicker, .letter-copy h2 > *, .letter-invite', {
          y: 26, opacity: .12, duration: .76, stagger: .075,
        }, 0)
        .from('.letter-moon', { yPercent: 10.8, opacity: 0, duration: 1.2 }, .05)
        .from('.letter-sky', { opacity: 0, rotation: -14, transformOrigin: '55% 50%', duration: 1.3 }, .1);

      // The fixed crest stays clear as the letter slides up underneath it.
      const message = document.querySelector('.letter-message');
      const crest = document.querySelector('.site-chrome');
      gsap.fromTo(message, { clipPath: 'inset(0% -14px -14px)' }, {
        clipPath: 'inset(100% -14px -14px)', ease: 'none',
        scrollTrigger: {
          trigger: message, start: () => 'top ' + crest.offsetHeight,
          end: () => 'bottom ' + crest.offsetHeight, scrub: true,
        },
      });

      gsap.from('.letter-thanks, .letter-links > *', {
        opacity: .35, y: 16, stagger: .08, duration: .68, ease: 'power3.out',
        scrollTrigger: { trigger: '.letter-paper', start: 'top 84%', once: true },
      });

      // Keep the cover shut until it has actually entered the viewport.
      gsap.timeline({
        scrollTrigger: touch
          ? { trigger: '.book-scene', start: 'center 96%', end: 'center 60%', scrub: .28 }
          : { trigger: '.book-scene', start: 'center 86%', endTrigger: '#contact', end: 'bottom bottom', scrub: .44 },
      })
        .from('.field-book', { xPercent: -20, yPercent: -13, rotationZ: -10, rotationX: 14, rotationY: -30, scale: .72, duration: 1, ease: 'power1.inOut' }, 0)
        .from('.leaf-left', { rotationY: 171, duration: 1, ease: 'power1.inOut' }, 0)
        .from('.book-spark', { y: 82, opacity: 0, scale: .3, stagger: .045, duration: .3 }, .54);

      // Staggered letter/heading reveals are linked to chapter entry.
      gsap.utils.toArray('.reveal').forEach((element) => {
        if (element.closest('.hero-section')) return;
        const reveal = { y: 0, autoAlpha: 1, duration: touch ? .55 : .9, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%', toggleActions: 'play none none reverse' } };
        if (touch) gsap.fromTo(element, { y: 20, autoAlpha: 0 }, reveal);
        else gsap.fromTo(element, { y: 38, autoAlpha: 0, clipPath: 'inset(0 0 14% 0)' },
          { ...reveal, clipPath: 'inset(0 0 0% 0)' });
      });

      // Active chapter drives a small global scene-progress signal for future layers.
      gsap.utils.toArray('.chapter, .closing-chapter').forEach((chapter, index) => {
        ScrollTrigger.create({
          trigger: chapter,
          start: 'top 70%',
          end: 'bottom 30%',
          onEnter: () => document.documentElement.style.setProperty('--active-chapter', String(index)),
          onEnterBack: () => document.documentElement.style.setProperty('--active-chapter', String(index)),
        });
      });
    });

    return () => {
      mutationObserver?.disconnect();
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('portfolio:scroll-to-top', scrollToTopHandler);
      if (pointerMoveHandler) window.removeEventListener('pointermove', pointerMoveHandler);
      window.removeEventListener('portfolio:intro-enter', startHeroOpening);
      if (clearToolkit) clearToolkit();
      context.revert();
      portal?.classList.remove('is-travelling');
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        if (tickerCallback) gsap.ticker.remove(tickerCallback);
        lenis.destroy();
      }
    };
  }, [caseStudy]);

  return null;
}
