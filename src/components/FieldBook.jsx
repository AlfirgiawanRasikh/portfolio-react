import { starPath } from './star';
import { profile } from '../data/portfolio';

function Page({ left = false }) {
  return (
    <div className={left ? 'leaf leaf-left' : 'leaf leaf-right'}>
      <div className="leaf-face">
        {left ? (
          <svg viewBox="0 0 270 335" aria-hidden="true">
            <circle cx="166" cy="128" r="52" fill="#edbb5f" />
            <circle cx="166" cy="128" r="66" stroke="currentColor" strokeDasharray="2 6" fill="none" />
            <path fill="#758ac1" d="M12 222L80 115L133 205L181 152L248 212V253H12Z" />
            <path fill="currentColor" d="M12 234L66 175L86 204L135 117L173 195L194 162L248 234V265H12Z" />
            <path fill="#ffefc5" d="M109 164L135 117L152 155L136 146L128 161L123 152ZM12 244Q88 204 130 234T248 218V280H12Z"/>
            <path stroke="currentColor" fill="none" strokeWidth="2" d="M13 259Q65 242 112 258T252 242M38 272Q74 261 104 271T215 267"/>
            <path fill="currentColor" d={starPath} transform="translate(58 69) scale(.85)"/>
            <circle fill="currentColor" cx="205" cy="55" r="3"/>
          </svg>
        ) : (
          <div className="leaf-inscription">
            <span>★</span>
            <em>{profile.name}</em>
            <svg viewBox="0 0 200 37" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="1.5" d="M5 31Q159-11 141 8C117 30 80 20 91 14Q105 8 104 20T191 7" />
            </svg>
          </div>
        )}
      </div>
      {left && <div className="leaf-binding"><span>•</span></div>}
    </div>
  );
}

export default function FieldBook() {
  return (
    <div className="book-scene" aria-hidden="true">
      <div className="book-orbits" />
      <div className="field-book">
        <Page /><Page left />
      </div>
      {[-2, -1, 0, 1, 2].map(n => (
        <span key={n} style={{ '--i': n }} className="book-spark">{n === 0 ? '★' : '•'}</span>
      ))}
    </div>
  );
}
