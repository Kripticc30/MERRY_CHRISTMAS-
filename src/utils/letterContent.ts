/**
 * Pure data, exact verbatim letter content, and deployment photo configuration.
 *
 * To replace any of the 11 photographs before deployment (Vercel/Netlify/GitHub
 * Pages), update the `src` path in the `PHOTOS` array below.
 */

export const STORAGE_KEY = 'mama_joy_christmas_letter_v1';

export const LETTER_RECIPIENT_SHORT = 'Mama Joy';
export const LETTER_RECIPIENT_FULL = 'Mary Joy Cortez';
export const LETTER_SIGN_OFF_LEAD = 'your failure son,';
export const LETTER_SIGN_OFF_NAME = 'Xyrelle Rafael Cortez';

/**
 * Exact verbatim letter text requested by the author.
 * Do not rewrite, paraphrase, or soften any wording.
 */
export const EXACT_LETTER_TEXT =
  "Merry Christmas Mama Joy, how are you? I hope you are safe and good. I am fine and keep working on myself to be a better one. I'm still progressing myself to success and I hope you are too. I'm not much of a social person right now because it will cause me a lot of work and stress and I have to protect my mental health. That's all I have to say and I apologize if I'm not responsive again. I was very shameful and can't even talk to you in person or chat, so I just write letters as a message that I am still okay and I still care about you. Never think I never cared about you—remember I'm just shameful of myself and I'm on my self-hatred and self-confrontation. Once again, Merry Christmas. I'll write letters in the New Year, so stay tuned!";

export type PhotoSide = 'left' | 'right';
export type PhotoOrientation = 'portrait' | 'landscape';

export interface LetterBeat {
  id: number;
  side: PhotoSide;
  text: string;
  /** Default image path under /public/assets/aistudio/... */
  defaultSrc: string;
  defaultAlt: string;
  defaultCaption: string;
  orientation: PhotoOrientation;
  /** CSS object-position value to keep faces framed cleanly */
  objectPosition: string;
  /** Subtle polaroid rotation in degrees for keepsake scrapbook feel */
  tiltDeg: number;
  /** Optional small trailing note below the last beat (sign-off indicator) */
  isSignOff?: boolean;
}

export interface StoredPhotoOverride {
  customSrc?: string;
  caption?: string;
}

export type PhotoOverridesMap = Record<string, StoredPhotoOverride>;

/**
 * DEPLOYMENT PHOTO CONFIGURATION
 * ---------------------------------------------------------------------------
 * Replace any photo path below with your own relative image URL (e.g. inside
 * `/public/photos/01.jpg` -> `'/photos/01.jpg'`) before deploying to Vercel,
 * Netlify, or GitHub Pages. All 11 slots weave into the letter alternating
 * left (odd) and right (even) on desktop and stacking cleanly on mobile.
 */
export interface PhotoSlotConfig {
  src: string;
  alt: string;
  caption: string;
  orientation: PhotoOrientation;
  objectPosition: string;
  tiltDeg: number;
}

export const PHOTOS: readonly PhotoSlotConfig[] = [
  {
    src: '/assets/aistudio/kitten_eb0ad34b.jpg',
    alt: 'Mama Joy gently holding a small calico kitten close',
    caption: 'Mama Joy and a little calico kitten',
    orientation: 'portrait',
    objectPosition: 'center 25%',
    tiltDeg: -1.4,
  },
  {
    src: '/assets/aistudio/swimming_pool_0c40bd9a.jpg',
    alt: 'Mama Joy sitting quietly by the edge of a blue swimming pool',
    caption: 'A calm afternoon by the pool',
    orientation: 'portrait',
    objectPosition: 'center 28%',
    tiltDeg: 1.3,
  },
  {
    src: '/assets/aistudio/mom_and_anakin_c0fdd779.jpg',
    alt: 'Mama Joy smiling side by side with Anakin',
    caption: 'Mama Joy and Anakin',
    orientation: 'portrait',
    objectPosition: 'center 20%',
    tiltDeg: -1.1,
  },
  {
    src: '/assets/aistudio/ajang_and_mom_eee5e573.jpg',
    alt: 'Ajang and Mama Joy smiling warmly together at home',
    caption: 'Ajang and Mama Joy',
    orientation: 'landscape',
    objectPosition: 'center 25%',
    tiltDeg: 1.4,
  },
  {
    src: '/assets/aistudio/me_and_mom_41034c99.jpg',
    alt: 'Framed keepsake photograph labeled Joy and Xyrelle from childhood',
    caption: 'Joy and Xyrelle — framed keepsake',
    orientation: 'portrait',
    objectPosition: 'center 22%',
    tiltDeg: -1.5,
  },
  {
    src: '/assets/aistudio/mom_and_hillary_291281d2.jpg',
    alt: 'Mama Joy and Hillary smiling together while resting',
    caption: 'Mama Joy and Hillary',
    orientation: 'portrait',
    objectPosition: 'center 24%',
    tiltDeg: 1.1,
  },
  {
    src: '/assets/aistudio/me_and_mom2_86de6edc.jpg',
    alt: 'Young Xyrelle and Mama Joy resting beside wall alphabet and number charts',
    caption: 'Early days with Mama Joy',
    orientation: 'portrait',
    objectPosition: 'center 35%',
    tiltDeg: -1.2,
  },
  {
    src: '/assets/aistudio/mom_hillary_papa_df96d44a.jpg',
    alt: 'Mama Joy and Hillary visiting Papa Rafael C. Cortez resting place',
    caption: 'Visiting Papa Rafael C. Cortez',
    orientation: 'landscape',
    objectPosition: 'center 28%',
    tiltDeg: 1.3,
  },
  {
    src: '/assets/aistudio/mom_and_april_a028919f.jpg',
    alt: 'Mama Joy and April in matching pink patterned pajamas',
    caption: 'Mama Joy and April',
    orientation: 'portrait',
    objectPosition: 'center 22%',
    tiltDeg: -1.4,
  },
  {
    src: '/assets/aistudio/mom_and_children_3653b478.jpg',
    alt: 'Mama Joy with the children smiling together in front of a softly lit rock wall',
    caption: 'Mama Joy with the children',
    orientation: 'landscape',
    objectPosition: 'center 30%',
    tiltDeg: 1.2,
  },
  {
    src: '/assets/aistudio/mom_and_collegues_b9f246a9.jpg',
    alt: 'Mama Joy taking a group selfie with colleagues on a bright indoor basketball court',
    caption: 'Mama Joy and colleagues',
    orientation: 'landscape',
    objectPosition: 'center 28%',
    tiltDeg: -1.1,
  },
];

