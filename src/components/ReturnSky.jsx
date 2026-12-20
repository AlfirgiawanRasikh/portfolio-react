import { starPath } from './star';

// The small marks are printed once. The two finished plates rotate as units.
const graduations = Array.from({ length: 120 }, (_, i) => (
  <path key={i} transform={`rotate(${i * 3})`} strokeWidth={i % 5 ? 1.5 : 3}
    d={i % 5 ? 'M0 -356v10' : 'M0 -356v23'} />
));

const stars = Array.from({ length: 190 }, (_, i) => (
  <circle key={i} cx={(i * 997.7) % 1440} cy={(i * i * 31.71 + i * 77.2) % 750}
    r={i % 11 === 0 ? 2.1 : i % 4 === 0 ? 1.5 : 1} opacity={.4 + (i % 7) * .09} />
));

function Nightscape() {
  return (
    <svg className="return-sky" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
      <defs>
        {/* Two simple fades keep the same 68% horizon and avoid a costly
            multi-stop shader on the first trip through Contact. */}
        <linearGradient id="polar-glow" x2="0" y1=".12" y2=".68">
          <stop stopColor="#3289ef" stopOpacity="0" />
          <stop offset="1" stopColor="#48aaf8" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id="polar-light" x2="0" y1=".68" y2="1">
          <stop stopColor="#59fcc6" stopOpacity="0" />
          <stop offset="1" stopColor="#59fcc6" stopOpacity=".518" />
        </linearGradient>
        <linearGradient id="falling-light">
          <stop stopColor="#d4f0ff" stopOpacity="0" /><stop offset="1" stopColor="#fff5cd" />
        </linearGradient>
        <path id="night-fir" d="M0 0L-6 23L-3 21L-10 38L-5 35L-14 54L-8 51L-18 70L-2 66V81H2V66L18 70L8 51L14 54L5 35L10 38L3 21L6 23Z" />
        <g id="night-wood">
          {Array.from({ length: 28 }, (_, i) =>
            <use key={i} href="#night-fir" transform={`translate(${i*15} ${Math.sin(i*.6)*7}) scale(${.48 + (i*17%13)*.041}) translate(0 -76)`} />
          )}
        </g>
      </defs>
      <g fill="url(#polar-glow)">
        {[
          [1, 'M0 50H1440V302C1270 306 1220 548 889 532S421 168 0 424Z'],
          [.53, 'M0 60H1440V339C1262 312 1240 568 889 550S393 198 0 461Z'],
          [.65, 'M0 115H1440V470C1144 440 1020 706 720 638S323 304 0 492Z'],
          [.33, 'M0 140H1440V508C1124 454 1050 718 720 659S339 339 0 506Z'],
        ].map(([opacity, d]) => (
          <g key={d} opacity={opacity}>
            <path d={d} />
            <path d={d} fill="url(#polar-light)" />
          </g>
        ))}
      </g>
      <g fill="#fff3c3">{stars}</g>
      <g stroke="#f9d898" strokeWidth="1" opacity=".42">
        <path d="M63 194 146 165 197 230 270 216 326 271 260 309 197 230M1164 281 1244 220 1305 248 1374 141M1244 220 1236 150" />
      </g>
      <g fill="#ffe9af">
        {[[63,194],[146,165],[197,230],[270,216],[326,271],[260,309],[1164,281],[1244,220],[1305,248],[1374,141],[1236,150]].map(([x,y], i) =>
          <circle key={x} cx={x} cy={y} r={i%3 ? 2.6 : 4} />)}
      </g>
      <g stroke="url(#falling-light)" strokeWidth="1.6">
        <path d="M290 112l150-62" transform="rotate(180 365 81)" />
        <path d="M1040 360l188-77" transform="rotate(180 1134 321)" />
      </g>
      <g fill="#fff9ca"><circle cx="290" cy="112" r="3"/><circle cx="1040" cy="360" r="3" /></g>
      <g className="return-range">
        <path fill="#4264b0" d="M0 656L138 620 193 650 252 623 393 720 453 701 582 773 794 815 960 716 993 728 1170 607 1200 631 1280 593 1440 702V900H0Z" />
        <path fill="#a1c6eb" d="M194 650l58-27 141 97-99-55 16 24-57-51-47 32 15-20Z M1014 716l156-109 30 24 80-38-49 35 8-2-42 26-29-27-55 56 15-26Z" />
        <path fill="#1c3e86" d="M0 579L59 550 125 629 159 608 283 698 331 691 508 788 665 842 910 782 970 754 1096 710 1144 721 1361 525 1440 589V900H0Z" />
        <path fill="#b5d4f2" d="M0 579L59 550 125 629 159 608 283 698 182 642 199 669 150 631 125 648 72 599 88 631 53 577 32 609 34 583 0 617ZM1144 721L1361 525 1440 589V631L1371 565 1392 622 1350 568 1328 609 1325 591 1266 660 1281 623Z" />
        <path fill="#112963" d="M0 674L54 598 97 724 155 666 127 746 308 726 471 804 705 852 961 784 1126 782 1293 633 1251 711 1352 585 1312 690 1370 625 1440 678V900H0Z" />
        <g fill="#0b1a48">
          <path d="M0 712Q382 819 692 862T1440 711V900H0Z" />
          <use href="#night-wood" transform="translate(-2 730) skewY(15)" />
          <use href="#night-wood" transform="translate(1442 727) scale(-1 1) skewY(15)" />
        </g>
        <g fill="#060e32">
          <path d="M0 776Q238 794 567 900H0ZM1440 749Q1204 836 898 900H1440Z" />
          <use href="#night-wood" transform="translate(-12 808) skewY(12) scale(1.4 1.85)" />
          <use href="#night-wood" transform="translate(1450 782) scale(-1 1) skewY(16) scale(1.4 1.9)" />
        </g>
      </g>
    </svg>
  );
}

