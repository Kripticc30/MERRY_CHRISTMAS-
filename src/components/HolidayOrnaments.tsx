import type { SeasonalPostmark } from '../utils/holidayAtmosphere';

/**
 * Corner holly, pine needles, and muted crimson berry botanical ornament
 * anchoring each corner of the cream keepsake stationery sheet.
 */
export function CornerBotanical({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const transformClass = {
    'top-left': 'top-3 left-3 sm:top-4 sm:left-4',
    'top-right': 'top-3 right-3 -scale-x-100 sm:top-4 sm:right-4',
    'bottom-left': 'bottom-3 left-3 -scale-y-100 sm:bottom-4 sm:left-4',
    'bottom-right': 'bottom-3 right-3 -scale-x-100 -scale-y-100 sm:bottom-4 sm:right-4',
  }[position];

  return (
    <svg
      viewBox="0 0 72 72"
      aria-hidden="true"
      className={`pointer-events-none absolute h-11 w-11 opacity-85 sm:h-14 sm:w-14 ${transformClass}`}
    >
      {/* Delicate gold corner bracket */}
      <path
        d="M3 46 V6 Q3 3 6 3 H46"
        fill="none"
        stroke="#c5a467"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      {/* Pine needles */}
      <path
        d="M12 12 C22 10 31 12 37 16 M12 12 C10 22 12 31 16 37"
        fill="none"
        stroke="#224938"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Holly leaves */}
      <path
        d="M13 13 C18 7 26 8 30 14 C25 18 18 18 13 13 Z"
        fill="#275440"
        fillOpacity="0.88"
      />
      <path
        d="M13 13 C7 18 8 26 14 30 C18 25 18 18 13 13 Z"
        fill="#1e4433"
        fillOpacity="0.9"
      />
      {/* Tiny gold leaf accent */}
      <path
        d="M15 15 C20 19 22 23 24 27"
        fill="none"
        stroke="#c5a467"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Cranberry berries */}
      <circle cx="13" cy="13" r="3" fill="#8b2c35" />
      <circle cx="18.2" cy="15.8" r="2.2" fill="#9f353f" />
      <circle cx="15.5" cy="19" r="2" fill="#7c242c" />
      <circle cx="12.2" cy="12" r="0.8" fill="#f3d4d6" fillOpacity="0.8" />
    </svg>
  );
}

/**
 * Embossed crimson wax seal monogram ("MJC") with scalloped edge and fine gold inner ring.
 */
export function WaxSeal({ monogram = 'MJC' }: { monogram?: string }) {
  return (
    <div
      className="inline-flex flex-col items-center gap-1 select-none"
      aria-label={`Wax seal monogram ${monogram}`}
    >
      <svg
        viewBox="0 0 88 88"
        className="h-16 w-16 drop-shadow-[0_6px_14px_rgba(68,18,22,0.34)] sm:h-[72px] sm:w-[72px]"
      >
        <defs>
          <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#aa3b45" />
            <stop offset="58%" stopColor="#8b2c35" />
            <stop offset="100%" stopColor="#5e1920" />
          </radialGradient>
        </defs>
        {/* Organic scalloped wax rim */}
        <path
          d="M44 4 C51 4 56 8 63 10 C70 12 75 18 78 25 C81 32 85 37 84 44 C83 51 80 57 77 64 C74 71 67 74 61 78 C54 82 49 84 42 84 C35 84 29 80 23 76 C17 72 11 67 8 60 C5 53 4 46 5 39 C6 32 9 25 14 19 C19 13 26 9 33 7 C38 5 40 4 44 4 Z"
          fill="url(#waxGrad)"
          stroke="#4c1319"
          strokeWidth="0.9"
        />
        {/* Inner stamped recess */}
        <circle cx="44" cy="44" r="28" fill="#77222a" fillOpacity="0.65" stroke="#c5a467" strokeWidth="0.9" strokeOpacity="0.7" />
        <circle cx="44" cy="44" r="24" fill="none" stroke="#e2cfa3" strokeWidth="0.6" strokeDasharray="2 3" strokeOpacity="0.6" />
        {/* Tiny star above monogram */}
        <path d="M44 24 L45.3 27.2 L48.5 28 L45.3 29 L44 32 L42.7 29 L39.5 28 L42.7 27.2 Z" fill="#e8d4a2" />
        <text
          x="44"
          y="50"
          textAnchor="middle"
          fill="#f2e3bd"
          fontFamily="var(--font-display)"
          fontSize="16"
          fontWeight="600"
          letterSpacing="2"
        >
          {monogram}
        </text>
        <circle cx="44" cy="60" r="1.4" fill="#e2cfa3" fillOpacity="0.75" />
      </svg>
    </div>
  );
}

