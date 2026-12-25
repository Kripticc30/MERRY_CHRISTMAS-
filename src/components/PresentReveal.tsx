import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { CheerSynthEngine } from '../utils/cheerSynth';
import { generateConfettiPieces } from '../utils/holidayAtmosphere';
import { LETTER_RECIPIENT_FULL } from '../utils/letterContent';

export interface PresentRevealHandle {
  unlockAudio: () => void;
}

interface PresentRevealProps {
  isOpen: boolean;
  onClose: () => void;
  onCheerStart?: () => void;
  onCheerEnd?: () => void;
}

type RevealPhase = 'spotlight' | 'dropping' | 'shaking' | 'burst' | 'revealed';

export const PresentReveal = forwardRef<PresentRevealHandle, PresentRevealProps>(
  function PresentReveal({ isOpen, onClose, onCheerStart, onCheerEnd }, ref) {
    const [phase, setPhase] = useState<RevealPhase>('spotlight');
    const [burstKey, setBurstKey] = useState(0);

    const cheerSynthRef = useRef<CheerSynthEngine | null>(null);
    const timersRef = useRef<number[]>([]);

    const confettiPieces = useMemo(
      () => generateConfettiPieces(72, 1225 + burstKey),
      [burstKey]
    );

    useEffect(() => {
      cheerSynthRef.current = new CheerSynthEngine();
      return () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
        cheerSynthRef.current?.dispose();
        cheerSynthRef.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({
      unlockAudio: () => {
        cheerSynthRef.current?.unlock();
      },
    }));

    const clearTimers = () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };

    const triggerCheer = useCallback(() => {
      cheerSynthRef.current?.stop();
      onCheerStart?.();
      cheerSynthRef.current?.playCheer(0.92).catch(() => {});

      const restoreTimer = window.setTimeout(() => {
        onCheerEnd?.();
      }, 3100);
      timersRef.current.push(restoreTimer);
    }, [onCheerStart, onCheerEnd]);

    const startSequence = useCallback(() => {
      // Unlock synchronously on tap (handles Replay Present click directly)
      cheerSynthRef.current?.unlock();
      clearTimers();
      setBurstKey((prev) => prev + 1);

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        setPhase('revealed');
        triggerCheer();
        return;
      }

      // Beat 1: spotlight ignition + stage zoom-in
      setPhase('spotlight');

      // Beat 2: gift box drops/bounces in with ribbon shimmer
      const tDrop = window.setTimeout(() => {
        setPhase('dropping');
      }, 240);

      // Beat 3: escalating anticipation shake
      const tShake = window.setTimeout(() => {
        setPhase('shaking');
      }, 760);

      // Beat 4: lid pop + screen-edge flash + radial shockwave ring + heavy confetti + SCREAM/CHEER
      const tBurst = window.setTimeout(() => {
        setPhase('burst');
        triggerCheer();
      }, 1520);

      // Beat 5: hyped MERRY CHRISTMAS! banner slams in with elastic bounce
      const tReveal = window.setTimeout(() => {
        setPhase('revealed');
      }, 1820);

      timersRef.current.push(tDrop, tShake, tBurst, tReveal);
    }, [triggerCheer]);

    useEffect(() => {
      if (!isOpen) {
        clearTimers();
        cheerSynthRef.current?.stop();
        onCheerEnd?.();
        return;
      }

      startSequence();
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
      };
    }, [isOpen, onClose, onCheerEnd, startSequence]);

    if (!isOpen) return null;

    const isBurstOrLater = phase === 'burst' || phase === 'revealed';
    const isBoxVisible = phase !== 'spotlight';

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Christmas present reveal"
        className={`no-print present-stage safe-screen fixed inset-0 z-50 flex flex-col items-center justify-center overflow-x-clip overflow-y-auto px-4 py-8 text-center sm:px-6 ${
          phase === 'spotlight' ? 'is-zooming' : 'is-settled'
        }`}
      >
        {/* Screen-edge warm golden flash at the moment of burst */}
        {isBurstOrLater && (
          <div
            key={`flash-${burstKey}`}
            aria-hidden="true"
            className="present-flash pointer-events-none fixed inset-0 z-30"
          />
        )}

        {/* Radial spotlight ignition */}
        <div
          aria-hidden="true"
          className={`present-spotlight pointer-events-none fixed top-1/2 left-1/2 h-[min(140vw,920px)] w-[min(140vw,920px)] -translate-x-1/2 -translate-y-1/2 rounded-full ${
            phase !== 'spotlight' ? 'is-lit' : ''
          }`}
        />

        {/* Double border framing matching the keepsake letter */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 rounded-[8px] border border-[#c5a467]/25 sm:inset-6"
        />

        {/* Central stage: radiating shockwave ring + heavy confetti burst + 3D gift box + hyped banner */}
        <div className="relative z-10 flex w-full max-w-2xl min-w-0 flex-col items-center justify-center px-1">
          {/* Expanding radial shockwave ring on burst */}
          {isBurstOrLater && (
            <div
              key={`ring-${burstKey}`}
              aria-hidden="true"
              className="present-shockwave pointer-events-none absolute top-[46%] left-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f6dfa2]"
            />
          )}

          {/* Warm golden celebration burst behind the gift */}
          <div
            aria-hidden="true"
            className={`present-rays pointer-events-none absolute top-1/2 left-1/2 h-[min(96vw,460px)] w-[min(96vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-full ${
              isBurstOrLater ? 'is-bursting' : ''
            }`}
          />

          {/* Heavy confetti fountain originating from inside the gift box */}
          {isBurstOrLater && (
            <div
              key={burstKey}
              aria-hidden="true"
              className="pointer-events-none absolute top-[44%] left-1/2 h-0 w-0"
            >
              {confettiPieces.map((piece) => (
                <span
                  key={piece.id}
                  className="confetti-piece absolute block"
                  style={{
                    width: piece.shape === 'ribbon' ? `${piece.size * 1.5}px` : `${piece.size}px`,
                    height:
                      piece.shape === 'ribbon'
                        ? `${Math.max(4, piece.size * 0.5)}px`
                        : `${piece.size}px`,
                    backgroundColor: piece.color,
                    borderRadius: piece.shape === 'diamond' ? '1px' : '2px',
                    ['--dx' as string]: `${piece.dx}px`,
                    ['--dy' as string]: `${piece.dy}px`,
                    ['--rot' as string]: `${piece.rotation}deg`,
                    animationDelay: `${piece.delayMs}ms`,
                    animationDuration: `${piece.durationMs}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Hyped celebratory banner slamming in with elastic bounce */}
          <div
            className={`present-banner mb-6 w-full max-w-full min-w-0 sm:mb-8 ${
              phase === 'revealed' ? 'is-slamming' : 'pointer-events-none opacity-0'
            }`}
          >
            <p className="inline-flex max-w-full items-center justify-center gap-1.5 text-[clamp(0.6rem,2.4vw,0.75rem)] font-medium tracking-[0.12em] text-[#f0d699] uppercase [overflow-wrap:anywhere] sm:gap-2 sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f0d699]" />
              <span>December 25 · Special Surprise</span>
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f0d699]" />
            </p>

            <h2 className="mt-2 max-w-full text-balance font-[family-name:var(--font-display)] text-[clamp(1.9rem,9vw,5.25rem)] leading-[0.98] font-bold tracking-[-0.02em] text-[#fff8e9] drop-shadow-[0_6px_28px_rgba(226,181,97,0.48)] [overflow-wrap:anywhere]">
              MERRY CHRISTMAS!
            </h2>

            <p className="mt-2.5 max-w-full font-[family-name:var(--font-display)] text-[clamp(1.22rem,4.8vw,1.95rem)] font-medium italic text-[#f2dfb0] [overflow-wrap:anywhere]">
              For Mama Joy — {LETTER_RECIPIENT_FULL}
            </p>
          </div>

          {/* Animated 3D-styled wrapped CSS gift box */}
          <div
            aria-hidden="true"
            className={`gift-scene relative mt-2 flex h-40 w-44 items-end justify-center sm:h-48 sm:w-56 ${
              !isBoxVisible
                ? 'opacity-0'
                : phase === 'dropping'
                  ? 'gift-dropping'
                  : phase === 'shaking'
                    ? 'gift-shaking'
                    : phase === 'burst'
                      ? 'gift-opening'
                      : 'gift-opened'
            }`}
          >
            {/* Ground shadow */}
            <div className="absolute bottom-0 h-5 w-40 rounded-full bg-black/45 blur-md sm:w-44" />

            {/* Glowing light escaping the open box */}
            <div className="gift-inner-glow pointer-events-none absolute bottom-14 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,245,214,0.88)_0%,rgba(232,188,104,0.42)_40%,transparent_72%)] blur-md sm:bottom-16 sm:h-32 sm:w-32" />

            {/* Gift Box Body with shimmer */}
            <div className="gift-body relative bottom-2 h-24 w-32 overflow-hidden rounded-b-[6px] border border-[#e2cfa3]/40 bg-gradient-to-b from-[#9c323c] via-[#83262f] to-[#5e1820] shadow-[inset_0_-10px_22px_rgba(0,0,0,0.28),0_18px_36px_rgba(0,0,0,0.45)] sm:h-32 sm:w-44">
              <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gradient-to-r from-[#b8914b] via-[#efdba9] to-[#b58d46] shadow-[0_0_8px_rgba(0,0,0,0.28)] sm:w-8" />
              <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 bg-gradient-to-b from-[#efdba9] via-[#d2af68] to-[#ae863f] opacity-90 sm:h-5" />
              <div className="gift-shimmer pointer-events-none absolute inset-0" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/28 to-transparent sm:w-7" />
            </div>

            {/* Gift Box Lid + Bow (pops open & flies cleanly away) */}
            <div className="gift-lid absolute bottom-[6.3rem] z-10 flex h-8 w-36 flex-col items-center rounded-[5px] border border-[#e8d5a8]/55 bg-gradient-to-b from-[#b03c47] to-[#7c232c] shadow-[0_8px_18px_rgba(0,0,0,0.35)] sm:bottom-[8.2rem] sm:h-10 sm:w-48">
              <div className="h-full w-6 bg-gradient-to-r from-[#b8914b] via-[#f1e0b4] to-[#b58d46] sm:w-8" />
              <div className="pointer-events-none absolute -top-6 flex items-end justify-center gap-0.5 sm:-top-8">
                <span className="block h-6 w-8 -rotate-[26deg] rounded-tl-[18px] rounded-tr-[18px] rounded-bl-[16px] rounded-br-[4px] border-[3px] border-[#efdba9] bg-[#c5a055]/60 shadow-md sm:h-8 sm:w-11" />
                <span className="relative z-10 -mx-2 mb-0.5 block h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#fff2cc] via-[#d8b76e] to-[#9b7635] shadow sm:h-5 sm:w-5" />
                <span className="block h-6 w-8 rotate-[26deg] rounded-tl-[18px] rounded-tr-[18px] rounded-br-[16px] rounded-bl-[4px] border-[3px] border-[#efdba9] bg-[#c5a055]/60 shadow-md sm:h-8 sm:w-11" />
              </div>
            </div>
          </div>

          {/* Message & strictly only Replay Present + Back to Letter buttons (min 46px height) */}
          <p
            className={`mt-5 max-w-[46ch] text-[clamp(0.88rem,3.5vw,0.98rem)] leading-[1.8] tracking-[0.01em] text-[#fbf6ec]/92 transition-opacity duration-500 text-pretty [overflow-wrap:anywhere] ${
              phase === 'revealed' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Wishing you a joyful, peaceful, and bright Pasko, Mama Joy. Stay tuned for more letters in the New Year!
          </p>

          <div className="mt-7 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={startSequence}
              className="inline-flex min-h-[46px] min-w-[44px] items-center justify-center gap-2 rounded-md border border-[#e2cfa3]/70 bg-[#8b2c35] px-5 py-3 text-sm font-medium whitespace-nowrap text-[#f8f3e8] shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-0.5 hover:border-[#fff3d6] hover:bg-[#9f343e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2cfa3]"
            >
              <RotateCcw className="h-4 w-4 shrink-0 text-[#f0d699]" />
              <span>Replay Present</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[46px] min-w-[44px] items-center justify-center gap-2 rounded-md border border-[#c5a467]/45 bg-[#19372a] px-5 py-3 text-sm font-medium whitespace-nowrap text-[#f8f3e8] transition-colors hover:border-[#e2cfa3] hover:bg-[#214736] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2cfa3]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[#e2cfa3]" />
              <span>Back to Letter</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
);