// The same three plates move outwards in turn, like light from the dial.
function Starlight() {
  return [0, 1, 2].map(i => (
    <svg key={i} className="return-current" opacity="0" viewBox="-500 -500 1000 1000" fill="none">
      <circle r="430" stroke="#a7dfff" strokeWidth="1.2" opacity=".52" />
      <circle r="438" stroke="#ffecb8" strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".1 17.1" />
      {[0, 123, 231].map(angle => (
        <g key={angle} transform={`rotate(${angle})`} fill="#ffedb9">
          <path d="M-304 -304A430 430 0 0 1 0 -432V-428A430 430 0 0 0 -304 -304" />
          <circle cy="-430" r="4.8" />
          <path d="M126 -352l4 -25 1 1Z M-41 -389l-2 -20 2 1Z M-210 -292l-18 -26 2 -1Z" />
        </g>
      ))}
    </svg>
  ));
}

function MoonTrack() {
  return (
    <svg className="portal-iris" viewBox="-500 -500 1000 1000" fill="none">
      <defs>
        <radialGradient id="return-moon" cx=".3" cy=".28" r=".78">
          <stop stopColor="#fffde5" /><stop offset=".65" stopColor="#ffe0a1" />
          <stop offset=".9" stopColor="#e59f50" /><stop offset="1" stopColor="#844722" />
        </radialGradient>
        <radialGradient id="return-planet" cx=".35" cy=".13" r=".82">
          <stop stopColor="#acf4fd"/><stop offset=".48" stopColor="#4485ee" />
          <stop offset=".88" stopColor="#132b89" /><stop offset="1" stopColor="#060f52" />
        </radialGradient>
      </defs>
      <circle r="422" stroke="#ffdea2" strokeWidth="1.4" opacity=".76"/>
      <circle r="468" stroke="#bedaee" strokeDasharray=".1 12" strokeLinecap="round" strokeWidth="2.9" opacity=".67" />
      <path d="M-422 0A422 422 0 0 1 -121 -404M422 0A422 422 0 0 1 121 404" stroke="#ffe9b7" strokeWidth="4" />
      <g fill="#ffe6aa">
        <circle cx="-422" r="8" /><circle cx="422" r="8" />
        <circle cy="-422" r="6" /><circle cy="422" r="6" />
        <path d={starPath} transform="rotate(65) translate(0 -422) scale(1.04)" />
        <path d={starPath} transform="rotate(245) translate(0 -422) scale(.86)" />
      </g>
      <g transform="translate(-338 -253)">
        <circle r="60" fill="url(#return-moon)" stroke="#fff3bf" strokeWidth="2"/>
        <g fill="#c67c3c" opacity=".29">
          <circle cx="-31" cy="-15" r="12"/><circle cx="-17" cy="-33" r="5"/>
          <circle cx="-19" cy="31" r="9"/><circle cx="2" cy="38" r="4"/>
          <circle cx="26" cy="-24" r="9"/><circle cx="33" cy="4" r="14"/>
        </g>
        <path d="M16-57A60 60 0 0 1-30 51A65 65 0 0 0 16-57" fill="#b66029" opacity=".23"/>
      </g>
      <g transform="translate(338 253) rotate(-25)">
        <ellipse rx="82" ry="18" stroke="#f5b64e" strokeWidth="6" />
        <circle r="46" fill="url(#return-planet)" stroke="#98beff" strokeWidth="1.8" />
        <path d="M-82 0a82 18 0 0 0 164 0" stroke="#ffe4a4" strokeWidth="6" />
        <path d="M-75 2a75 13 0 0 0 150 0" stroke="#ffebcd" strokeWidth="2" />
      </g>
    </svg>
  );
}

export default function ReturnSky() {
  return (
    <div className="return-depth" aria-hidden="true">
      <Nightscape />
      <div className="celestial-dial">
        <Starlight />
        <svg className="return-bezel" viewBox="-500 -500 1000 1000" fill="none">
          <defs>
            <linearGradient id="dial-brass" x1=".12" x2=".76" y1=".1" y2=".95">
              <stop stopColor="#fff2ba"/><stop offset=".25" stopColor="#d5943f"/>
              <stop offset=".5" stopColor="#ffeca2"/><stop offset=".78" stopColor="#bb7735"/>
              <stop offset="1" stopColor="#ffe3a4"/>
            </linearGradient>
          </defs>
          <circle r="369" fill="#112367" stroke="#060e3b" strokeWidth="18" cy="6"/>
          <circle r="369" stroke="url(#dial-brass)" strokeWidth="10"/>
          <circle r="361" stroke="#ffe9ae" strokeWidth="1.5"/>
          <circle r="312" stroke="url(#dial-brass)" strokeWidth="9"/>
          <circle r="299" stroke="#eac378" strokeWidth="1.5"/>
          <circle r="388" stroke="#fff3bf" opacity=".48" strokeWidth="1.5"/>
        </svg>
        <svg className="return-dial-marks" viewBox="-500 -500 1000 1000" fill="#ffdb89" stroke="#ffda8f">
          {graduations}
          {Array.from({ length: 12 }, (_, i) =>
            <path key={i} d="M0 -336l5 7-5 7-5-7Z" transform={`rotate(${i*30})`} />)}
        </svg>
        <MoonTrack />
      </div>
    </div>
  );
}
