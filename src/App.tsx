import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import {
  CandyCaneDivider,
  CornerBotanical,
  FestiveHeaderRibbon,
  SeasonalPostmarkStamp,
  SideGarlandAccent,
  WaxSeal,
} from './components/HolidayOrnaments';
import { IntroScreen } from './components/IntroScreen';
import { ParolLightsBar } from './components/ParolLightsBar';
import { PhotoLightbox } from './components/PhotoLightbox';
import { PolaroidCard } from './components/PolaroidCard';
import { PresentReveal, type PresentRevealHandle } from './components/PresentReveal';
import { SnowCanvas } from './components/SnowCanvas';
import {
  DEFAULT_AUDIO_SRC,
  DEFAULT_LOOP_ENABLED,
  SEASONAL_POSTMARKS,
  shouldSkipIntro,
} from './utils/holidayAtmosphere';
import { HolidaySynthEngine } from './utils/holidaySynth';
import {
  LETTER_BEATS,
  LETTER_RECIPIENT_FULL,
  LETTER_RECIPIENT_SHORT,
  LETTER_SIGN_OFF_LEAD,
  LETTER_SIGN_OFF_NAME,
} from './utils/letterContent';

const BG_MUSIC_VOLUME = 0.58;
const DUCKED_MUSIC_VOLUME = 0.1;