/**
 * Subtle seasonal postal stamp ("Noche Buena", "Simbang Gabi", "Pasko").
 */
export function SeasonalPostmarkStamp({ mark }: { mark: SeasonalPostmark }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none inline-flex select-none flex-col items-center justify-center rounded-full border border-[#8b2c35]/35 px-4 py-2 text-center opacity-80"
      style={{ transform: `rotate(${mark.tiltDeg}deg)` }}
    >
      <span className="font-[family-name:var(--font-script)] text-[17px] leading-[1.05] text-[#7c262e]">
        {mark.label}
      </span>
      <span className="mt-1 text-[8.5px] font-medium tracking-[0.14em] text-[#4e453d]">
        {mark.sublabel}
      </span>
    </div>
  );
}

/**
 * Delicate candy-cane & champagne-gold hairline divider between selected letter beats.
 */
export function CandyCaneDivider() {
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-sm items-center gap-3 py-1">
      <span className="candy-rule h-[2px] flex-1 rounded-full opacity-55" />
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="#c5a467">
        <path d="M10 1 L12 7.5 L19 10 L12 12.5 L10 19 L8 12.5 L1 10 L8 7.5 Z" />
      </svg>
      <span className="candy-rule h-[2px] flex-1 rounded-full opacity-55" />
    </div>
  );
}

/**
 * Subtle muted-cranberry folded ribbon header crowning the stationery greeting.
 */
export function FestiveHeaderRibbon({ label }: { label: string }) {
  return (
    <div className="mx-auto mb-3 flex max-w-full items-center justify-center px-1">
      <span className="inline-flex max-w-full items-center justify-center gap-1.5 text-[clamp(0.6rem,2.4vw,0.6875rem)] font-medium tracking-[0.12em] text-[#8b2c35] uppercase sm:gap-2.5 sm:tracking-[0.16em]">
        <span aria-hidden="true" className="h-px w-3 shrink-0 bg-[#8b2c35]/40 sm:w-7" />
        <span className="text-center leading-tight">{label}</span>
        <span aria-hidden="true" className="h-px w-3 shrink-0 bg-[#8b2c35]/40 sm:w-7" />
      </span>
    </div>
  );
}

/**
 * Subtle evergreen pine & gold berry side garnish displayed along outer desktop margins.
 */
export function SideGarlandAccent({ side }: { side: 'left' | 'right' }) {
  return (
    <aside
      aria-hidden="true"
      className={`no-print pointer-events-none fixed top-28 bottom-24 z-10 hidden w-12 flex-col items-center justify-between opacity-55 xl:flex ${
        side === 'left' ? 'left-3' : 'right-3 -scale-x-100'
      }`}
    >
      <svg viewBox="0 0 40 320" className="h-full w-10" fill="none">
        <path d="M20 0 C22 80 18 160 20 240 C22 280 20 300 20 320" stroke="#36624d" strokeWidth="1.2" />
        {[30, 80, 130, 180, 230, 280].map((y, idx) => (
          <g key={y}>
            <path d={`M20 ${y} C12 ${y - 8} 6 ${y - 4} 5 ${y + 5}`} stroke="#3e7259" strokeWidth="1.2" strokeLinecap="round" />
            <path d={`M20 ${y + 16} C28 ${y + 8} 34 ${y + 12} 35 ${y + 21}`} stroke="#2f5b46" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx={idx % 2 === 0 ? 15 : 25} cy={y + 8} r="2.2" fill={idx % 3 === 0 ? '#a93a43' : '#c5a467'} />
          </g>
        ))}
      </svg>
    </aside>
  );
}
