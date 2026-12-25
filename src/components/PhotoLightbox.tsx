import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LetterBeat, formatPhotoNumber } from '../utils/letterContent';

interface PhotoLightboxProps {
  beat: LetterBeat | null;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PhotoLightbox({
  beat,
  totalCount,
  onClose,
  onPrev,
  onNext,
}: PhotoLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!beat) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onPrev();
      } else if (event.key === 'ArrowRight') {
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [beat, onClose, onPrev, onNext]);

  if (!beat) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${beat.id} of ${totalCount}: ${beat.defaultCaption}`}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#08120e]/90 p-3 sm:backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#c5a467]/35 bg-[#fbf6ec] shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Lightbox Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#dfd4be] px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-[#4e453d] uppercase">
            <span className="tabular-nums font-semibold text-[#162920]">
              {formatPhotoNumber(beat.id, totalCount)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">Family keepsake</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-[#231f1b] transition-colors hover:bg-[#efe6d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b2c35]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Viewer */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#132920] p-3 sm:p-5">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous photo"
            className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#0f2119]/85 text-[#f8f3e8] transition-colors hover:bg-[#8b2c35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2cfa3] sm:left-3"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <img
            src={beat.defaultSrc}
            alt={beat.defaultAlt}
            referrerPolicy="no-referrer"
            className="max-h-[60dvh] w-auto max-w-full rounded-[2px] object-contain shadow-lg"
          />

          <button
            type="button"
            onClick={onNext}
            aria-label="Next photo"
            className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#0f2119]/85 text-[#f8f3e8] transition-colors hover:bg-[#8b2c35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2cfa3] sm:right-3"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Lightbox Caption */}
        <div className="border-t border-[#dfd4be] bg-[#fffdf8] px-4 py-3.5 text-center sm:px-8 sm:py-4">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[-0.015em] text-[#162920] sm:text-2xl">
            {beat.defaultCaption}
          </p>
          {beat.text && (
            <p className="mx-auto mt-1.5 max-w-[54ch] text-[13px] leading-[1.75] italic tracking-[0.005em] text-[#4e453d] text-pretty sm:text-[14.5px]">
              “{beat.text}”
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