function getInitialIntroVisible(): boolean {
  if (typeof window === 'undefined') return false;
  return !shouldSkipIntro(window.location.search);
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(getInitialIntroVisible);
  const [introPhase, setIntroPhase] = useState<'idle' | 'unsealing' | 'parting'>('idle');
  const [letterSettled, setLetterSettled] = useState<boolean>(() => !getInitialIntroVisible());
  const [presentOpen, setPresentOpen] = useState(false);
  const [lightboxId, setLightboxId] = useState<number | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);

  const revealRefs = useRef<Array<HTMLElement | null>>([]);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const presentRevealRef = useRef<PresentRevealHandle | null>(null);
  const synthFallbackRef = useRef<HolidaySynthEngine | null>(null);
  const audioErrorRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const duckRafRef = useRef<number | null>(null);

  useEffect(() => {
    synthFallbackRef.current = new HolidaySynthEngine();
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (duckRafRef.current !== null) {
        cancelAnimationFrame(duckRafRef.current);
      }
      synthFallbackRef.current?.dispose();
      synthFallbackRef.current = null;
    };
  }, []);

  // Lock body scroll while intro or present modal is open
  useEffect(() => {
    const lockScroll = showIntro || presentOpen;
    document.body.style.overflow = lockScroll ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showIntro, presentOpen]);

  // Smooth reading progress hairline indicator along top edge
  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadingProgress(0);
        return;
      }
      setReadingProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [showIntro]);

  // Scroll-reveal observer (respects prefers-reduced-motion; hero stays immediately visible)
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nodes = revealRefs.current.filter(Boolean) as HTMLElement[];

    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -28px 0px' }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const rampMusicVolume = useCallback((targetVolume: number, durationMs: number) => {
    if (duckRafRef.current !== null) {
      cancelAnimationFrame(duckRafRef.current);
      duckRafRef.current = null;
    }

    const audio = bgAudioRef.current;
    const startAudioVol = audio ? audio.volume : BG_MUSIC_VOLUME;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const next = startAudioVol + (targetVolume - startAudioVol) * progress;
      if (audio) {
        audio.volume = Math.max(0, Math.min(1, next));
      }
      synthFallbackRef.current?.setVolume(next * 0.78);
      if (progress < 1) {
        duckRafRef.current = requestAnimationFrame(step);
      } else {
        duckRafRef.current = null;
      }
    };

    duckRafRef.current = requestAnimationFrame(step);
  }, []);

  const handleCheerStart = useCallback(() => {
    rampMusicVolume(DUCKED_MUSIC_VOLUME, 180);
  }, [rampMusicVolume]);

  const handleCheerEnd = useCallback(() => {
    rampMusicVolume(BG_MUSIC_VOLUME, 900);
  }, [rampMusicVolume]);

  const startBackgroundMusic = () => {
    const audio = bgAudioRef.current;
    if (audio && !audioErrorRef.current) {
      audio.loop = DEFAULT_LOOP_ENABLED;
      audio.volume = BG_MUSIC_VOLUME;
      audio.play().catch(() => {
        if (audio.error) {
          audioErrorRef.current = true;
          synthFallbackRef.current?.setVolume(0.45);
          void synthFallbackRef.current?.start();
        }
      });
      return;
    }

    synthFallbackRef.current?.setVolume(0.45);
    void synthFallbackRef.current?.start();
  };

  // ~1.3s multi-step unsealing choreography (seal pulse/crack/lift -> light beam -> curtain dissolve -> letter settles)
  const handleOpenLetter = () => {
    startBackgroundMusic();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setShowIntro(false);
      setIntroPhase('idle');
      setLetterSettled(true);
      return;
    }

    setIntroPhase('unsealing');

    const tPart = window.setTimeout(() => {
      setIntroPhase('parting');
      setLetterSettled(true);
    }, 580);

    const tDone = window.setTimeout(() => {
      setShowIntro(false);
      setIntroPhase('idle');
    }, 1300);

    timersRef.current.push(tPart, tDone);
  };

  const activeLightboxIndex = useMemo(
    () => (lightboxId === null ? -1 : LETTER_BEATS.findIndex((item) => item.id === lightboxId)),
    [lightboxId]
  );

  const activeLightboxBeat =
    activeLightboxIndex >= 0 ? LETTER_BEATS[activeLightboxIndex] : null;

  const handlePrevPhoto = () => {
    if (activeLightboxIndex < 0) return;
    const prevIdx = (activeLightboxIndex - 1 + LETTER_BEATS.length) % LETTER_BEATS.length;
    setLightboxId(LETTER_BEATS[prevIdx].id);
  };

  const handleNextPhoto = () => {
    if (activeLightboxIndex < 0) return;
    const nextIdx = (activeLightboxIndex + 1) % LETTER_BEATS.length;
    setLightboxId(LETTER_BEATS[nextIdx].id);
  };

  return (
    <div className="evergreen-backdrop safe-x relative min-h-[100dvh] overflow-x-clip">
      {/* Headless looping Star ng Pasko background track (no player UI) */}
      <audio
        ref={bgAudioRef}
        src={DEFAULT_AUDIO_SRC}
        loop={DEFAULT_LOOP_ENABLED}
        preload="auto"
        onError={() => {
          audioErrorRef.current = true;
        }}
      />

      {/* Always-on warm candlelight vignette glow */}
      <div
        aria-hidden="true"
        className="no-print candlelight-vignette pointer-events-none fixed inset-0 z-0"
      />

      {/* Outer desktop pine & gold berry margin garland accents */}
      <SideGarlandAccent side="left" />
      <SideGarlandAccent side="right" />

      {/* Always-on gentle falling snow canvas (respects prefers-reduced-motion) */}
      <SnowCanvas enabled={!showIntro && !presentOpen} />

      {/* Ultra-slim top reading progress hairline */}
      <div
        aria-hidden="true"
        className="no-print fixed inset-x-0 top-0 z-40 h-[2.5px] origin-left bg-gradient-to-r from-[#8b2c35] via-[#c5a467] to-[#e2cfa3] transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${readingProgress})` }}
      />

      {/* Always-on glowing top-edge parol & string-lights bar */}
      <div className="pt-[env(safe-area-inset-top,0px)]">
        <ParolLightsBar enabled={true} />
      </div>

      {/* Main cream keepsake stationery letter container */}
      <main
        id="top"
        className="relative z-20 mx-auto max-w-[1040px] px-3 pt-1.5 pb-[max(2.5rem,env(safe-area-inset-bottom,2rem))] sm:px-6 sm:pt-3 sm:pb-16"
      >
        <article
          className={`letter-sheet parchment-surface relative rounded-[6px] border border-[#c5a467]/50 px-4 pt-8 pb-10 shadow-[0_28px_72px_rgba(0,0,0,0.48)] sm:px-10 sm:pt-10 sm:pb-12 md:px-14 md:pt-12 md:pb-14 ${
            letterSettled ? 'is-settled' : 'is-waiting'
          }`}
        >
          {/* Double-lined gold stationery border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-[4px] border border-[#c5a467]/38 sm:inset-3"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[3px] border border-dashed border-[#c5a467]/22 sm:inset-4"
          />

          {/* Four corner holly, pine & cranberry botanical SVG ornaments */}
          <CornerBotanical position="top-left" />
          <CornerBotanical position="top-right" />
          <CornerBotanical position="bottom-left" />
          <CornerBotanical position="bottom-right" />

          {/* Quiet date header inside letter sheet */}
          <p className="stagger-header relative z-10 border-b border-[#dfd4be] pb-3.5 text-center text-[11px] font-medium tracking-[0.12em] text-[#4e453d] uppercase sm:text-xs">
            Christmas Day · December 25, 2026
          </p>

          {/* Hero Greeting */}
          <header className="stagger-greeting relative z-10 py-6 text-center sm:py-9">
            {/* Subtle corner seasonal postmark stamp (desktop) */}
            <div className="pointer-events-none hidden sm:absolute sm:top-6 sm:right-2 sm:block md:right-4">
              <SeasonalPostmarkStamp mark={SEASONAL_POSTMARKS[0]} />
            </div>

            <FestiveHeaderRibbon label={`A holiday letter to ${LETTER_RECIPIENT_SHORT}`} />

            <h1 className="mx-auto mt-1.5 max-w-full text-balance font-[family-name:var(--font-display)] text-[clamp(2.55rem,11vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-[#162920] [overflow-wrap:anywhere]">
              Merry Christmas
            </h1>

            <p className="mt-2.5 max-w-full font-[family-name:var(--font-display)] text-[clamp(1.38rem,5.2vw,2rem)] font-medium italic tracking-[-0.005em] text-[#463d35] [overflow-wrap:anywhere]">
              {LETTER_RECIPIENT_FULL}
            </p>

            <div className="mt-5">
              <CandyCaneDivider />
            </div>

            {/* Subtle seasonal legend */}
            <p className="mt-3 text-[clamp(0.6rem,2.4vw,0.6875rem)] font-medium tracking-[0.14em] text-[#5c5147] uppercase [overflow-wrap:anywhere]">
              Noche Buena · Simbang Gabi · Pasko
            </p>
          </header>

          {/* Letter Body with 11 Alternating Photos */}
          <section
            id="the-letter"
            aria-label="Christmas letter message and 11 family photographs"
            className="relative z-10 mt-2 space-y-12 sm:space-y-16"
          >
            {LETTER_BEATS.map((beat, index) => {
              const isPhotoLeft = beat.side === 'left';
              const isOpening = index === 0;
              const showSimbangStamp = index === 4;
              const showPaskoStamp = index === 8;

              return (
                <div key={beat.id}>
                  <div
                    id={`photo-${beat.id}`}
                    ref={(el) => {
                      revealRefs.current[index] = el;
                    }}
                    className={`letter-beat reveal-item relative grid items-center gap-7 md:grid-cols-12 md:gap-10 lg:gap-14 ${
                      isOpening ? 'is-visible stagger-first-beat' : ''
                    }`}
                  >
                    {/* Photo Column (odd = left, even = right on desktop; clean stack on mobile) */}
                    <div
                      className={`min-w-0 md:col-span-5 ${
                        isPhotoLeft ? 'md:order-1' : 'md:order-2'
                      }`}
                    >
                      <PolaroidCard beat={beat} onOpenLightbox={setLightboxId} />
                    </div>

                    {/* Letter Text Column */}
                    <div
                      className={`min-w-0 md:col-span-7 ${
                        isPhotoLeft ? 'md:order-2' : 'md:order-1 md:text-right'
                      }`}
                    >
                      {beat.isSignOff ? (
                        <div id="sign-off" className="mx-auto max-w-prose pt-2 md:mx-0">
                          <div
                            aria-hidden="true"
                            className={`mb-5 h-px w-16 bg-[#c5a467]/75 ${
                              isPhotoLeft ? '' : 'md:ml-auto'
                            }`}
                          />
                          <p className="text-[clamp(1.06rem,4.2vw,1.25rem)] leading-[1.6] italic tracking-[0.01em] text-[#4e453d]">
                            {LETTER_SIGN_OFF_LEAD}
                          </p>
                          <p className="mt-2 max-w-full font-[family-name:var(--font-display)] text-[clamp(2.05rem,8.5vw,3.2rem)] leading-[1.06] font-semibold tracking-[-0.02em] text-[#162920] [overflow-wrap:anywhere]">
                            {LETTER_SIGN_OFF_NAME}
                          </p>
                          <div className="mt-6 flex items-center gap-4">
                            <WaxSeal monogram="MJC" />
                            <div className="text-left text-[11.5px] leading-snug tracking-[0.02em] text-[#5c5147]">
                              <p className="font-[family-name:var(--font-script)] text-[1.45rem] leading-none text-[#8b2c35]">
                                Pasko
                              </p>
                              <p className="mt-0.5 font-medium text-[#463d35]">Sealed for Christmas</p>
                              <p>December 25 · 2026</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className={isPhotoLeft ? '' : 'md:ml-auto'}>
                          <p
                            className={`mx-auto max-w-[58ch] text-[clamp(1.06rem,4.1vw,1.24rem)] leading-[1.85] tracking-[0.01em] text-[#231c18] text-pretty [overflow-wrap:break-word] sm:leading-[1.88] md:mx-0 ${
                              isOpening ? 'editorial-initial' : ''
                            } ${isPhotoLeft ? '' : 'md:ml-auto'}`}
                          >
                            {beat.text}
                          </p>

                          {/* Subtle seasonal margin postmarks */}
                          {showSimbangStamp && (
                            <div className="mt-6 hidden md:flex md:justify-end">
                              <SeasonalPostmarkStamp mark={SEASONAL_POSTMARKS[1]} />
                            </div>
                          )}
                          {showPaskoStamp && (
                            <div className="mt-6 hidden md:flex md:justify-start">
                              <SeasonalPostmarkStamp mark={SEASONAL_POSTMARKS[2]} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delicate candy-cane & gold divider between major letter sections */}
                  {(index === 3 || index === 7) && (
                    <div className="mt-12 sm:mt-16">
                      <CandyCaneDivider />
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Prominent "Open Present" CTA right after the sign-off */}
          <div
            id="open-present"
            className="no-print relative z-10 mt-12 border-t border-[#dfd4be] pt-9 pb-1 text-center sm:mt-14 sm:pt-10"
          >
            <p className="text-[11px] font-medium tracking-[0.14em] text-[#8b2c35] uppercase sm:text-xs">
              One last holiday surprise
            </p>
            <button
              type="button"
              onClick={() => {
                presentRevealRef.current?.unlockAudio();
                setPresentOpen(true);
              }}
              className="mt-4 inline-flex min-h-[48px] min-w-[44px] w-full max-w-[260px] items-center justify-center gap-2.5 rounded-lg border border-[#e2cfa3]/70 bg-[#8b2c35] px-7 py-3.5 text-sm font-medium tracking-wide whitespace-nowrap text-[#f8f3e8] shadow-[0_14px_34px_rgba(110,31,39,0.36)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f8e8c1] hover:bg-[#9e353f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#132920] sm:w-auto sm:gap-3 sm:px-8 sm:py-4 sm:text-base"
            >
              <Gift className="h-5 w-5 shrink-0 text-[#f2dfb0]" />
              <span>Open Present</span>
            </button>
          </div>
        </article>
      </main>

      {/* Tap-to-view lightbox modal */}
      <PhotoLightbox
        beat={activeLightboxBeat}
        totalCount={LETTER_BEATS.length}
        onClose={() => setLightboxId(null)}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
      />

      {/* Full-screen hyped 5-beat Gift Box Present Reveal stage with music ducking */}
      <PresentReveal
        ref={presentRevealRef}
        isOpen={presentOpen}
        onClose={() => setPresentOpen(false)}
        onCheerStart={handleCheerStart}
        onCheerEnd={handleCheerEnd}
      />

      {/* Cinematic holiday intro screen (single Open Letter CTA + unsealing choreography) */}
      {showIntro && (
        <IntroScreen phase={introPhase} onOpenLetter={handleOpenLetter} />
      )}
    </div>
  );
}
