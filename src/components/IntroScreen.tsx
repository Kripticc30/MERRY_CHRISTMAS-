import { useMemo } from 'react';
import { INTRO_EYEBROW, generateGoldDust } from '../utils/holidayAtmosphere';
import { LETTER_RECIPIENT_FULL } from '../utils/letterContent';

interface IntroScreenProps {
  /** 'idle' -> 'unsealing' (seal pulse/crack + golden beam) -> 'parting' (curtain dissolves) */
  phase: 'idle' | 'unsealing' | 'parting';
  onOpenLetter: () => void;
}

export function IntroScreen({ phase, onOpenLetter }: IntroScreenProps) {
  const dustMotes = useMemo(() => generateGoldDust(32, 2026), []);
  const isUnsealing = phase === 'unsealing' || phase === 'parting';
  const isParting = phase === 'parting';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Christmas letter introduction"
      className={`no-print intro-curtain safe-screen fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-5 text-center ${
        isParting ? 'is-parting pointer-events-none' : ''
      }`}
    >
      {/* Expanding golden light beam during unsealing choreography */}
      <div
        aria-hidden="true"
        className={`intro-light-beam pointer-events-none fixed top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full ${
          isUnsealing ? 'is-expanding' : ''
        }`}
      />

      {/* Subtle radial starlight halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[min(90vw,520px)] w-[min(90vw,520px)] rounded-full bg-[radial-gradient(circle,rgba(226,207,163,0.18)_0%,rgba(197,164,103,0.06)_36%,transparent_72%)]"
      />

      {/* Delicate floating gold dust particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {dustMotes.map((mote) => (
          <span
            key={mote.id}
            className="intro-dust absolute rounded-full bg-[#e8cfa0]"
            style={{
              left: `${mote.leftPct}%`,
              top: `${mote.topPct}%`,
              width: `${mote.sizePx}px`,
              height: `${mote.sizePx}px`,
              opacity: mote.opacity,
              animationDelay: `${mote.delayMs}ms`,
              animationDuration: `${mote.durationMs}ms`,
            }}
          />
        ))}
      </div>

      {/* Double hairline vignette border framing the intro keepsake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[8px] border border-[#c5a467]/25 sm:inset-7"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4.5 rounded-[6px] border border-[#c5a467]/12 sm:inset-9"
      />

      {/* Central Starlight / Parol Crest & Editorial Greeting */}
      <div
        className={`intro-content relative z-10 flex w-full max-w-xl flex-col items-center px-2 ${
          isParting ? 'is-parting' : ''
        }`}
      >
        {/* Glowing Parol-inspired 8-point Star Crest */}
        <div className="intro-crest relative mb-5 flex h-20 w-20 items-center justify-center sm:mb-6 sm:h-28 sm:w-28">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(246,213,142,0.42)_0%,transparent_70%)]"
          />
          <svg
            viewBox="0 0 120 120"
            className="relative h-full w-full drop-shadow-[0_0_22px_rgba(226,207,163,0.45)]"
            aria-hidden="true"
          >
            <circle cx="60" cy="60" r="46" fill="none" stroke="#c5a467" strokeWidth="1" strokeOpacity="0.55" />
            <circle cx="60" cy="60" r="40" fill="none" stroke="#e2cfa3" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 4" />
            <path
              d="M60 6 L68 48 L114 60 L68 72 L60 114 L52 72 L6 60 L52 48 Z"
              fill="#e2cfa3"
              fillOpacity="0.18"
              stroke="#e2cfa3"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M24 24 L56 48 L96 24 L72 56 L96 96 L64 72 L24 96 L48 64 Z"
              fill="#8b2c35"
              fillOpacity="0.28"
              stroke="#c5a467"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path
              d="M60 32 L66 54 L88 60 L66 66 L60 88 L54 66 L32 60 L54 54 Z"
              fill="#f8e8c1"
            />
            <circle cx="60" cy="60" r="6" fill="#fffaf0" />
          </svg>
        </div>

        {/* Unboxed editorial metadata sized cleanly for 320px–430px viewports */}
        <p className="max-w-full text-[clamp(0.64rem,2.6vw,0.75rem)] font-medium leading-relaxed tracking-[0.14em] text-[#e8d5a8]/95 uppercase [overflow-wrap:anywhere] sm:tracking-[0.18em]">
          {INTRO_EYEBROW}
        </p>

        <h1 className="mt-3.5 max-w-full text-balance font-[family-name:var(--font-display)] text-[clamp(2.45rem,11vw,5.4rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-[#fbf6ec] [overflow-wrap:anywhere]">
          Merry Christmas
        </h1>

        <p className="mt-2.5 max-w-full font-[family-name:var(--font-display)] text-[clamp(1.38rem,5.4vw,2rem)] font-medium italic text-[#ecd9ab]/95 [overflow-wrap:anywhere]">
          {LETTER_RECIPIENT_FULL}
        </p>

        <div aria-hidden="true" className="my-5 flex w-36 items-center gap-3 sm:my-6 sm:w-44">
          <span className="h-px flex-1 bg-[#c5a467]/45" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#c5a467]" />
          <span className="h-px flex-1 bg-[#c5a467]/45" />
        </div>

        {/* Sculpted crimson wax seal that pulses, cracks, and lifts away on unseal */}
        <div
          aria-hidden="true"
          className={`intro-seal relative mb-5 flex h-16 w-16 items-center justify-center sm:h-[70px] sm:w-[70px] ${
            isUnsealing ? 'is-unsealing' : ''
          }`}
        >
          <svg
            viewBox="0 0 88 88"
            className="h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.48)]"
          >
            <defs>
              <radialGradient id="introWaxGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#b9424d" />
                <stop offset="58%" stopColor="#8b2c35" />
                <stop offset="100%" stopColor="#58161d" />
              </radialGradient>
            </defs>
            <path
              d="M44 4 C51 4 56 8 63 10 C70 12 75 18 78 25 C81 32 85 37 84 44 C83 51 80 57 77 64 C74 71 67 74 61 78 C54 82 49 84 42 84 C35 84 29 80 23 76 C17 72 11 67 8 60 C5 53 4 46 5 39 C6 32 9 25 14 19 C19 13 26 9 33 7 C38 5 40 4 44 4 Z"
              fill="url(#introWaxGrad)"
              stroke="#451016"
              strokeWidth="1"
            />
            <circle cx="44" cy="44" r="28" fill="#742028" fillOpacity="0.6" stroke="#e2cfa3" strokeWidth="0.9" strokeOpacity="0.72" />
            <text
              x="44"
              y="50"
              textAnchor="middle"
              fill="#f6e6be"
              fontFamily="var(--font-display)"
              fontSize="16"
              fontWeight="600"
              letterSpacing="2"
            >
              MJC
            </text>
          </svg>
          {/* Delicate gold hairline crack flashing open during unseal */}
          <svg
            viewBox="0 0 88 88"
            className={`intro-seal-crack pointer-events-none absolute inset-0 h-full w-full ${
              isUnsealing ? 'is-cracking' : ''
            }`}
          >
            <path
              d="M44 6 L40 28 L51 45 L38 64 L46 82"
              fill="none"
              stroke="#fff3cc"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Single clean CTA button */}
        <button
          type="button"
          disabled={isUnsealing}
          onClick={onOpenLetter}
          className="inline-flex min-h-[48px] min-w-[44px] w-full max-w-[260px] items-center justify-center rounded-md border border-[#e2cfa3]/65 bg-[#8b2c35] px-8 py-3.5 text-sm font-medium tracking-wide whitespace-nowrap text-[#f8f3e8] shadow-[0_14px_38px_rgba(0,0,0,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f8e8c1] hover:bg-[#9e343e] disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2cfa3] sm:w-auto"
        >
          Open Letter
        </button>
      </div>
    </div>
  );
}
