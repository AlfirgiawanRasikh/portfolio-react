import { starPath } from './star';

// A set of small night prints on the same paper as the rest of the portfolio.
const prints = [
  <g key="interface" transform="rotate(-8 120 120)">
    <rect x="37" y="69" width="162" height="111" rx="9" fill="#ffe7ad" stroke="#10194d" strokeWidth="4" />
    <path fill="#245bbc" d="M45 90H191V170H45Z" />
    <path fill="#b1d4fe" d="M45 170L105 108L128 142L156 119L191 170Z" />
    <circle cx="156" cy="107" r="10" fill="#fbd066"/>
    <path fill="#fff4cf" stroke="#091952" strokeWidth="4" d="M119 129L135 200L149 178L175 175Z"/>
    <path stroke="#162064" strokeWidth="6" strokeLinecap="round" strokeDasharray=".1 11" d="M51 80H77"/>
  </g>,
  <g key="api" transform="rotate(9 120 120)">
    <rect x="39" y="60" width="161" height="117" rx="10" fill="#0d173d" stroke="#fff0c7" strokeWidth="4" />
    <path stroke="#bddbff" strokeWidth="3" d="M40 81H200M54 71h24"/>
    <path stroke="#ffe6a2" strokeWidth="9" fill="none" d="M68 102L94 121L68 143M107 143H142"/>
    <circle cx="186" cy="165" r="28" fill="#ffb541" /><path fill="#101d66" d={starPath} transform="translate(186 165) scale(.85)"/>
  </g>,
  <g key="data">
    {[146,109,72].map((y,i) => <g key={y} transform={'translate(120 '+y+')'}>
      <path d="M-60 0v34a60 21 0 0 0 120 0V0" fill={['#122263','#315ce6','#76acfe'][i]}/>
      <ellipse rx="60" ry="21" fill="#fef1d0"/><ellipse rx="33" ry="12" fill="#2045c9"/>
      <circle cx="38" cy="30" r="4" fill="#ffc449"/>
    </g>)}
  </g>,
  <g key="logic" stroke="#0e205f" strokeWidth="3">
    {[0,60,120].map(a=><ellipse key={a} cx="120" cy="120" rx="100" ry="35" fill="none" transform={'rotate('+a+' 120 120)'}/>)}
    <circle cx="120" cy="120" r="31" fill="#ffbb4a"/><circle cx="215" cy="109" r="14" fill="#102473"/>
    <circle cx="75" cy="204" r="11" fill="#fef1d0"/><circle cx="76" cy="36" r="10" fill="#4375eb"/>
  </g>,
  <g key="workflow" transform="rotate(-13 120 120)">
    <rect x="62" y="55" width="122" height="153" rx="5" fill="#0b1034"/>
    <rect x="54" y="46" width="122" height="153" rx="5" fill="#fff0ca" stroke="#15297f" strokeWidth="3"/>
    <path stroke="#f2a22f" strokeLinecap="round" strokeWidth="14" d="M89 47H142"/>
    {[88,123,158].map(y=><path key={y} d={'M74 '+y+'l8 8 16-18m8 10h50'} stroke="#205ce2" strokeWidth="5" fill="none"/>)}
  </g>,
  <g key="infrastructure">
    <path fill="#082062" d="M56 75L94 48H180L195 164L158 191Z"/>
    {[76,116,156].map(y=><g key={y} transform={'translate(45 '+y+')'}>
      <rect width="124" height="37" rx="5" fill="#ffebc4" stroke="#0c1655" strokeWidth="3"/>
      <path stroke="#102561" strokeWidth="10" d="M15 19h49"/><circle cx="104" cy="18" r="6" fill="#ea9534"/>
    </g>)}
    <path fill="#ffe590" d={starPath} transform="translate(180 54)"/>
  </g>,
];

export default function SkillPrint({ index }) {
  return <div className="skill-print" aria-hidden="true">
    <svg viewBox="0 0 240 240">
      <rect width="240" height="240" fill={['#659dfa','#a6cdff','#152270','#95baf4','#3d6bce','#2363e5'][index]} />
      <circle cx={index % 2 ? 55 : 172} cy="58" r="33" fill="#fff2cc"/>
      <path fill="#4477cf" d="M0 158L55 104L95 168L156 118L240 184V240H0Z"/>
      <path fill="#101954" d="M0 160Q37 141 113 186T240 145V240H0Z"/>
      <path fill="#a2c9fb" d="M0 186Q59 214 128 196T240 182V240H0Z"/>
      <path fill="#fef1d0" d="M0 207Q37 189 135 217T240 199V240H0Z"/>
      {prints[index]}
    </svg>
  </div>;
}
