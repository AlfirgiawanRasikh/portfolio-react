import { starPath } from './star';
import creamPaper from '../assets/cream-paper-texture.png';

// The flight chart sits behind the model. Keep the engraved planet for
// devices where the shared WebGL stage can't start.
export default function ProjectsSky() {
  return (
    <svg className="projects-sky" viewBox="-350 -300 700 600" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="planet-paper" patternUnits="userSpaceOnUse" width="900" height="305" x="-450" y="-152">
          <image href={creamPaper} width="900" height="305" preserveAspectRatio="none" />
        </pattern>
        <pattern id="planet-grain" patternUnits="userSpaceOnUse" width="4" height="4">
          <circle r=".8" cx="1" cy="1" fill="#11247e" />
          <circle r=".8" cx="3" cy="3" fill="#11247e" />
        </pattern>
        <linearGradient id="planet-ink" x1="15%" y1="5%" x2="80%" y2="100%">
          <stop stopColor="#142882" stopOpacity="0" />
          <stop offset=".53" stopColor="#142882" stopOpacity=".08" />
          <stop offset="1" stopColor="#041050" stopOpacity=".82" />
        </linearGradient>
        <clipPath id="planet-disc"><circle r="148" /></clipPath>
        <path id="planet-flare" d={starPath} />
      </defs>
      <g fill="none" stroke="#96c6ff" strokeLinecap="round">
        {[232, 244, 256, 268].map((radius, index) => (
          <circle key={radius} r={radius} strokeWidth="2.35" strokeDasharray=".1 13"
            strokeDashoffset={index * 4} opacity={0.84 - index * 0.14} />
        ))}
      </g>
      <g className="projects-flight-chart" fill="none">
        <path d="M-269 161C-351 118-330 17-278 40S-269 136-318 80C-406-21 38-323 257-214C358-165 310-65 277-88C239-116 334-177 335-51C336 94 15 304-168 244"
          stroke="#a9d3ff" strokeWidth="1.25" />
        <ellipse rx="316" ry="170" transform="rotate(-31)" stroke="#a6cfff" opacity=".46" />
        <g fill="#ffde90">
          <circle cx="-168" cy="244" r="5" />
          <circle cx="257" cy="-214" r="4" />
          <circle cx="310" cy="38" r="3" />
          <circle cx="-67" cy="-163" r="3" />
          <circle cx="-201" cy="72" r="5" />
        </g>
      </g>
      <g className="projects-engraving" transform="rotate(-24)">
        <g fill="none" stroke="currentColor">
          <ellipse rx="337" ry="68" strokeWidth="1.2" />
          <ellipse rx="306" ry="56" strokeWidth="3" />
          <ellipse rx="283" ry="49" opacity=".7" />
          <circle r="192" stroke="#85b7ff" opacity=".6" />
        </g>
        <g clipPath="url(#planet-disc)">
          <circle r="148" fill="url(#planet-paper)" />
          <g fill="none" stroke="#1b3789">
            <path d="M-130-121Q0-67 132-121M-143-97Q0-26 143-97M-163-60Q0 10 163-60" strokeWidth="1.4" />
            <path d="M-143-88Q0-17 143-88M-166-32Q0 30 166-32M-160 54Q0 101 160 54" strokeWidth="5" />
            <path d="M-150-78Q0-11 150-78M-158-48Q0 17 158-48M-140 95Q0 128 140 95" strokeWidth="2" />
            <path d="M-153-70Q0-4 153-70M-160 76Q0 112 160 76" strokeWidth="9" opacity=".5" />
            <path d="M-159 3Q0 59 159 3M-150 115Q0 157 150 115" strokeWidth="16" />
            <path d="M-96-69Q-52-52-18-52M12-9Q77-13 114-29M-108 35Q-60 48-22 48" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M-152-108C-109 84 112 103 155-66V160H-152Z" fill="url(#planet-grain)" />
          <circle r="148" fill="url(#planet-ink)" />
          <path d="M-170 39Q0 87 170 39" stroke="#101e73" strokeWidth="28" fill="none" />
        </g>
        <g fill="none" stroke="currentColor">
          <circle r="148" strokeWidth="1.5" />
          <path d="M-337 0a337 68 0 0 0 674 0" strokeWidth="1.2" />
          <path d="M-306 0a306 56 0 0 0 612 0" strokeWidth="3" />
          <path d="M-283 0a283 49 0 0 0 566 0" />
        </g>
        <circle cy="-192" r="5" fill="currentColor" />
        <circle cx="154" cy="115" r="11" fill="url(#planet-paper)" />
        <circle cx="154" cy="115" r="16" stroke="currentColor" fill="none" />
      </g>
      <g className="projects-engraving" fill="currentColor">
        <use href="#planet-flare" transform="translate(128 -202) scale(1.3)" />
        <use href="#planet-flare" transform="translate(-209 -89) scale(.72)" />
        <use href="#planet-flare" transform="translate(-76 209)" />
        <circle cx="267" cy="138" r="4" />
        <circle cx="-306" cy="-159" r="3" />
        <circle cx="-147" cy="187" r="3" /><circle cx="69" cy="-197" r="2.5" />
        <circle cx="212" cy="48" r="2" /><circle cx="-287" cy="-59" r="2" />
      </g>
    </svg>
  );
}
