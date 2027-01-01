import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function HeroWorld() {
  const ref = useRef(null);
  const particleCanvasRef = useRef(null);

  // A single smoothed pointer signal drives all hero layers and the header mark.
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !finePointer) return undefined;

    let moving = false;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    const targets = [root.closest('.hero-section'), document.querySelector('.hero-overlay-layer'), document.querySelector('.site-chrome')].filter(Boolean);
    const start = () => {
      if (moving) return;
      moving = true;
      gsap.ticker.add(animate);
    };
    const onMove = (event) => {
      if (root.classList.contains('is-offscreen')) return;
      tx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      ty = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      start();
    };
    const onPointerLeave = () => { tx = 0; ty = 0; start(); };
    const animate = () => {
      x += (tx - x) * 0.045;
      y += (ty - y) * 0.045;
      root.style.setProperty('--pointer-x', `${x.toFixed(4)}`);
      root.style.setProperty('--pointer-y', `${y.toFixed(4)}`);
      for (const target of targets) {
        target.style.setProperty('--scene-pointer-x', x.toFixed(4));
        target.style.setProperty('--scene-pointer-y', y.toFixed(4));
      }
      if (Math.abs(tx - x) + Math.abs(ty - y) < .00005) {
        gsap.ticker.remove(animate);
        moving = false;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onPointerLeave);
      gsap.ticker.remove(animate);
      root.style.removeProperty('--pointer-x');
      root.style.removeProperty('--pointer-y');
      for (const target of targets) {
        target.style.removeProperty('--scene-pointer-x');
        target.style.removeProperty('--scene-pointer-y');
      }
    };
  }, []);

  // Lightweight canvas particles create a gentle golden meteor-dust fall.
  useEffect(() => {
    const root = ref.current;
    const canvas = particleCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let lastTime = 0;
    let particles = [];

    const random = (min, max) => min + Math.random() * (max - min);
    const createParticles = () => {
      const count = Math.min(88, Math.max(34, Math.round(width / 22)));
      particles = Array.from({ length: count }, () => ({
        x: random(0, width),
        y: random(0, height),
        radius: random(0.65, 1.55),
        speed: random(16, 42),
        drift: random(-7, 7),
        tail: random(2, 6),
        alpha: random(0.22, 0.7),
        phase: random(0, Math.PI * 2),
        twinkle: random(0.7, 1.8),
      }));
    };

    const draw = (timestamp = 0) => {
      const delta = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.04) : 0;
      lastTime = timestamp || lastTime;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'screen';

      particles.forEach((particle) => {
        if (!reduced) {
          particle.y += particle.speed * delta;
          particle.x += particle.drift * delta;
          if (particle.y > height + 10) {
            particle.y = random(-24, -5);
            particle.x = random(0, width);
          }
          if (particle.x < -8) particle.x = width + 4;
          if (particle.x > width + 8) particle.x = -4;
        }

        const shimmer = 0.72 + Math.sin(timestamp * 0.001 * particle.twinkle + particle.phase) * 0.22;
        const alpha = Math.max(0.08, particle.alpha * shimmer);
        context.beginPath();
        context.moveTo(particle.x - particle.drift * 0.035, particle.y - particle.tail);
        context.lineTo(particle.x, particle.y + 1.2);
        context.strokeStyle = `rgba(238, 194, 105, ${alpha * 0.42})`;
        context.lineWidth = Math.max(0.55, particle.radius * 0.7);
        context.stroke();

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 221, 145, ${alpha})`;
        context.fill();
      });

      context.globalCompositeOperation = 'source-over';
    };

    const resize = () => {
      const bounds = root.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      if (width === bounds.width && height === bounds.height && ratio === pixelRatio && particles.length) return;
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      pixelRatio = ratio;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      createParticles();
      if (reduced) draw(0);
    };

    resize();
    const interval = 1000 / (window.matchMedia('(pointer: coarse)').matches ? 30 : 60);
    const tick = (seconds) => {
      if (seconds * 1000 - lastTime >= interval - 1) draw(seconds * 1000);
    };
    let inView = false;
    const syncSky = () => {
      const visible = inView && !document.hidden && !document.body.matches('.portfolio-intro-open, .index-open');
      root.classList.toggle('is-offscreen', !visible);
      if (visible && !reduced) {
        lastTime = 0;
        gsap.ticker.add(tick);
      } else {
        gsap.ticker.remove(tick);
      }
    };
    const layers = new MutationObserver(syncSky);
    layers.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', syncSky);
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncSky();
    });
    // A sticky sky is still intersecting when the paper has covered it.
    visibility.observe(document.querySelector('.hero-extent') || root);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(root);
    if (!observer) window.addEventListener('resize', resize, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      visibility.disconnect();
      layers.disconnect();
      document.removeEventListener('visibilitychange', syncSky);
      root.classList.remove('is-offscreen');
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      context.clearRect(0, 0, width, height);
    };
  }, []);

  return (
    <div className="hero-world" ref={ref} aria-hidden="true">
      <div className="hero-world-sky" />
      <div className="hero-aurora" aria-hidden="true">
        <span className="aurora-curtain aurora-curtain-one" />
        <span className="aurora-curtain aurora-curtain-two" />
        <span className="aurora-curtain aurora-curtain-three" />
      </div>
      <div className="hero-stars hero-stars-back" />
      <div className="hero-stars hero-stars-front"><span /><span /><span /></div>
      <div className="hero-horizon-glow" />
      <div className="hero-mountain-anchor" aria-hidden="true" />
      <svg className="hero-landscape" viewBox="0 0 1600 780" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="duneCream" x1="0" x2="0.15" y1="0" y2="1">
            <stop offset="0" stopColor="#fff5d9" />
            <stop offset="1" stopColor="#e9dcb8" />
          </linearGradient>
          <linearGradient id="duneShade" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#101018" />
            <stop offset="1" stopColor="#24232b" />
          </linearGradient>
          <pattern id="duneDots" width="13" height="13" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="4" r=".75" fill="#28252a" opacity=".45" />
            <circle cx="10" cy="10" r=".5" fill="#28252a" opacity=".28" />
          </pattern>
          <clipPath id="frontDuneClip"><path d="M0 425 C145 375 245 405 355 382 C500 350 610 385 730 352 C850 318 930 365 1045 375 C1170 386 1270 348 1385 378 C1485 405 1540 388 1600 410 L1600 780 0 780Z" /></clipPath>
          <filter id="grainFilter"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" stitchTiles="stitch" /></filter>
        </defs>
        <g className="terrain-motion" data-scene-layer="terrain">
          {/* Distant ridge: separate depth plane */}
          <g className="terrain-distant" data-depth="0.18">
            {/* Keep only a faint distant contour; the old solid navy ridge made a hard band above the cream dune. */}
            <path d="M0 505 C180 435 285 455 425 452 C560 448 665 482 800 446 C945 408 1050 445 1190 464 C1330 484 1440 448 1600 480" fill="none" stroke="#5276d0" strokeWidth="2" opacity=".16" />
          </g>
          {/* Back cream ridge */}
          <g className="terrain-back" data-depth="0.32">
            <path d="M0 520 C115 455 235 478 350 457 C495 430 580 470 720 432 C835 402 940 438 1050 452 C1185 468 1305 428 1415 453 C1495 472 1555 468 1600 492 L1600 780 0 780Z" fill="#e8ddc1" />
            <path d="M0 520 C115 455 235 478 350 457 C495 430 580 470 720 432 C835 402 940 438 1050 452 C1185 468 1305 428 1415 453 C1495 472 1555 468 1600 492" fill="none" stroke="#f8f0dc" strokeWidth="3" />
          </g>
          {/* Dark contour band, deliberately broken and organic */}
          <g className="terrain-middle" data-depth="0.58">
            <path d="M0 548 C155 489 238 511 352 488 C470 463 560 493 674 465 C790 437 885 457 984 480 C1092 505 1195 474 1315 478 C1435 482 1520 513 1600 525 L1600 586 C1485 568 1425 550 1313 546 C1190 540 1095 578 976 550 C864 523 790 510 681 533 C560 558 470 535 356 559 C225 586 120 559 0 610Z" fill="#101018" />
          </g>
          {/* Foreground dune */}
          <g className="terrain-front" data-depth="1">
            <path d="M0 610 C140 568 255 595 375 565 C505 532 590 570 710 542 C850 509 950 535 1060 561 C1180 588 1290 542 1400 563 C1490 580 1550 580 1600 594 L1600 780 0 780Z" fill="url(#duneCream)" />
            <g clipPath="url(#frontDuneClip)">
              <rect x="0" y="420" width="1600" height="360" fill="url(#duneDots)" opacity=".56" />
              <path d="M-20 654 C150 609 265 627 390 600 C520 573 612 604 724 580 C850 554 940 570 1060 594 C1180 619 1288 578 1415 600 C1500 615 1555 615 1630 628" stroke="#17151b" strokeWidth="53" fill="none" />
              <path d="M-20 654 C150 609 265 627 390 600 C520 573 612 604 724 580 C850 554 940 570 1060 594 C1180 619 1288 578 1415 600 C1500 615 1555 615 1630 628" stroke="#f6eed9" strokeWidth="4" fill="none" opacity=".82" />
              <path d="M-20 718 C150 674 270 687 395 662 C520 637 615 665 735 639 C850 614 945 631 1065 654 C1185 677 1300 637 1418 658 C1500 674 1560 674 1630 688" stroke="#28252a" strokeWidth="2" fill="none" opacity=".37" />
              <path d="M-20 733 C150 689 270 702 395 677 C520 652 615 680 735 654 C850 629 945 646 1065 669 C1185 692 1300 652 1418 673 C1500 689 1560 689 1630 703" stroke="#28252a" strokeWidth="1.5" fill="none" opacity=".25" />
            </g>
            <path d="M0 610 C140 568 255 595 375 565 C505 532 590 570 710 542 C850 509 950 535 1060 561 C1180 588 1290 542 1400 563 C1490 580 1550 580 1600 594" fill="none" stroke="#fff7e4" strokeWidth="4" opacity=".85" />
          </g>
          {/* Small vegetation moves at a different depth */}
          <g className="terrain-grass" stroke="#756d58" strokeWidth="2" fill="none" opacity=".42">
            <path d="M260 564q-8-18-15-20m15 20q2-18 10-25m-10 25q12-13 20-14" />
            <path d="M1270 555q-8-15-16-18m16 18q4-17 12-22m-12 22q12-10 19-10" />
            <path d="M1450 578q-7-14-14-18m14 18q3-14 10-19" />
          </g>
        </g>
        {/* Small scattered star points */}
        <g fill="#f6eed9" opacity=".55">
          <circle cx="300" cy="350" r="1.7"/><circle cx="430" cy="300" r="1.2"/><circle cx="1180" cy="340" r="1.5"/><circle cx="1300" cy="286" r="1.2"/>
        </g>
        <rect width="1600" height="780" filter="url(#grainFilter)" opacity=".035" style={{ mixBlendMode: 'soft-light' }} />
      </svg>
      <canvas ref={particleCanvasRef} className="hero-goldfall" aria-hidden="true" />
      <div className="world-depth world-depth-left" />
      <div className="world-depth world-depth-right" />
    </div>
  );
}

export function BookWorld() {
  return (
    <div className="book-world" aria-hidden="true">
      <div className="book-stars" />
      <svg viewBox="0 0 1100 540" className="closing-book" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="bookCover" x1="0" y1="0" x2="0.9" y2="1"><stop stopColor="#202b78"/><stop offset="1" stopColor="#080f48"/></linearGradient>
          <linearGradient id="bookPage" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff8e7"/><stop offset="1" stopColor="#e8dcc0"/></linearGradient>
          <filter id="bookShadow"><feGaussianBlur stdDeviation="14"/></filter>
        </defs>
        <ellipse cx="550" cy="444" rx="360" ry="30" fill="#050b35" opacity=".5" filter="url(#bookShadow)"/>
        <path d="M550 390 Q365 310 205 352 L205 112 Q385 82 550 188Z" fill="url(#bookCover)" stroke="#080d3e" strokeWidth="8"/>
        <path d="M550 390 Q735 310 895 352 L895 112 Q715 82 550 188Z" fill="url(#bookCover)" stroke="#080d3e" strokeWidth="8"/>
        <g className="book-left-page">
          <path d="M550 374 Q378 295 226 337 L226 126 Q391 102 550 205Z" fill="url(#bookPage)" stroke="#d9cdaF" strokeWidth="3"/>
          <path d="M278 158 Q405 145 506 207 M278 180 Q400 168 506 225" fill="none" stroke="#b8aa87" strokeWidth="2" opacity=".55"/>
          <path d="M390 266 Q430 236 470 265 Q430 296 390 266Z" fill="#101b70" opacity=".9"/>
          <path d="M420 319q-15-38 15-58q18 32 0 58" fill="none" stroke="#b38d60" strokeWidth="4"/>
        </g>
        <g className="book-right-page">
          <path d="M550 374 Q722 295 874 337 L874 126 Q709 102 550 205Z" fill="url(#bookPage)" stroke="#d9cdaf" strokeWidth="3"/>
          <path d="M594 225 Q708 168 822 180 M594 207 Q710 145 822 158" fill="none" stroke="#b8aa87" strokeWidth="2" opacity=".55"/>
          <path d="M630 266 Q670 236 710 265 Q670 296 630 266Z" fill="#101b70" opacity=".9"/>
          <path d="M665 319q15-38-15-58q-18 32 0 58" fill="none" stroke="#b38d60" strokeWidth="4"/>
        </g>
        <path d="M550 205 Q545 295 550 390" fill="none" stroke="#b7a987" strokeWidth="5"/>
        <path d="M205 352q-7 10 0 21l345 72 345-72q7-11 0-21" fill="#0a1044" stroke="#080d3e" strokeWidth="6"/>
      </svg>
    </div>
  );
}
