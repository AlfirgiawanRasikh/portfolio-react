import { starPath } from './star';
import paper from '../assets/cream-paper-texture.png';

// A print in three layers. The sky, mountains and airship have separate
// depths, so the scene can open without animating individual stars or peaks.
export default function NightFlight() {
  return (
    <div className="night-flight" aria-hidden="true">
      <svg viewBox="0 0 900 720" className="flight-print" fill="none">
        <defs>
          <radialGradient id="flight-halo">
            <stop stopColor="#70afff" stopOpacity=".68"/>
            <stop offset=".58" stopColor="#2868eb" stopOpacity=".42"/>
            <stop offset="1" stopColor="#2055df" stopOpacity="0"/>
          </radialGradient>
          <linearGradient id="flight-ice" x2=".2" y2="1">
            <stop stopColor="#ffedc2"/><stop offset=".47" stopColor="#a9d1ff"/><stop offset="1" stopColor="#2d59b7"/>
          </linearGradient>
          <linearGradient id="flight-ink" x2=".3" y2="1">
            <stop stopColor="#2c68d4"/><stop offset="1" stopColor="#0a165a"/>
          </linearGradient>
          <linearGradient id="flight-shadow" x2="0" y2="1">
            <stop stopColor="#031250"/><stop offset="1" stopColor="#14287a"/>
          </linearGradient>
          <pattern id="flight-paper" width="920" height="310" patternUnits="userSpaceOnUse">
            <image href={paper} width="920" height="310" preserveAspectRatio="none"/>
          </pattern>
          <pattern id="flight-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <path d="M0 0V6" stroke="#031051" strokeWidth="2"/>
          </pattern>
          <path id="flight-spark" d={starPath}/>
          <path id="flight-fir" d="M0-56L-7-33L-4-35L-12-19L-6-22L-17-4L-2-7V0H2V-7L17-4L6-22L12-19L4-35L7-33Z"/>
          <path id="flight-cloud" d="M0 0Q14-10 38-9Q54-32 89-19C116-60 183-48 196-17Q228-22 247-8Q271-9 303 0Z"/>
          <path id="flight-ridge" d="M19 572L115 541L172 476L203 489L275 431L329 488L404 471L435 496L537 414L569 423L665 329L701 379L720 387L782 465L813 449L909 526V721H0Z"/>
        </defs>

        <ellipse cx="485" cy="362" rx="409" ry="353" fill="url(#flight-halo)"/>
        <g className="flight-moon">
          <g stroke="#a7d8ff">
            <circle cx="586" cy="276" r="202" opacity=".39"/>
            <circle cx="586" cy="276" r="211" opacity=".65" strokeWidth="2.7" strokeLinecap="round" strokeDasharray=".1 13"/>
            <path d="M350 272A236 236 0 0 1 769 127" strokeDasharray="1 9" strokeWidth="1.6"/>
          </g>
          <circle cx="586" cy="276" r="184" fill="#fff1c8"/>
          <circle cx="586" cy="276" r="184" fill="url(#flight-paper)" opacity=".95"/>
          <path d="M499 114A184 184 0 0 1 723 399A185 185 0 0 0 499 114" fill="url(#flight-hatch)" opacity=".17"/>
        </g>

        <g className="flight-lights" fill="#ffdd91">
          {[[126,170,1],[811,310,.63],[363,99,.53],[730,107,.94],[101,402,.39],[281,167,.32],[258,355,.53],[841,220,.36]].map(([x,y,k]) =>
            k < .7 ? <circle key={x} cx={x} cy={y} r={k * 5}/> :
              <use key={x} href="#flight-spark" transform={`translate(${x} ${y})scale(${k})`} />
          )}
          <path d="M187 123L264 70L320 83L389 26" fill="none" stroke="#a8cdff" strokeWidth="1.2" opacity=".72"/>
          <circle cx="187" cy="123" r="3"/><circle cx="264" cy="70" r="5"/><circle cx="320" cy="83" r="3"/><circle cx="389" cy="26" r="3"/>
        </g>

        <g className="flight-distance">
          <use href="#flight-cloud" x="65" y="368" fill="#82b3ff" opacity=".52"/>
          <use href="#flight-cloud" x="633" y="257" fill="#ffe5ae"/>
          <path d="M676 268H843M114 378H273" stroke="#fff4d5" strokeWidth="2"/>
          <path d="M70 561L151 459L180 465L232 401L314 464L402 379L440 432L477 414L519 444L729 323L806 412L850 385L908 454V641H70Z" fill="#6799e0"/>
          <path d="M115 489L232 401L202 455L166 464ZM336 446L402 379L381 416L389 414L372 440ZM675 368L729 323L738 340L716 331Z" fill="#cee2f8"/>
        </g>

        <g className="flight-peaks">
          <use href="#flight-ridge" fill="url(#flight-ink)"/>
          <path d="M447 503L537 414L569 423L665 329L636 395L646 383L583 478L610 416L572 454L573 440L547 464L544 431Z
            M665 329L701 379L720 387L782 465L714 406L709 418L686 373L692 400Z
            M92 551L172 476L203 489L275 431L250 471L258 468L214 510L229 478L202 503L180 491Z" fill="url(#flight-ice)"/>
          <path d="M666 331L672 404L728 469L701 456L750 517L807 496L787 552L689 560L599 497L633 443L612 459Z
            M275 431L321 504L340 482L397 564L284 553L237 496L262 469Z" fill="url(#flight-hatch)" opacity=".68"/>
          <path d="M402 566L549 466L529 498L569 480L532 512L584 500L505 567ZM674 432L703 460L699 466L725 502L702 483L708 503Z" fill="#87b6fa" opacity=".67"/>
          <path d="M0 585Q62 560 156 565Q311 579 466 534T900 468V720H0Z" fill="#244eaa"/>
          <path d="M0 540C265 469 276 622 523 557S713 522 900 549V720H0Z" fill="#123380"/>
          <path d="M59 468C232 463 261 530 468 556S754 586 884 635" stroke="#9bcaff" strokeWidth="1.5" opacity=".54"/>
          <use href="#flight-ridge" fill="url(#flight-paper)" style={{ mixBlendMode:'multiply' }} opacity=".57"/>
        </g>
        <g className="flight-valley">
          <path d="M0 585Q135 532 283 592T558 595Q774 544 900 482V720H0Z" fill="url(#flight-shadow)"/>
          <g fill="#071653">
            {Array.from({length:47},(_,i)=>{
              const x = 553 + i*7.5;
              const y = 610 - i*2.25 - .012*i*i;
              const scale = .22 + ((i*37)%17)/23 + i*.009;
              return <use key={i} href="#flight-fir" transform={`translate(${x} ${y}) scale(${scale})`}/>;
            })}
          </g>
          <path d="M45 607C320 514 418 766 882 535V720H45Z" fill="#0a195c"/>
          <path d="M237 625C418 679 631 638 757 583" stroke="#619af3" opacity=".66"/>
          <path d="M72 581Q276 549 446 617" stroke="#95bcff" opacity=".55"/>
        </g>
      </svg>
      <div className="work-airship">
        <svg className="airship-cutout" viewBox="0 0 400 270">
          <g transform="rotate(-9 200 128)">
            <path fill="#ffca6c" d="M93 105L13 28L36 112L12 182Z"/>
            <path fill="none" stroke="#ffdf9e" strokeWidth="5" d="M124 144L162 232H224L257 142"/>
            <rect x="146" y="205" rx="13" width="96" height="35" fill="#ffdf9e"/>
            <ellipse cx="205" cy="110" rx="165" ry="85" fill="#ffedca"/>
            <path fill="#1749b0" d="M40 110Q195 53 370 110Q201 174 40 110"/>
            <path fill="#ffd973" d={starPath} transform="translate(204 110)"/>
          </g>
        </svg>
      </div>
    </div>
  );
}
