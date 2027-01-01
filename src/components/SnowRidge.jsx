// A traveller stands on the nearest ridge. These two planes move together
// while the FBX peaks in the distance follow the camera more slowly.
export default function SnowRidge() {
  return (
    <div className="snow-ridge" aria-hidden="true">
      <svg className="snow-bank" viewBox="0 0 1600 260" preserveAspectRatio="none">
        <defs>
          <linearGradient id="snow-ink" x2="0" y2="1">
            <stop stopColor="#fff7de" /><stop offset="1" stopColor="#dbdef0" />
          </linearGradient>
          <pattern id="snow-grain" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle r=".7" cx="2" cy="2" fill="#183574" opacity=".23" />
          </pattern>
          <clipPath id="snow-line"><path d="M0 104Q174 92 427 43Q807-33 1182 47Q1420 97 1600 110V260H0Z" /></clipPath>
        </defs>
        <g clipPath="url(#snow-line)">
          <path fill="url(#snow-ink)" d="M0 0H1600V260H0Z" />
          <path fill="#101a44" d="M0 64Q550-49 682 13T300 89Q150 98 0 185ZM917-2Q1184 64 1422 67T1600 212Q1440 110 1229 95T917-2M-70 295Q144 75 575 86Q797 91 687 112T329 266ZM1710 275Q1146 79 882 116Q778 130 1014 153Q1194 162 1327 274Z" />
          <path fill="#8394c6" d="M24 138Q252 61 491 49T282 96ZM979 15Q1286 98 1473 96Q1185 81 979 15M497 246Q609 169 785 167Q586 192 557 268Z" />
          <path fill="url(#snow-grain)" d="M0 0H1600V260H0Z" />
          <ellipse cx="800" cy="28" rx="70" ry="4.5" fill="#162657" opacity=".48" />
        </g>
      </svg>
      <div className="snow-walker">
        <svg viewBox="0 0 150 300">
          <defs>
            <pattern id="parka" width="11" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(14)">
              <rect width="11" height="13" fill="#0d1a43" />
              <path d="M3 1L5 4 3 6 1 4ZM8 8l1 2-1 1-1-1Z" fill="#fff0c8" />
            </pattern>
          </defs>
          <g fill="#090e26">
            <path d="M46 182L72 184 69 274 71 282 67 295H40Q36 289 49 281Z" />
            <path d="M76 182H103L97 281Q114 288 108 295H84L79 288 81 279Z" />
            <path d="M38 102L27 174Q24 189 31 191L41 186 48 127M103 110L110 181Q111 192 119 190L122 177 113 113" />
            <path d="M57 64V48Q38 9 71 7Q100 5 96 41L89 63Z" />
          </g>
          <path fill="url(#parka)" stroke="#0b1030" strokeWidth="2" d="M57 54Q31 64 31 86L25 167 39 172 45 121Q46 162 31 206Q72 224 115 206L103 118 109 172 123 167 116 88Q115 63 91 55Z" />
          <path fill="#080d2d" opacity=".62" d="M85 58L100 109 112 204 91 209 79 106 47 125 40 112 32 166 27 165 33 86Z" />
          <path fill="#131331" d="M45 53Q45 27 54 19L85 22Q90 38 103 54Q83 67 45 53" />
          <path fill="#e69539" d="M47 47Q69 56 96 47L100 59Q73 72 44 59Z" />
          <path fill="#f8c969" d="M48 45Q70 52 95 44L98 51Q75 62 46 54Z" />
          <path fill="#102058" d="M49 28Q43 0 69 2Q94-1 96 26Z" />
          <path fill="#284594" d="M46 24Q70 18 98 23V34Q67 30 47 37Z" />
          <path stroke="#98a8d5" fill="none" d="M52 29L53 35M58 27L59 33M64 27V32M70 26V32M76 25V31M82 25V31M88 25V31" />
          <path stroke="#090f27" fill="none" strokeWidth="5" d="M49 65Q54 91 52 124M95 64Q88 99 92 126" />
          <rect x="49" y="83" width="48" height="64" rx="12" fill="#17275a" stroke="#080f30" strokeWidth="3" />
          <path fill="#364a85" d="M53 106V96Q52 86 66 86H82Q93 86 93 97V105Q74 114 53 106" />
          <path fill="#ffe4a1" d="M71 90L76 97 71 103 66 97Z" />
          <path stroke="#c48b53" strokeWidth="3" d="M58 106V121M87 106V121" />
        </svg>
        <svg className="scarf-tail" viewBox="0 0 150 300">
          <path fill="#f1ab49" d="M88 56C113 58 124 83 148 66L142 76 148 79Q129 88 110 75L92 63Z" />
        </svg>
      </div>
    </div>
  );
}
