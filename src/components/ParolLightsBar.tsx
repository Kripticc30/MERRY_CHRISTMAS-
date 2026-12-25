import { useMemo } from 'react';
import { generateParolBulbs } from '../utils/holidayAtmosphere';

interface ParolLightsBarProps {
  enabled: boolean;
}

/**
 * Decorative top-edge string lights & mini parol star drops draped gracefully
 * beneath the sticky header (non-sticky so mobile chrome stays <= 15%).
 */
export function ParolLightsBar({ enabled }: ParolLightsBarProps) {
  const bulbs = useMemo(() => generateParolBulbs(19, 2512), []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none relative z-20 mx-auto w-full max-w-[1160px] overflow-x-clip px-2 pt-0.5 pb-1"
    >
      {/* Delicate scalloped cord */}
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        className="h-7 w-full"
      >
        <path
          d="M0 4 Q 300 30, 600 18 T 1200 4"
          fill="none"
          stroke="#c5a467"
          strokeOpacity={enabled ? '0.45' : '0.22'}
          strokeWidth="1.2"
        />
      </svg>

      {/* Positioned glass bulbs and tiny parol stars along the drape */}
      <div className="absolute inset-x-3 top-0 flex items-start justify-between sm:inset-x-6">
        {bulbs.map((bulb) => (
          <div
            key={bulb.id}
            className="flex flex-col items-center"
            style={{ transform: `translateY(${bulb.dropPx}px)` }}
          >
            {/* Brass socket cap */}
            <span className="block h-1.5 w-1.5 rounded-t-[1px] bg-[#6e5c39]" />

            {bulb.isStar ? (
              <svg
                viewBox="0 0 18 18"
                className={`h-4 w-4 transition-opacity duration-500 ${
                  enabled ? 'parol-bulb' : 'opacity-25'
                }`}
                style={{
                  animationDelay: `${bulb.delayMs}ms`,
                  animationDuration: `${bulb.durationMs}ms`,
                  filter: enabled ? `drop-shadow(0 0 6px ${bulb.glow})` : 'none',
                }}
              >
                <path
                  d="M9 1 L11 6.5 L17 9 L11 11.5 L9 17 L7 11.5 L1 9 L7 6.5 Z"
                  fill={enabled ? bulb.color : '#696256'}
                />
              </svg>
            ) : (
              <span
                className={`block h-2.5 w-2 rounded-b-full rounded-t-[3px] transition-opacity duration-500 ${
                  enabled ? 'parol-bulb' : 'opacity-25'
                }`}
                style={{
                  backgroundColor: enabled ? bulb.color : '#595247',
                  boxShadow: enabled ? `0 0 9px 2px ${bulb.glow}` : 'none',
                  animationDelay: `${bulb.delayMs}ms`,
                  animationDuration: `${bulb.durationMs}ms`,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
