export default function ProjectArtwork({ type = 'deskops', compact = false }) {
  const common = { viewBox: '0 0 700 430', role: 'img', 'aria-label': `${type} project illustration` };
  if (type === 'server') return (
    <svg {...common} className={`project-art project-art-${type}`}>
      <rect width="700" height="430" fill="#111b65" />
      <circle cx="540" cy="90" r="76" fill="#3652a9" opacity=".3" />
      <path d="M0 340q165-65 340-14t360-8v112H0Z" fill="#e9dfc7" />
      {[0, 1, 2].map((row) => <g key={row} transform={`translate(205 ${85 + row * 86})`}>
        <rect width="290" height="65" rx="5" fill="#f4ecd9" />
        <rect x="12" y="12" width="266" height="41" rx="3" fill="#101018" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={28 + i * 16} cy="32" r="3" fill={i < 3 ? '#7eae9a' : '#bdad87'} />)}
        <path d="M85 32h135" stroke="#5f78bb" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      </g>)}
      <path d="M180 360h340" stroke="#101018" strokeWidth="3" opacity=".5" />
      <path d="M225 340v50m250-50v50" stroke="#101018" strokeWidth="7" />
      <text x="350" y="407" fill="#101018" fontSize="12" letterSpacing="4" textAnchor="middle">SELF-HOSTED / LINUX</text>
    </svg>
  );
  if (type === 'monitoring') return (
    <svg {...common} className={`project-art project-art-${type}`}>
      <rect width="700" height="430" fill="#101b70" />
      <circle cx="560" cy="88" r="90" fill="#4368bd" opacity=".24" />
      <rect x="105" y="63" width="490" height="300" rx="5" fill="#f8f0dc" />
      <rect x="128" y="88" width="444" height="35" fill="#e9dfc7" />
      <circle cx="146" cy="105" r="4" fill="#101b70"/><circle cx="162" cy="105" r="4" fill="#101b70" opacity=".45"/><circle cx="178" cy="105" r="4" fill="#101b70" opacity=".25"/>
      <rect x="130" y="143" width="130" height="77" fill="#e8dfca"/><rect x="274" y="143" width="130" height="77" fill="#e8dfca"/><rect x="418" y="143" width="130" height="77" fill="#e8dfca"/>
      <path d="M145 197l22-15 21 7 18-25 28 13" fill="none" stroke="#2451b5" strokeWidth="4"/>
      <path d="M289 195h96m-96-20h66m-66-20h80" stroke="#101b70" strokeWidth="5" opacity=".5"/>
      <path d="M434 198h94m-94-18h72m-72-18h48" stroke="#101b70" strokeWidth="5" opacity=".5"/>
      <rect x="130" y="238" width="418" height="102" fill="#f2e8d2" />
      <path d="M150 319V278m50 41v-28m50 28v-56m50 56v-38m50 38v-66m50 66v-46m50 46v-78m50 78v-54" stroke="#2451b5" strokeWidth="13" opacity=".7"/>
      <text x="130" y="55" fill="#f8f0dc" fontSize="12" letterSpacing="3">INGESTION / SEARCH / INSIGHTS</text>
    </svg>
  );
  if (type === 'forme') return (
    <svg {...common} className={`project-art project-art-${type}`}>
      <rect width="700" height="430" fill="#e9dfc7" />
      <rect x="46" y="46" width="284" height="340" fill="#f7f0df" />
      <rect x="350" y="46" width="304" height="158" fill="#d6c6a5" />
      <rect x="350" y="222" width="144" height="164" fill="#101b70" />
      <rect x="510" y="222" width="144" height="164" fill="#b4b7a0" />
      <path d="M75 105h220M75 119h170" stroke="#101018" strokeWidth="3" opacity=".4"/>
      <text x="75" y="218" fill="#101018" fontFamily="Georgia,serif" fontSize="62">FORME</text>
      <text x="76" y="255" fill="#5d574b" fontSize="11" letterSpacing="3">A CREATIVE STUDIO INDEX</text>
      <path d="M390 170q70-115 140 0" fill="none" stroke="#f7f0df" strokeWidth="9"/>
      <circle cx="422" cy="112" r="28" fill="#f7f0df"/><path d="M374 354q36-84 72 0" fill="none" stroke="#f7f0df" strokeWidth="4"/>
      <path d="M550 270h70v90h-70z" fill="#e9dfc7"/><path d="M560 290h50m-50 13h42m-42 13h48" stroke="#101018" strokeWidth="3"/>
    </svg>
  );
  if (type === 'mori') return (
    <svg {...common} className={`project-art project-art-${type}`}>
      <rect width="700" height="430" fill="#e5ddc9" />
      <circle cx="352" cy="205" r="140" fill="#b4c4b0" />
      <circle cx="352" cy="205" r="108" fill="#f6eed9" />
      <circle cx="352" cy="205" r="76" fill="#c7d2c0" />
      <path d="M352 121c-43 34-54 66-29 100 14 19 39 26 57 13 20-14 24-41 3-60-13-12-25-24-31-53Z" fill="#101b70" opacity=".86"/>
      <circle cx="118" cy="112" r="34" fill="#f5c985"/><circle cx="570" cy="115" r="25" fill="#9fae92"/><circle cx="565" cy="316" r="42" fill="#e1ad92"/>
      <path d="M90 270q70-65 140 0m-70-35v70" fill="none" stroke="#827e6a" strokeWidth="4" strokeLinecap="round"/>
      <path d="M493 252q44-54 88 0m-44-28v57" fill="none" stroke="#827e6a" strokeWidth="4" strokeLinecap="round"/>
      <text x="352" y="393" fill="#101b70" fontSize="15" letterSpacing="6" textAnchor="middle">PAUSE · NOTICE · REFLECT</text>
    </svg>
  );
  if (type === 'hardware') return (
    <svg {...common} className={`project-art project-art-${type}`}>
      <rect width="700" height="430" fill="#dcd2bc" />
      <rect x="120" y="58" width="460" height="310" rx="8" fill="#101018" />
      <rect x="145" y="84" width="410" height="250" fill="#f6eed9" />
      <path d="M180 115h340M180 140h260" stroke="#b9ad91" strokeWidth="4"/>
      {['CPU','RAM','GPU','SSD'].map((label, i) => <g key={label} transform={`translate(${178 + (i % 2) * 180} ${177 + Math.floor(i / 2) * 82})`}>
        <rect width="145" height="58" rx="4" fill="#d6cbb2" stroke="#101018" strokeWidth="2"/>
        <rect x="12" y="12" width="35" height="34" fill="#101b70"/><text x="59" y="35" fill="#101018" fontSize="13" letterSpacing="2">{label}</text>
      </g>)}
      <path d="M290 368v25m120-25v25M260 393h180" stroke="#101018" strokeWidth="8"/>
    </svg>
  );
  return (
    <svg {...common} className={`project-art project-art-deskops ${compact ? 'is-compact' : ''}`}>
      <rect width="700" height="430" fill="#e9dfc7" />
      <rect x="64" y="48" width="572" height="330" rx="5" fill="#f8f0dc" />
      <rect x="64" y="48" width="572" height="43" fill="#101b70" />
      <circle cx="88" cy="69" r="5" fill="#f6eed9"/><text x="109" y="74" fill="#f6eed9" fontSize="12" letterSpacing="3">DESKOPS / OPERATIONS</text>
      <rect x="86" y="111" width="105" height="245" fill="#e7ddc8"/>
      {[0,1,2,3,4].map((i) => <rect key={i} x="101" y={135+i*37} width="74" height="7" rx="3" fill="#8f8a78" opacity={.45-i*.04}/>)}
      {[0,1,2].map((i) => <g key={i}><rect x={215+i*128} y="115" width="112" height="67" fill="#e7ddc8"/><rect x={215+i*128} y="115" width="112" height="5" fill={['#2451b5','#748b74','#a58a61'][i]}/><rect x={229+i*128} y="136" width="48" height="8" fill="#101018" opacity=".55"/><rect x={229+i*128} y="153" width="75" height="5" fill="#101018" opacity=".2"/></g>)}
      <rect x="215" y="203" width="370" height="135" fill="#e7ddc8"/>
      <path d="M232 312l44-38 40 12 45-54 44 31 48-40 54 32 54-44" fill="none" stroke="#2451b5" strokeWidth="4"/>
      <path d="M232 325h330" stroke="#b7aa8b" strokeWidth="2"/>
    </svg>
  );
}