const LETTER_SEGMENTS: readonly { text: string; isSignOff?: boolean }[] = [
  { text: 'Merry Christmas Mama Joy, how are you?' },
  { text: 'I hope you are safe and good.' },
  { text: 'I am fine and keep working on myself to be a better one.' },
  { text: "I'm still progressing myself to success and I hope you are too." },
  {
    text: "I'm not much of a social person right now because it will cause me a lot of work and stress and I have to protect my mental health.",
  },
  { text: "That's all I have to say and I apologize if I'm not responsive again." },
  {
    text: "I was very shameful and can't even talk to you in person or chat, so I just write letters as a message that I am still okay and I still care about you.",
  },
  {
    text: "Never think I never cared about you—remember I'm just shameful of myself and I'm on my self-hatred and self-confrontation.",
  },
  { text: 'Once again, Merry Christmas.' },
  { text: "I'll write letters in the New Year, so stay tuned!" },
  { text: '', isSignOff: true },
];

/**
 * 11 verbatim segments of the letter paired with the 11 alternating family photos.
 * Concatenating `text` across all non-signoff beats joined by a single space equals
 * `EXACT_LETTER_TEXT` character-for-character.
 */
export const LETTER_BEATS: readonly LetterBeat[] = PHOTOS.map((photo, index) => ({
  id: index + 1,
  side: index % 2 === 0 ? 'left' : 'right',
  text: LETTER_SEGMENTS[index]?.text ?? '',
  defaultSrc: photo.src,
  defaultAlt: photo.alt,
  defaultCaption: photo.caption,
  orientation: photo.orientation,
  objectPosition: photo.objectPosition,
  tiltDeg: photo.tiltDeg,
  isSignOff: LETTER_SEGMENTS[index]?.isSignOff,
}));

/** Returns 'left' for odd slot numbers (1, 3, 5, ...) and 'right' for even slot numbers (2, 4, ...). */
export function getAlternatingSide(indexZeroBased: number): PhotoSide {
  return indexZeroBased % 2 === 0 ? 'left' : 'right';
}

/** Joins the letter prose segments to verify exact fidelity with the verbatim message. */
export function reconstructLetterText(beats: readonly LetterBeat[]): string {
  return beats
    .map((beat) => beat.text.trim())
    .filter((segment) => segment.length > 0)
    .join(' ');
}

/** Formats figure numbering as clean editorial text, e.g. "Photo 01 of 11". */
export function formatPhotoNumber(id: number, total = 11): string {
  const paddedId = String(id).padStart(2, '0');
  const paddedTotal = String(total).padStart(2, '0');
  return `${paddedId} / ${paddedTotal}`;
}

/** Trims and bounds user-entered photo captions for neat polaroid layout and safe storage. */
export function sanitizeCaption(input: string, maxLength = 120): string {
  return input.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

/** Safely parses saved photo overrides from localStorage JSON. */
export function parseStoredOverrides(raw: string | null): PhotoOverridesMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const result: PhotoOverridesMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const entry = value as Record<string, unknown>;
      const clean: StoredPhotoOverride = {};
      if (typeof entry.customSrc === 'string' && entry.customSrc.startsWith('data:image/')) {
        clean.customSrc = entry.customSrc;
      }
      if (typeof entry.caption === 'string') {
        clean.caption = entry.caption.slice(0, 120);
      }
      if (clean.customSrc !== undefined || clean.caption !== undefined) {
        result[key] = clean;
      }
    }
    return result;
  } catch {
    return {};
  }
}

/** Returns the active display image URL for a given letter beat. */
export function getActivePhotoSrc(beat: LetterBeat, overrides: PhotoOverridesMap): string {
  return overrides[String(beat.id)]?.customSrc || beat.defaultSrc;
}

/** Returns the active display caption for a given letter beat. */
export function getActiveCaption(beat: LetterBeat, overrides: PhotoOverridesMap): string {
  const stored = overrides[String(beat.id)]?.caption;
  return stored !== undefined ? stored : beat.defaultCaption;
}
