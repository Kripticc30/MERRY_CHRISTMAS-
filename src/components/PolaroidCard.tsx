import { useEffect, useState } from 'react';
import { Expand, Image as ImageIcon } from 'lucide-react';
import { LetterBeat, formatPhotoNumber } from '../utils/letterContent';

interface PolaroidCardProps {
  beat: LetterBeat;
  onOpenLightbox: (id: number) => void;
}

export function PolaroidCard({ beat, onOpenLightbox }: PolaroidCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [beat.defaultSrc]);

  const aspectClass =
    beat.orientation === 'landscape' ? 'aspect-[4/3]' : 'aspect-[4/5]';

  return (
    <figure
      className="polaroid-card group relative mx-auto w-full max-w-[330px] rounded-[3px] bg-[#fffdf8] p-2.5 pb-3.5 shadow-[0_14px_34px_rgba(19,41,32,0.16)] transition-transform duration-300 ease-out hover:rotate-0 sm:max-w-[345px] sm:p-3 sm:pb-4"
      style={{ transform: `rotate(${beat.tiltDeg}deg)` }}
    >
      {/* Subtle linen washi tape accent */}
      <span
        aria-hidden="true"
        className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-1 rounded-[1px]"
      />

      {/* Photo Frame / Tap-to-view Lightbox trigger */}
      <button
        type="button"
        onClick={() => onOpenLightbox(beat.id)}
        aria-label={`View photo ${beat.id}: ${beat.defaultCaption}`}
        className={`relative block w-full overflow-hidden rounded-[2px] bg-[#ebe3d3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b2c35] ${aspectClass}`}
      >
        {!imgFailed && beat.defaultSrc ? (
          <img
            src={beat.defaultSrc}
            alt={beat.defaultAlt}
            loading={beat.id <= 2 ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{ objectPosition: beat.objectPosition }}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ece4d4] to-[#dfd3bc] px-4 text-center text-[#5a5249]">
            <ImageIcon className="h-7 w-7 opacity-70" />
            <span className="text-xs italic">Photo {formatPhotoNumber(beat.id)}</span>
          </div>
        )}

        {/* Quiet hover expand affordance */}
        <span
          aria-hidden="true"
          className="no-print absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0f2119]/75 text-[#f8f3e8] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
        >
          <Expand className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Pure keepsake caption & photo number */}
      <figcaption className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <span className="min-w-0 flex-1 text-left text-[13.5px] leading-[1.5] italic tracking-[0.005em] text-[#3e352d] text-pretty [overflow-wrap:anywhere]">
          {beat.defaultCaption}
        </span>
        <span className="shrink-0 pt-0.5 text-[11px] font-medium tabular-nums tracking-[0.04em] text-[#5c5147]">
          {formatPhotoNumber(beat.id)}
        </span>
      </figcaption>
    </figure>
  );
}
