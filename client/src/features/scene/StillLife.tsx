import type { Slot } from '../../constants/readings';

export const STILL_LIFE_WIDTH = 240;
export const STILL_LIFE_HEIGHT = 130;

interface StillLifeProps {
  slot: Slot;
  /** Shown on the glucose meter in the morning picture. */
  meterValue?: number | null;
  className?: string;
  style?: React.CSSProperties;
}

/** What is on the table at each time of day. Decoration only. */
export function StillLife({ slot, meterValue, className, style }: StillLifeProps) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${STILL_LIFE_WIDTH} ${STILL_LIFE_HEIGHT}`}
      className={className}
      style={style}
    >
      {slot === 'morning' && <ClockAndMeter value={meterValue} />}
      {slot === 'after_breakfast' && <PorridgeAndTea />}
      {slot === 'after_lunch' && <Thali />}
      {slot === 'after_dinner' && <RiceAndCandle />}
    </svg>
  );
}

function ClockAndMeter({ value }: { value?: number | null }) {
  return (
    <>
      <g stroke="#0f172a" strokeWidth="7" strokeLinecap="round">
        <path d="M50 116l-9 12M102 116l9 12" />
      </g>
      <path d="M34 46a22 22 0 0 1 32-25ZM118 46a22 22 0 0 0-32-25Z" fill="#0f766e" />
      <rect x="71" y="12" width="10" height="16" rx="3" fill="#0f172a" />
      <circle cx="76" cy="76" r="50" fill="#0f766e" />
      <circle cx="76" cy="76" r="38" fill="#fff" />
      <path
        d="M76 42v5M76 105v5M42 76h5M105 76h5"
        stroke="#64748b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g stroke="#0f172a" strokeWidth="6" strokeLinecap="round">
        <path d="M76 76L57 98" />
        <path d="M76 76V48" className="scene-hand" style={{ transformOrigin: '76px 76px' }} />
      </g>
      <circle cx="76" cy="76" r="5" fill="#ea580c" />
      <rect x="180" y="4" width="14" height="30" rx="2" fill="#fff" />
      <rect x="180" y="4" width="14" height="9" rx="2" fill="#b91c1c" />
      <rect x="152" y="26" width="70" height="104" rx="16" fill="#16213d" />
      <rect x="161" y="38" width="52" height="42" rx="5" fill="#d7f0eb" />
      <text
        x="187"
        y="67"
        textAnchor="middle"
        fontFamily="Figtree Variable"
        fontWeight="800"
        fontSize="24"
        fill="#0f172a"
      >
        {value ?? '--'}
      </text>
      <circle cx="187" cy="103" r="11" fill="#2dd4bf" />
    </>
  );
}

function PorridgeAndTea() {
  return (
    <>
      <path
        d="M182 58q-7-8 0-16t0-16M202 58q-7-8 0-16t0-16"
        className="scene-steam"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M128 52L164 8" stroke="#64748b" strokeWidth="7" strokeLinecap="round" />
      <path d="M24 62Q32 40 56 44Q70 28 92 40Q118 34 136 62Z" fill="#f3dfb5" />
      <circle cx="56" cy="46" r="11" fill="#9d174d" />
      <circle cx="78" cy="38" r="11" fill="#b91c1c" />
      <circle cx="98" cy="46" r="10" fill="#9d174d" />
      <circle cx="74" cy="50" r="8" fill="#1d4ed8" />
      <circle cx="114" cy="53" r="7" fill="#1d4ed8" />
      <path d="M12 60H148Q146 106 108 118H52Q14 106 12 60Z" fill="#ea580c" />
      <path d="M12 60H148Q148 68 146 74H14Q12 68 12 60Z" fill="#c2410c" />
      <rect x="50" y="118" width="60" height="12" rx="3" fill="#c2410c" />
      <path d="M214 82q24-2 18 18q-5 14-26 10" fill="none" stroke="#fff" strokeWidth="8" />
      <path d="M164 70H218V106Q218 122 202 122H180Q164 122 164 106Z" fill="#fff" />
      <path d="M164 70H218V80H164Z" fill="#8a4b1f" />
      <rect x="154" y="122" width="74" height="8" rx="4" fill="#d5dee6" />
    </>
  );
}

function Thali() {
  return (
    <>
      <path
        d="M130 46q-6-7 0-14t0-14M148 46q-6-7 0-14t0-14"
        className="scene-steam"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="20" y="94" width="84" height="11" rx="5.5" fill="#d9954a" />
      <rect x="24" y="84" width="78" height="11" rx="5.5" fill="#f0c27b" />
      <rect x="18" y="74" width="84" height="11" rx="5.5" fill="#d9954a" />
      <path d="M24 75Q30 60 62 62Q94 60 98 75Z" fill="#f0c27b" />
      <circle cx="50" cy="69" r="3.5" fill="#a8642a" />
      <circle cx="70" cy="67" r="2.8" fill="#a8642a" />
      <circle cx="82" cy="71" r="2.5" fill="#a8642a" />
      <path d="M112 64Q122 50 138 56Q152 48 164 64Z" fill="#ffb224" />
      <path d="M130 52q4-10 12-9q0 9-12 9" fill="#166534" />
      <path d="M108 62H168L162 98Q161 104 155 104H121Q115 104 114 98Z" fill="#e8eef2" />
      <path d="M108 62H168L166.5 71H109.5Z" fill="#c3cfd8" />
      <path d="M176 74q-2-14 10-14q4-11 15-5q13-3 12 10q8 2 5 11Z" fill="#4d9b3f" />
      <circle cx="188" cy="67" r="5" fill="#ea580c" />
      <circle cx="204" cy="65" r="5" fill="#ea580c" />
      <path d="M172 72H222L217 99Q216 104 210 104H184Q178 104 177 99Z" fill="#e8eef2" />
      <path d="M172 72H222L220.5 80H173.5Z" fill="#c3cfd8" />
      <path d="M2 102H238Q236 122 214 124H26Q4 122 2 102Z" fill="#fff" />
      <path d="M26 124H214L208 130H32Z" fill="#c3cfd8" />
    </>
  );
}

function RiceAndCandle() {
  return (
    <>
      <path
        d="M40 24q13 17 0 27q-13-10 0-27"
        fill="#ffb224"
        className="scene-flame"
        style={{ transformOrigin: '40px 51px' }}
      />
      <rect x="38.5" y="48" width="3" height="10" fill="#f5efd8" />
      <rect x="28" y="56" width="24" height="62" rx="3" fill="#f5efd8" />
      <path d="M28 60q6 16 10 6t14-2v-8H28Z" fill="#ddd2ab" />
      <rect x="14" y="116" width="52" height="14" rx="5" fill="#2dd4bf" />
      <path d="M98 70Q104 32 150 34Q198 32 204 70Z" fill="#fff" />
      <g fill="#d5dee6">
        <rect x="122" y="50" width="12" height="4" rx="2" transform="rotate(-24 128 52)" />
        <rect x="150" y="43" width="12" height="4" rx="2" transform="rotate(16 156 45)" />
        <rect x="176" y="55" width="12" height="4" rx="2" transform="rotate(38 182 57)" />
        <rect x="144" y="59" width="12" height="4" rx="2" />
      </g>
      <path d="M148 34q2-15 16-15q1 14-16 15" fill="#4d9b3f" />
      <path d="M88 68H214Q212 108 178 118H124Q90 108 88 68Z" fill="#9d174d" />
      <path d="M88 68H214Q214 77 211.5 84H90.5Q88 77 88 68Z" fill="#be2a67" />
      <rect x="122" y="118" width="58" height="12" rx="3" fill="#be2a67" />
    </>
  );
}
