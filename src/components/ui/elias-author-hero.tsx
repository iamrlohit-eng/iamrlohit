'use client';

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode, SVGProps } from 'react';
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import type { MotionStyle, Transition } from 'motion/react';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

/* ------------------------------ Props ------------------------------ */

export interface EliasNavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface EliasBook {
  label: string;
  title: string;
  coverLines: string[];
  topics: string[];
  art: 'sunrise' | 'lamp' | 'path' | 'days' | 'mesh';
  colors: { cover: string; type: string; spine: string };
  chapter: string;
  chapterTitle: string;
  text: string;
}

export interface EliasLetter {
  eyebrow: string;
  greeting: string;
  stamp: string;
  postmark: string;
  seal: string;
  sealing: string;
  messages: string[];
  counter: string;
}

export interface EliasSocialLink {
  label: string;
  href: string;
}

export interface EliasMotion {
  delays: {
    nav: number;
    first: number;
    last: number;
    portrait: number;
    book: number;
    pad: number;
    intro: number;
    socials: number;
  };
  letterStagger: number;
  depth: { portrait: number; first: number; last: number };
  letter: {
    perCharacter: number;
    pauseAfterPunctuation: number;
    beforeSeal: number;
    press: number;
    sealHold: number;
  };
  bookTilt: number;
  bookOpen: number;
  bookCycle: number;
  spotlight: { radius: number; readyAfter: number };
  cursor: { dot: number; ring: number; disc: number; readLabel: string };
}

export interface EliasSplash {
  drawAt: number;
  drawDuration: number;
  floodAt: number;
  floodDuration: number;
  openAt: number;
  openDuration: number;
  fontTimeout: number;
}

type Overrides<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] };

export interface EliasProps {
  brand?: { name: string; href: string };
  navLinks?: { left: EliasNavItem[]; right: EliasNavItem[] };
  navCta?: { label: string; href: string };
  navStatus?: { label: string; detail: string };
  name?: { first: string; last: string };
  intro?: { roles: string[]; headline: string[]; description: string };
  portrait?: { src: string; alt: string; width: number; height: number };
  books?: EliasBook[];
  bookCard?: { href: string; open: string; close: string; folio: string };
  letter?: EliasLetter;
  socialLinks?: EliasSocialLink[];
  backdrop?: ReactNode;
  motion?: Overrides<EliasMotion>;
  splash?: Partial<EliasSplash>;
  reducedMotion?: boolean;
  className?: string;
}

/* ----------------------------- Defaults ----------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const;

const DEFAULT_MOTION: EliasMotion = {
  delays: {
    nav: 0,
    first: 0.08,
    last: 0.22,
    portrait: 0.34,
    book: 0.52,
    pad: 0.62,
    intro: 0.72,
    socials: 0.96,
  },
  letterStagger: 0.05,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: {
    perCharacter: 0.048,
    pauseAfterPunctuation: 0.28,
    beforeSeal: 1.5,
    press: 0.75,
    sealHold: 4.2,
  },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 4.2,
  spotlight: { radius: 150, readyAfter: 1.3 },
  cursor: { dot: 10, ring: 44, disc: 74, readLabel: 'Open' },
};

const DEFAULT_SPLASH: EliasSplash = {
  drawAt: 0.08,
  drawDuration: 0.7,
  floodAt: 0.65,
  floodDuration: 0.6,
  openAt: 1.25,
  openDuration: 0.8,
  fontTimeout: 0.9,
};

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
};

interface EliasContextValue {
  BRAND: { name: string; href: string };
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] };
  NAV_CTA: { label: string; href: string } | undefined;
  NAV_STATUS: { label: string; detail: string };
  NAME: { first: string; last: string };
  INTRO: { roles: string[]; headline: string[]; description: string };
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } | undefined };
  BOOKS: EliasBook[];
  BOOK_CARD: { href: string; open: string; close: string; folio: string };
  LETTER: EliasLetter;
  SOCIAL_LINKS: EliasSocialLink[];
  BACKDROP: ReactNode;
  MOTION: EliasMotion;
  SPLASH: EliasSplash;
  REDUCED: boolean | undefined;
}

const EMPTY_LETTER: EliasLetter = {
  eyebrow: '',
  greeting: '',
  stamp: '',
  postmark: '',
  seal: '',
  sealing: '',
  messages: [],
  counter: '',
};

const EliasContext = createContext<EliasContextValue | null>(null);

const useElias = () => {
  const value = useContext(EliasContext);
  if (!value) throw new Error('Elias parts must render inside <Elias>');
  return value;
};

const useReduce = () => {
  const { REDUCED } = useElias();
  const system = useReducedMotion();
  return REDUCED ?? system;
};

const IntroContext = createContext(true);
const useIntroStarted = () => useContext(IntroContext);

const OnScreenContext = createContext(true);
const useHeroOnScreen = () => useContext(OnScreenContext);

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
};

const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };
};

/**
 * Obsidian -> Electric Violet (#7F40FF) -> Luminous Lavender (#C2A4FF) -> Pearl (#EAE5EC) duotone filter
 * Matching the exact main portfolio color palette.
 */
const AuthorInkFilters = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg width='0' height='0' aria-hidden focusable='false' className='absolute' {...props}>
      <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
        <feColorMatrix
          type='matrix'
          values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'
        />
        <feComponentTransfer>
          <feFuncR type='table' tableValues='0.035 0.30 0.761 0.918' />
          <feFuncG type='table' tableValues='0.025 0.14 0.643 0.898' />
          <feFuncB type='table' tableValues='0.065 0.85 1.000 0.925' />
        </feComponentTransfer>
      </filter>

      <filter id='ea-ink-outline'>
        <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
        <feComposite in='SourceGraphic' in2='inside' operator='out' />
      </filter>
    </svg>
  );
};

/* ---------------- Dark Violet Geometric Cover Artworks ---------------- */

const AuthorCoverDays = (props: SVGProps<SVGSVGElement>) => {
  const days = Array.from({ length: 20 }, (_, index) => ({
    x: 20 + (index % 5) * 15,
    y: 84 + Math.floor(index / 5) * 11,
    marked: index === 12 || index === 6,
  }));

  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#0F0C18' />
      <circle cx='82' cy='26' r='28' fill='rgba(127, 64, 255, 0.16)' />
      {days.map((day) => (
        <circle
          key={`${day.x}-${day.y}`}
          cx={day.x}
          cy={day.y}
          r={day.marked ? 4.8 : 3.2}
          fill={day.marked ? '#C2A4FF' : 'rgba(127, 64, 255, 0.42)'}
        />
      ))}
    </svg>
  );
};

const AuthorCoverLamp = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#110E1A' />
    <circle cx='68' cy='86' r='34' fill='rgba(127, 64, 255, 0.22)' />
    <circle cx='68' cy='86' r='16' fill='rgba(194, 164, 255, 0.28)' />
    <rect x='12' y='112' width='58' height='9' rx='1.5' fill='#7F40FF' />
    <rect x='18' y='101' width='46' height='9' rx='1.5' fill='#522AA8' />
    <rect x='14' y='90' width='38' height='9' rx='1.5' fill='rgba(194, 164, 255, 0.6)' />
    <rect x='0' y='122' width='100' height='17' fill='#08060C' />
  </svg>
);

const AuthorCoverPath = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#100C1A' />
    <circle cx='80' cy='32' r='8' fill='#C2A4FF' opacity='0.85' />
    <path
      d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18'
      fill='none'
      stroke='#7F40FF'
      strokeWidth='6'
      strokeLinecap='round'
    />
    <g fill='#EAE5EC' opacity='0.8'>
      <circle cx='79' cy='128' r='1.7' />
      <circle cx='65' cy='116' r='1.7' />
      <circle cx='73' cy='100' r='1.7' />
      <circle cx='60' cy='88' r='1.7' />
      <circle cx='42' cy='82' r='1.7' />
    </g>
  </svg>
);

const AuthorCoverSunrise = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#120D1E' />
    <circle cx='50' cy='96' r='40' fill='rgba(127, 64, 255, 0.24)' />
    <path d='M20 96a30 30 0 0 1 60 0Z' fill='#7F40FF' />
    <rect y='96' width='100' height='43' fill='#09070E' />
    <rect x='14' y='105' width='72' height='2.2' rx='1.1' fill='#C2A4FF' opacity='0.65' />
    <rect x='24' y='113' width='52' height='2.2' rx='1.1' fill='#7F40FF' opacity='0.8' />
    <rect x='34' y='121' width='32' height='2.2' rx='1.1' fill='#C2A4FF' opacity='0.45' />
  </svg>
);

const AuthorCoverMesh = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#0E0A17' />
    <g stroke='rgba(194, 164, 255, 0.28)' strokeWidth='0.9'>
      <line x1='20' y1='84' x2='52' y2='96' />
      <line x1='52' y1='96' x2='82' y2='80' />
      <line x1='52' y1='96' x2='34' y2='122' />
      <line x1='52' y1='96' x2='76' y2='122' />
      <line x1='20' y1='84' x2='34' y2='122' />
      <line x1='82' y1='80' x2='76' y2='122' />
    </g>
    <g fill='#C2A4FF'>
      <circle cx='20' cy='84' r='3' />
      <circle cx='82' cy='80' r='3' />
      <circle cx='34' cy='122' r='2.8' />
      <circle cx='76' cy='122' r='2.8' />
    </g>
    <circle cx='52' cy='96' r='6' fill='#7F40FF' />
    <circle cx='52' cy='96' r='12' fill='none' stroke='rgba(194, 164, 255, 0.45)' strokeWidth='0.8' />
  </svg>
);

const COVER_ART = {
  sunrise: AuthorCoverSunrise,
  lamp: AuthorCoverLamp,
  path: AuthorCoverPath,
  days: AuthorCoverDays,
  mesh: AuthorCoverMesh,
};

/* ------------------------- Ink CTA Button ------------------------- */

type InkButtonProps = {
  label: string;
  icon?: 'right' | 'up-right';
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

const InkButton = ({
  label,
  icon = 'right',
  href,
  disabled = false,
  onClick,
  className,
}: InkButtonProps) => {
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon;
  const classes = cn('ea-cta', icon === 'up-right' && 'ea-cta-diagonal', className);

  const content = (
    <>
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type='button' className={classes} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  );
};

/* ------------------------- Masked Word Reveal ------------------------- */

type MaskedWordProps = {
  text: string;
  delay: number;
  from: 'below' | 'above';
  reverse?: boolean;
};

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return [];
  const style = getComputedStyle(element);
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text;
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  const width = (value: string) => context.measureText(value).width;

  return [...shown].map((letter, index) => {
    const next = shown[index + 1];
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0;
  });
};

const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  const { MOTION } = useElias();
  const [kerning, setKerning] = useState<number[]>([]);
  const wordRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReduce();
  const started = useIntroStarted();

  const letters = [...text];
  const offset = from === 'below' ? '108%' : '-108%';

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text));
    });
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index;
        return (
          <span
            key={`${letter}-${index}`}
            className='ea-letter-mask inline-block'
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className='inline-block'
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter === ' ' ? '\u00A0' : letter}
            </m.span>
          </span>
        );
      })}
    </span>
  );
};

/* ------------------------- Custom Trailing Cursor ------------------------- */

type CursorMode = 'dot' | 'link' | 'read' | 'photo';

const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 };

const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot';
  if (target.closest('.ea-book-frame')) return 'read';
  if (target.closest('.ea-portrait-card')) return 'photo';
  if (target.closest('a, button')) return 'link';
  return 'dot';
};

const InkCursor = () => {
  const [mode, setMode] = useState<CursorMode>('dot');
  const rootRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<CursorMode>('dot');

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const visible = useMotionValue(0);
  const trailX = useSpring(x, TRAIL_SPRING);
  const trailY = useSpring(y, TRAIL_SPRING);

  const { MOTION } = useElias();
  const { dot, ring, disc, readLabel } = MOTION.cursor;

  useEffect(() => {
    const hero = rootRef.current?.parentElement;
    if (!hero) return;

    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const next = modeFor(event.target);

      x.set(event.clientX - rect.left);
      y.set(event.clientY - rect.top);
      visible.set(1);

      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };

    const handleLeave = () => visible.set(0);

    hero.addEventListener('pointermove', handleMove, { passive: true });
    hero.addEventListener('pointerleave', handleLeave);

    return () => {
      hero.removeEventListener('pointermove', handleMove);
      hero.removeEventListener('pointerleave', handleLeave);
    };
  }, [x, y, visible]);

  return (
    <div ref={rootRef} aria-hidden className='pointer-events-none absolute inset-0 z-[60] overflow-hidden'>
      <m.div className='absolute top-0 left-0' style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div
          className='border-ea-lavender absolute rounded-full border-[1.5px]'
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={
            mode === 'link'
              ? { transform: 'scale(1)', opacity: 1 }
              : { transform: 'scale(0.2)', opacity: 0 }
          }
          transition={{ duration: 0.3, ease: EASE }}
        />
        <m.div
          className='bg-ea-accent text-ea-ink absolute grid place-items-center rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase'
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={
            mode === 'read' || mode === 'photo'
              ? { transform: 'scale(1)', opacity: 1 }
              : { transform: 'scale(0)', opacity: 0 }
          }
          transition={{ duration: 0.32, ease: EASE }}
        >
          {mode === 'photo' ? 'Focus' : readLabel}
        </m.div>
      </m.div>

      <m.div className='absolute top-0 left-0' style={{ x, y, opacity: visible }}>
        <m.div
          className='bg-ea-lavender ring-ea-page absolute rounded-full ring-2'
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{
            transform:
              mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.55)' : 'scale(0)',
          }}
          transition={{ duration: 0.24, ease: EASE }}
        />
      </m.div>
    </div>
  );
};

/* ------------------------- Opening Ink Splash ------------------------- */

const SWEEP_EASE = [0.76, 0, 0.24, 1] as const;
const FLOOD = { fromRadius: 70, toRadius: 780 };

const InkSplash = ({ onOpen }: { onOpen: () => void }) => {
  const { INTRO, NAME, SPLASH } = useElias();
  const [tracing, setTracing] = useState(false);
  const [done, setDone] = useState(false);
  const openedRef = useRef(false);

  const clipId = useId();
  const wipeId = useId();
  const hole = useMotionValue(0);
  const holeEdge = useTransform(hole, (value) => value - 1);
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`;

  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    onOpen();
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24;
    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() =>
      setDone(true)
    );
  }, [hole, onOpen, SPLASH.openDuration]);

  useEffect(() => {
    let active = true;
    const timeout = new Promise((resolve) => window.setTimeout(resolve, SPLASH.fontTimeout * 1000));
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true);
    });
    return () => {
      active = false;
    };
  }, [SPLASH.fontTimeout]);

  useEffect(() => {
    if (!tracing) return;
    const timer = window.setTimeout(open, SPLASH.openAt * 1000);
    return () => window.clearTimeout(timer);
  }, [tracing, open, SPLASH.openAt]);

  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', open);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('keydown', open);
    };
  }, [done, open]);

  if (done) return null;

  return (
    <m.div
      aria-hidden
      className='ea-splash bg-ea-page fixed top-0 left-0 z-50 flex h-svh w-full flex-col'
      style={{ maskImage, WebkitMaskImage: maskImage }}
      onPointerDown={open}
    >
      <div className='ea-wrap flex h-18 shrink-0 items-center justify-between'>
        <m.p
          className='text-ea-muted flex gap-[0.6em] text-[11px] font-medium tracking-[0.18em] uppercase'
          initial={{ opacity: 0 }}
          animate={tracing ? { opacity: 1 } : undefined}
          transition={{ delay: 0.15, duration: 0.6 }}
        >
          {INTRO.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className='text-ea-lavender'>/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
        <p className='text-ea-muted text-[11px] tracking-[0.14em]'>Click to skip</p>
      </div>

      <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
        <svg viewBox='0 23 1000 414' className='ea-splash-name font-ea-display font-bold'>
          <defs>
            <clipPath id={wipeId}>
              <m.rect
                x={0}
                y={0}
                width={1000}
                height={440}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }}
              />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -260, scale: 1 }}
                animate={
                  tracing ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined
                }
                transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }}
              />
            </clipPath>
          </defs>

          <g clipPath={`url(#${wipeId})`} filter='url(#ea-ink-outline)' textAnchor='middle'>
            <text x={500} y={248} fontSize={232} letterSpacing='0.03em' fill='var(--color-ea-lavender)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={422} fontSize={186} letterSpacing='0.04em' fill='var(--color-ea-ink)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor='middle'>
            <text x={500} y={248} fontSize={232} letterSpacing='0.03em' fill='var(--color-ea-lavender)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={422} fontSize={186} letterSpacing='0.04em' fill='var(--color-ea-ink)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  );
};

/* ------------------------- Navbar ------------------------- */

const NavLink = ({
  label,
  href,
  active = false,
  step,
}: {
  label: string;
  href: string;
  active?: boolean;
  step: number;
}) => {
  const { MOTION } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();

  return (
    <m.li
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.nav + 0.14 + step * 0.07, 0.75)}
    >
      <a
        href={href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium whitespace-nowrap shrink-0',
          active ? 'text-ea-lavender' : 'text-ea-ink'
        )}
      >
        <span className='ea-roll'>
          <span>{label}</span>
          <span aria-hidden className='text-ea-lavender'>
            {label}
          </span>
        </span>
      </a>
    </m.li>
  );
};

const HeroNavbar = () => {
  const { BRAND, MOTION, NAV_CTA, NAV_LINKS, NAV_STATUS } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const { left, right } = NAV_LINKS;

  return (
    <header className='ea-wrap relative z-30'>
      <nav aria-label='Main' className='ea-nav'>
        <a
          href={BRAND.href}
          className='ea-nav-logo font-ea-display text-ea-ink overflow-y-clip leading-none font-semibold tracking-[0.04em] whitespace-nowrap shrink-0'
        >
          <m.span
            className='block'
            initial={{ transform: 'translateY(105%)' }}
            animate={started ? { transform: 'translateY(0%)' } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav, 0.85)}
          >
            {BRAND.name}
          </m.span>
        </a>

        <m.p
          className='ea-nav-status'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.45, 0.7)}
        >
          <span>{NAV_STATUS.label}</span>
          <span aria-hidden className='text-ea-lavender'>
            ·
          </span>
          <span className='text-ea-ink'>{NAV_STATUS.detail}</span>
        </m.p>

        <ul className='ea-nav-left'>
          {left.map((link, index) => (
            <NavLink key={link.label} {...link} step={left.length - 1 - index} />
          ))}
        </ul>

        <ul className='ea-nav-right'>
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} step={index} />
          ))}
        </ul>

        <m.div
          className='ea-nav-cta'
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.14 + right.length * 0.07, 0.75)}
        >
          {NAV_CTA && <InkButton label={NAV_CTA.label} href={NAV_CTA.href} icon='up-right' />}
        </m.div>
      </nav>
    </header>
  );
};

/* ------------------------- Intro Column ------------------------- */

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' },
};

const AuthorIntro = () => {
  const { INTRO, MOTION } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const start = MOTION.delays.intro;

  return (
    <div className='ea-intro'>
      <m.p
        className='ea-intro-roles text-ea-lavender font-medium'
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.85)}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className='text-ea-muted'>
                ·
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className='ea-intro-headline font-ea-display text-ea-ink font-medium'>
        {INTRO.headline.map((line, index) => (
          <m.span
            key={line}
            className='block'
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.08 + index * 0.08, 0.9)}
          >
            {line}
          </m.span>
        ))}
      </p>

      <m.hr
        className='ea-intro-rule bg-ea-accent origin-left border-0'
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.38, 0.8)}
      />

      <m.p
        className='ea-intro-description text-ea-muted font-normal'
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.48, 0.8)}
      >
        {INTRO.description}
      </m.p>
    </div>
  );
};

/* ------------------------- Social Links ------------------------- */

const SocialLinks = () => {
  const { MOTION, SOCIAL_LINKS } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.06, 0.75);

  return (
    <ul aria-label='Social links' className='ea-socials text-ea-ink flex items-center gap-2.5 text-[13px]'>
      {SOCIAL_LINKS.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && (
            <m.li
              aria-hidden
              className='text-ea-lavender'
              initial={{ opacity: 0 }}
              animate={started ? { opacity: 1 } : undefined}
              transition={enter(index * 2 - 1)}
            >
              /
            </m.li>
          )}
          <m.li
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
            transition={enter(index * 2)}
          >
            <a
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className='ea-link inline-flex min-h-10 items-center whitespace-nowrap'
            >
              {link.label}
            </a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  );
};

/* ------------------------- Self-Writing Note & Envelope ------------------------- */

type Stage = 'typing' | 'pressing' | 'sealing';

const tomorrowLabel = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const pad = (value: number) => String(value).padStart(2, '0');

const Envelope = ({ date }: { date: string }) => {
  const { LETTER } = useElias();
  const reduceMotion = useReduce();
  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };

  return (
    <span aria-hidden className='ea-envelope'>
      <m.span
        className='ea-envelope-letter'
        initial={{ transform: 'translateY(-78%)' }}
        animate={{ transform: 'translateY(6%)' }}
        transition={timing(0.18, 0.95)}
      />
      <span className='ea-envelope-side ea-envelope-left' />
      <span className='ea-envelope-side ea-envelope-right' />
      <span className='ea-envelope-bottom' />
      <m.span
        className='ea-envelope-flap'
        initial={{ transform: 'rotateX(180deg)', opacity: 0 }}
        animate={{ transform: 'rotateX(0deg)', opacity: 1 }}
        transition={timing(1.1, 0.9)}
      >
        <span className='ea-envelope-flap-shape' />
      </m.span>
      <m.span
        className='ea-wax-seal font-ea-display'
        initial={{ transform: 'scale(2.1)', opacity: 0 }}
        animate={{ transform: 'scale(1)', opacity: 1 }}
        transition={timing(2.0, 0.5)}
      >
        {LETTER.seal}
      </m.span>
      <m.span
        className='ea-postmark'
        initial={{ transform: 'scale(1.6) rotate(-32deg)', opacity: 0 }}
        animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }}
        transition={timing(2.45, 0.5)}
      >
        <span>{LETTER.postmark}</span>
        <span className='ea-postmark-date'>{date}</span>
      </m.span>
    </span>
  );
};

const TomorrowLetter = () => {
  const { LETTER, MOTION } = useElias();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<Stage>('typing');
  const waitedRef = useRef({ step: '', ms: 0 });

  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const onScreen = useHeroOnScreen();

  const timing = MOTION.letter;
  const message = LETTER.messages[index];
  const shown = reduceMotion ? message : message.slice(0, typed);
  const finished = shown.length === message.length;
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.7, ease: EASE };

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return;

    let delay: number;
    let step: () => void;

    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? '';
      delay = timing.perCharacter + (/[,.—]/.test(previous) ? timing.pauseAfterPunctuation : 0);
      step = () => setTyped((count) => count + 1);
    } else if (stage === 'typing') {
      delay = timing.beforeSeal;
      step = () => setStage('pressing');
    } else if (stage === 'pressing') {
      delay = timing.press;
      step = () => setStage('sealing');
    } else {
      delay = timing.sealHold;
      step = () => {
        setIndex((current) => (current + 1) % LETTER.messages.length);
        setTyped(0);
        setStage('typing');
      };
    }

    const key = `${index}:${stage}:${typed}`;
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0;
    const begun = performance.now() - waited;
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited));

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing, LETTER.messages.length]);

  return (
    <m.section
      aria-label={LETTER.eyebrow}
      className='ea-pad'
      initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
      animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.1)}
    >
      <p className='sr-only'>{`${LETTER.greeting} ${LETTER.messages[0]}`}</p>

      <div aria-hidden className='ea-pad-inner'>
        <AnimatePresence mode='wait' initial={false}>
          {stage !== 'sealing' ? (
            <m.div
              key={`sheet-${index}`}
              className='ea-letter-sheet'
              initial={{ opacity: 0, transform: 'translateY(24px) rotate(-1.2deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.2deg)' }}
              exit={{ opacity: 0, transform: 'translateY(34px) scale(0.95) rotate(-1.2deg)' }}
              transition={swap}
            >
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span
                className={cn(
                  'ea-letter-stamp',
                  finished && 'is-ready',
                  stage === 'pressing' && 'is-pressed'
                )}
              >
                {LETTER.stamp}
              </span>
              <p className='ea-letter-greeting'>{LETTER.greeting}</p>
              <p className='ea-letter-field ea-letter-read'>
                {shown}
                {stage === 'typing' && !reduceMotion && <span className='ea-letter-caret' />}
              </p>
              <p className='ea-letter-meta'>
                {LETTER.counter} {pad(index + 1)} / {pad(LETTER.messages.length)}
              </p>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${index}`}
              className='ea-letter-envelope-view'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: '65%', rotate: 7 }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.85, ease: [0.6, 0, 0.35, 1] }
              }
            >
              <p className='ea-letter-eyebrow'>
                {LETTER.sealing} · {tomorrowLabel()}
              </p>
              <Envelope date={tomorrowLabel()} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  );
};

/* ------------------------- Interactive 3D Credential Dossier ------------------------- */

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 };
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 };
const REST = { rotateY: -24, rotateX: 6 };

const FeaturedBook = () => {
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useElias();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [cycled, setCycled] = useState(false);
  const [hovered, setHovered] = useState(false);

  const swapRef = useRef<number | null>(null);
  const shownRef = useRef<{ index: number; ms: number } | null>(null);

  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const onScreen = useHeroOnScreen();
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const peek = useMotionValue(0);
  const openness = useMotionValue(0);
  const springX = useSpring(pointerX, TURN_SPRING);
  const springY = useSpring(pointerY, TURN_SPRING);
  const springPeek = useSpring(peek, TURN_SPRING);
  const springOpen = useSpring(openness, OPEN_SPRING);

  const rotateY = useTransform(
    [springX, springOpen],
    ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o
  );
  const rotateX = useTransform(
    [springY, springOpen],
    ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o
  );
  const shiftX = useTransform(springOpen, (value) => `${value * 50}%`);
  const scale = useTransform(springOpen, (value) => 1 + value * 0.2);
  const shadowScale = useTransform(springOpen, (value) => 1 + value * 1.1);
  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178)
  );

  const turnActive = finePointer && !reduceMotion;
  const { delays } = MOTION;
  const book = BOOKS[index];
  const CoverArt = COVER_ART[book.art];

  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    '--ea-cover': book.colors.cover,
    '--ea-cover-type': book.colors.type,
    '--ea-spine': book.colors.spine,
  } as MotionStyle;

  const closeBook = () => {
    setOpen(false);
    openness.set(0);
  };

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBook();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  useEffect(() => {
    return () => {
      if (swapRef.current) window.clearTimeout(swapRef.current);
    };
  }, []);

  const handleClick = () => {
    peek.set(0);
    if (!open) {
      setOpen(true);
      if (reduceMotion) springOpen.jump(1);
      openness.set(1);
      return;
    }

    closeBook();
    if (reduceMotion) springOpen.jump(0);

    swapRef.current = window.setTimeout(
      () => {
        setCycled(true);
        setIndex((current) => (current + 1) % BOOKS.length);
      },
      reduceMotion ? 0 : 620
    );
  };

  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return;
    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0;
    const begun = performance.now() - shown;

    const timer = window.setTimeout(
      () => {
        setCycled(true);
        setIndex((current) => (current + 1) % BOOKS.length);
      },
      Math.max(0, MOTION.bookCycle * 1000 - shown)
    );

    return () => {
      shownRef.current = { index, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [started, hovered, open, reduceMotion, onScreen, index, MOTION.bookCycle, BOOKS.length]);

  useEffect(() => {
    shownRef.current = null;
  }, [hovered, open]);

  const handlePointerEnter = () => {
    setHovered(true);
    if (turnActive && !open) peek.set(1);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    pointerX.set(0);
    pointerY.set(0);
    peek.set(0);
  };

  return (
    <figure className='ea-book'>
      <m.button
        type='button'
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        className='ea-book-frame block w-full overflow-hidden'
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.0)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className='ea-book-stage'>
          <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} />

          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className='ea-book-slot'
              initial={{ transform: 'translateX(100%)' }}
              animate={{ transform: 'translateX(0%)' }}
              exit={{ transform: 'translateX(-100%)' }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.85, ease: [0.65, 0, 0.35, 1] }
              }
            >
              <m.span
                className='ea-book-3d'
                style={coverStyle}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={started ? { y: '0%', opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.3, 1.05)}
              >
                <span className='ea-book-back' />
                <span className='ea-book-edge' />
                <span className='ea-book-spine'>
                  <span>{book.title}</span>
                </span>
                <span className='ea-book-page'>
                  <span className='ea-book-page-text'>{book.text}</span>
                  <span className='ea-book-folio'>{pad(index + 1)}</span>
                </span>
                <span className='ea-book-hinge'>
                  <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                    <span className='ea-book-cover-front'>
                      <CoverArt className='ea-book-art' />
                      <span className='ea-book-title font-ea-display'>
                        {book.coverLines.map((line) => (
                          <span key={line} className='block'>
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className='ea-book-byline'>
                        <span>{`${NAME.first} ${NAME.last}`.trim()}</span>
                      </span>
                    </span>
                    <span className='ea-book-cover-inside'>
                      <span className='ea-book-page-chapter'>{book.chapter}</span>
                      <span className='ea-book-inside-title font-ea-display'>
                        {book.chapterTitle}
                      </span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className='sr-only' aria-live='polite'>
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ''}
      </p>

      <figcaption className='ea-book-caption flex items-center gap-3'>
        <m.span
          className='ea-book-label text-ea-ink mr-auto text-[14px] font-medium whitespace-nowrap'
          initial={{ opacity: 0, transform: 'translateX(-12px)' }}
          animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.4, 0.75)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.label}
          </m.span>
        </m.span>
        <m.span
          className='ea-book-topics text-ea-muted text-[12px] whitespace-nowrap'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.55, 0.75)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && (
                  <span aria-hidden className='text-ea-lavender'>
                    {' · '}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a
          href={BOOK_CARD.href}
          aria-label={`View credential ${book.title}`}
          className='ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2'
          initial={{ transform: 'scale(0) rotate(-90deg)' }}
          animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.65, 0.65)}
        >
          <span className='ea-cta-mark ea-cta-diagonal'>
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
          </span>
        </m.a>
      </figcaption>
    </figure>
  );
};

/* ------------------------- Hero Stage ------------------------- */

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 };
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 };

const HeroSection = () => {
  const { BACKDROP, BOOKS, IMAGES, LETTER: letter, MOTION, NAME, REDUCED } = useElias();
  const [opened, setOpened] = useState(false);
  const [spotReady, setSpotReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [duotoneTapped, setDuotoneTapped] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const spotOpenRef = useRef(false);

  const reduceMotion = useReduce();
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const composition = useMediaQuery(MEDIA.composition);
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion);
  const prefersReduced = REDUCED ?? mediaReduced;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const depthX = useSpring(pointerX, DEPTH_SPRING);
  const depthY = useSpring(pointerY, DEPTH_SPRING);
  const firstX = useTransform(depthX, (value) => value * -MOTION.depth.first);
  const firstY = useTransform(depthY, (value) => value * -MOTION.depth.first * 0.4);
  const lastX = useTransform(depthX, (value) => value * -MOTION.depth.last);
  const lastY = useTransform(depthY, (value) => value * -MOTION.depth.last * 0.3);

  const portraitX = useTransform(depthX, (value) => value * MOTION.depth.portrait);
  const portraitTiltY = useTransform(depthX, (value) => value * 7);
  const portraitTiltX = useTransform(depthY, (value) => value * -5);

  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const spotRadius = useMotionValue(0);
  const spotCentreX = useSpring(spotX, SPOT_SPRING);
  const spotCentreY = useSpring(spotY, SPOT_SPRING);
  const spotXVar = useMotionTemplate`${spotCentreX}px`;
  const spotYVar = useMotionTemplate`${spotCentreY}px`;
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`;

  const { delays, spotlight } = MOTION;
  const depthActive = finePointer && !reduceMotion;
  const spotActive = depthActive && composition && spotReady;
  const started = opened || prefersReduced;
  const cursorActive = finePointer && !prefersReduced;

  const spotStyle = {
    '--ea-spot-x': spotXVar,
    '--ea-spot-y': spotYVar,
    '--ea-spot-r': spotRadiusVar,
  } as MotionStyle;

  useEffect(() => {
    if (!started) return;
    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000);
    return () => window.clearTimeout(timer);
  }, [started, spotlight.readyAfter]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let visible = true;
    const update = () => setOnScreen(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(section);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const handleSplashOpen = useCallback(() => setOpened(true), []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return;
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1);

    if (!spotActive || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (!spotOpenRef.current) {
      spotOpenRef.current = true;
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x);
        spotCentreY.jump(y);
      }
      animate(spotRadius, spotlight.radius, { duration: 0.55, ease: EASE });
    }

    spotX.set(x);
    spotY.set(y);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    spotOpenRef.current = false;
    animate(spotRadius, 0, { duration: 0.42, ease: EASE });
  };

  return (
    <section
      ref={sectionRef}
      id='top'
      aria-label={`${NAME.first} ${NAME.last}`}
      className={cn(
        'ea-hero bg-ea-page text-ea-ink font-ea-sans relative border-b border-[#CCCCCC]/12',
        cursorActive && 'ea-has-cursor'
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />

      {/* Subtle ambient electric violet glow & optional neural particle orb canvas */}
      <div aria-hidden className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute inset-0 top-radial-aura opacity-90' />
        {BACKDROP && (
          <div className='absolute top-1/2 left-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 opacity-35'>
            {BACKDROP}
          </div>
        )}
      </div>

      {cursorActive && <InkCursor />}
      {!prefersReduced && <InkSplash onOpen={handleSplashOpen} />}

      <IntroContext.Provider value={started}>
        <HeroNavbar />

        <div className='ea-wrap ea-stage relative z-10'>
          <m.div ref={canvasRef} className='ea-canvas' style={spotStyle}>
            <div className='ea-figure'>
              {/* Base solid display name */}
              <div className='ea-layer ea-layer-name ea-layer-base'>
                <h1 className='ea-name font-ea-display font-bold uppercase'>
                  <span className='sr-only'>{`${NAME.first} ${NAME.last}`}</span>
                  <m.span className='ea-name-first text-ea-lavender' style={{ x: firstX, y: firstY }}>
                    <MaskedWord text={NAME.first} delay={delays.first} from='below' />
                  </m.span>
                  <m.span className='ea-name-last text-ea-ink' style={{ x: lastX, y: lastY }}>
                    <MaskedWord text={NAME.last} delay={delays.last} from='above' reverse />
                  </m.span>
                </h1>
              </div>

              {/* Spotlight outlined vector twin */}
              {spotActive && (
                <div aria-hidden className='ea-layer ea-layer-name ea-layer-ink'>
                  <div className='ea-name font-ea-display font-bold uppercase'>
                    <m.span className='ea-name-first ea-ink-first' style={{ x: firstX, y: firstY }}>
                      {NAME.first}
                    </m.span>
                    <m.span className='ea-name-last ea-ink-last' style={{ x: lastX, y: lastY }}>
                      {NAME.last}
                    </m.span>
                  </div>
                </div>
              )}

              {/* Base framed interactive portrait */}
              <div className='ea-layer ea-layer-portrait ea-layer-base'>
                {IMAGES.portrait && (
                  <m.button
                    type='button'
                    onClick={() => setDuotoneTapped((prev) => !prev)}
                    aria-label={
                      duotoneTapped
                        ? 'Show original portrait colors'
                        : 'Toggle violet duotone portrait effect'
                    }
                    className='ea-portrait-card ea-portrait origin-bottom'
                    style={{
                      x: portraitX,
                      rotateY: depthActive ? portraitTiltY : 0,
                      rotateX: depthActive ? portraitTiltX : 0,
                      transformPerspective: 900,
                    }}
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.05 }}
                    animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                    transition={reveal(reduceMotion, delays.portrait, 1.2)}
                  >
                    <img
                      src={IMAGES.portrait.src}
                      alt={IMAGES.portrait.alt}
                      width={IMAGES.portrait.width}
                      height={IMAGES.portrait.height}
                      fetchPriority='high'
                      decoding='async'
                      className={cn(
                        'ea-portrait-img',
                        duotoneTapped && 'ea-ink-portrait'
                      )}
                    />
                    <span aria-hidden className='ea-portrait-vignette' />
                  </m.button>
                )}
              </div>

              {/* Spotlight violet duotone portrait twin */}
              {spotActive && IMAGES.portrait && (
                <div aria-hidden className='ea-layer ea-layer-portrait ea-layer-ink'>
                  <m.div
                    className='ea-portrait-card ea-portrait ea-portrait-duotone-shell'
                    style={{
                      x: portraitX,
                      rotateY: depthActive ? portraitTiltY : 0,
                      rotateX: depthActive ? portraitTiltX : 0,
                      transformPerspective: 900,
                    }}
                  >
                    <img
                      src={IMAGES.portrait.src}
                      alt=''
                      width={IMAGES.portrait.width}
                      height={IMAGES.portrait.height}
                      decoding='async'
                      className='ea-portrait-img ea-ink-portrait'
                    />
                    <span aria-hidden className='ea-portrait-vignette-violet' />
                  </m.div>
                </div>
              )}
            </div>

            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              {letter.messages.length > 0 && <TomorrowLetter />}
              {BOOKS.length > 0 && <FeaturedBook />}
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
  );
};

/* ----------------------------- Root ----------------------------- */

const FILL = { width: '100%' } as const;

const BLOCK_CSS = `
[data-slot='elias'],
.ea-hero {
  --color-ea-page: #050405;
  --color-ea-paper: #0D0B10;
  --color-ea-sheet: #120F19;
  --color-ea-accent: #7F40FF;
  --color-ea-lavender: #C2A4FF;
  --color-ea-ink: #EAE5EC;
  --color-ea-muted: #ADACAC;
  --color-ea-hairline: rgba(204, 204, 204, 0.16);

  --font-ea-display: 'Clash Display', 'Outfit', ui-sans-serif, system-ui, sans-serif;
  --font-ea-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;
  --font-ea-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

@layer utilities {
  .bg-ea-page { background-color: var(--color-ea-page); }
  .bg-ea-ink { background-color: var(--color-ea-ink); }
  .bg-ea-accent { background-color: var(--color-ea-accent); }
  .text-ea-page { color: var(--color-ea-page); }
  .text-ea-ink { color: var(--color-ea-ink); }
  .text-ea-accent { color: var(--color-ea-accent); }
  .text-ea-lavender { color: var(--color-ea-lavender); }
  .text-ea-muted { color: var(--color-ea-muted); }
  .border-ea-lavender { border-color: var(--color-ea-lavender); }
  .ring-ea-page { --tw-ring-color: var(--color-ea-page); }
  .font-ea-display { font-family: var(--font-ea-display); }
  .font-ea-sans { font-family: var(--font-ea-sans); }
  .font-ea-mono { font-family: var(--font-ea-mono); }
}

.ea-hero {
  --ea-gutter: 20px;
  --ea-nav-h: 78px;
  --ea-w: min(100cqw - 2 * var(--ea-gutter), 1400px);
  container-type: inline-size;
  min-height: 100svh;
  overflow: clip;
}

@media (min-width: 640px) {
  .ea-hero { --ea-gutter: 28px; }
}

@media (min-width: 1024px) {
  .ea-hero { --ea-gutter: 40px; }
}

.ea-wrap {
  width: var(--ea-w);
  margin-inline: auto;
}

/* Navbar */
.ea-nav {
  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: space-between;
  align-items: center;
  row-gap: 6px;
  padding-block: 14px 8px;
}

.ea-nav-logo {
  grid-row: 1;
  grid-column: 1 / -1;
  justify-self: center;
  font-size: 22px;
}

.ea-nav-cta {
  grid-row: 1;
  grid-column: 1 / -1;
  justify-self: end;
}

.ea-nav-left,
.ea-nav-right {
  display: contents;
  white-space: nowrap;
}

.ea-nav-left > li,
.ea-nav-right > li {
  grid-row: 2;
}

@media (max-width: 1023px) {
  .ea-nav-cta .ea-cta {
    gap: 0;
    padding: 4px;
    height: 40px;
  }
  .ea-nav-cta .ea-cta-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.ea-nav-status { display: none; }

.ea-roll {
  position: relative;
  display: inline-block;
  overflow: hidden;
  line-height: 1.3;
}

.ea-roll > span {
  display: block;
  transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-roll > span + span {
  position: absolute;
  inset: 0;
  transform: translateY(100%);
}

@media (hover: hover) {
  .ea-nav-link:hover .ea-roll > span:first-child { transform: translateY(-100%); }
  .ea-nav-link:hover .ea-roll > span + span { transform: translateY(0); }
}

.ea-nav-link {
  font-size: 13px;
  letter-spacing: 0.02em;
}

@media (min-width: 640px) {
  .ea-nav {
    --ea-nav-u: calc(100cqw / 1280);
    --ea-nav-gap: clamp(18px, 2.8vw, 32px);
    grid-template-columns: 1fr auto 1fr;
    grid-template-areas: 'left logo right';
    justify-content: normal;
    height: var(--ea-nav-h);
    padding-block: 0;
  }

  .ea-nav-logo { grid-area: logo; font-size: clamp(21px, 24 * var(--ea-nav-u), 26px); }
  .ea-nav-left, .ea-nav-right { display: flex; }
  .ea-nav-left {
    grid-area: left;
    justify-self: end;
    gap: var(--ea-nav-gap);
    margin-right: var(--ea-nav-gap);
  }
  .ea-nav-right {
    grid-area: right;
    justify-self: start;
    gap: var(--ea-nav-gap);
    margin-left: var(--ea-nav-gap);
  }
  .ea-nav-cta { grid-area: right; }
  .ea-nav-link { font-size: 13.5px; }
}

@media (min-width: 1024px) {
  .ea-nav { --ea-nav-gap: clamp(32px, 54 * var(--ea-nav-u), 68px); }
}

@media (min-width: 1280px) {
  .ea-nav-status {
    grid-area: left;
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--color-ea-muted);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
}

/* Ink flooding CTA pill */
.ea-cta {
  --ea-cta-mark: 32px;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 40px;
  padding-inline: 18px 4px;
  overflow: hidden;
  border: 1px solid rgba(194, 164, 255, 0.42);
  border-radius: 999px;
  color: var(--color-ea-ink);
  background: rgba(127, 64, 255, 0.12);
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.03em;
  white-space: nowrap;
  transition:
    color 0.36s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.36s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: 50%;
  right: calc(4px + var(--ea-cta-mark) / 2);
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  margin: calc(var(--ea-cta-mark) / -2) calc(var(--ea-cta-mark) / -2) 0 0;
  border-radius: 50%;
  background: var(--color-ea-accent);
  transform: scale(0);
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-ea-accent);
  color: var(--color-ea-ink);
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.35s;
}

.ea-cta-arrow {
  position: absolute;
  width: 44%;
  height: 44%;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-arrow-in { transform: translateX(-160%); }
.ea-cta-diagonal .ea-cta-arrow-in { transform: translate(-160%, 160%); }

@media (hover: hover) {
  .ea-cta:hover {
    border-color: var(--color-ea-lavender);
    color: var(--color-ea-ink);
  }
  .ea-cta:hover::before { transform: scale(14); }
  .ea-cta:hover .ea-cta-mark {
    background: var(--color-ea-ink);
    color: var(--color-ea-page);
    transform: scale(1.06);
  }
  .ea-cta:hover .ea-cta-arrow-out { transform: translateX(160%); }
  .ea-cta-diagonal:hover .ea-cta-arrow-out { transform: translate(160%, -160%); }
  .ea-cta:hover .ea-cta-arrow-in { transform: translate(0, 0); }
}

/* Mobile & Tablet flow */
.ea-stage { padding-block: 16px 48px; }

.ea-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'figure'
    'intro'
    'book'
    'pad'
    'socials';
  row-gap: 36px;
}

.ea-figure {
  grid-area: figure;
  position: relative;
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ea-layer { display: contents; }

.ea-ink-first {
  color: var(--color-ea-lavender);
  filter: url(#ea-ink-outline);
}

.ea-ink-last {
  color: var(--color-ea-ink);
  filter: url(#ea-ink-outline);
}

.ea-ink-portrait {
  filter: url(#ea-ink-duotone) contrast(1.08);
}

.ea-name {
  position: relative;
  display: flex;
  flex-direction: column;
  line-height: 0.86;
}

.ea-name-first,
.ea-name-last {
  letter-spacing: 0.02em;
}

.ea-letter-mask {
  clip-path: inset(0.01em -0.22em 0.01em -0.22em);
}

.ea-name-first { font-size: 21.5cqw; }
.ea-name-last { align-self: flex-end; font-size: 19cqw; }

/* Sculptural framed portrait card matching the square photo seamlessly on obsidian */
.ea-portrait-card {
  display: block;
  position: relative;
  width: min(82cqw, 360px);
  aspect-ratio: 1 / 1.04;
  margin-inline: auto;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid rgba(194, 164, 255, 0.28);
  background: var(--color-ea-paper);
  box-shadow:
    0 28px 64px -22px rgba(127, 64, 255, 0.42),
    0 18px 40px -16px rgba(0, 0, 0, 0.9);
  padding: 0;
  pointer-events: auto;
  transition: border-color 0.28s ease-out;
}

.ea-portrait-card:hover {
  border-color: rgba(194, 164, 255, 0.65);
}

.ea-portrait-duotone-shell {
  border-color: rgba(194, 164, 255, 0.72);
  pointer-events: none;
}

.ea-portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 18%;
  display: block;
  transition: filter 0.35s ease-out;
}

.ea-portrait-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(5, 4, 5, 0.72) 0%,
    rgba(5, 4, 5, 0.16) 28%,
    rgba(5, 4, 5, 0) 58%
  );
}

.ea-portrait-vignette-violet {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(127, 64, 255, 0.35) 0%,
    rgba(5, 4, 5, 0) 52%
  );
}

.ea-intro { grid-area: intro; }

.ea-intro-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55em;
  font-size: 12px;
  letter-spacing: 0.04em;
  margin-bottom: 12px;
}

.ea-intro-headline {
  font-size: 24px;
  line-height: 1.15;
  letter-spacing: 0.01em;
  margin-bottom: 20px;
}

.ea-intro-rule {
  width: 52px;
  height: 2px;
  margin-bottom: 20px;
}

.ea-intro-description {
  max-width: 300px;
  font-size: 14.5px;
  line-height: 1.6;
}

.ea-book { grid-area: book; }

.ea-book-frame {
  position: relative;
  aspect-ratio: 324 / 207;
  border-radius: 10px;
  border: 1px solid var(--color-ea-hairline);
  background:
    radial-gradient(circle at 50% 62%, rgba(127, 64, 255, 0.2), rgba(13, 11, 16, 0) 68%),
    var(--color-ea-paper);
  container-type: size;
  transition: border-color 0.25s ease-out;
}

.ea-book-frame:hover {
  border-color: rgba(194, 164, 255, 0.5);
}

.ea-book-caption { margin-top: 12px; }
.ea-socials { grid-area: socials; }

@media (min-width: 640px) {
  .ea-canvas {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      'figure figure'
      'intro book'
      'pad pad'
      'socials socials';
    column-gap: 32px;
  }
}

/* Dark Obsidian Stationery Note Sheet */
.ea-pad { grid-area: pad; position: relative; }

.ea-pad-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 310px;
}

.ea-letter-sheet,
.ea-letter-envelope-view {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
}

.ea-letter-sheet {
  padding: 24px 22px 20px;
  border-radius: 6px;
  border: 1px solid rgba(194, 164, 255, 0.2);
  background: linear-gradient(180deg, rgba(20, 16, 28, 0.96) 0%, rgba(13, 11, 16, 0.98) 100%);
  box-shadow: 0 22px 50px -22px rgba(0, 0, 0, 0.85);
}

.ea-letter-eyebrow {
  padding-right: 76px;
  color: var(--color-ea-muted);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.ea-letter-stamp {
  position: absolute;
  top: 14px;
  right: 16px;
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border: 1.5px solid var(--color-ea-lavender);
  border-radius: 50%;
  color: var(--color-ea-lavender);
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transform: rotate(12deg);
  opacity: 0.35;
  transition:
    transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.28s,
    color 0.28s,
    opacity 0.35s;
}

.ea-letter-stamp.is-ready { opacity: 1; }
.ea-letter-stamp.is-pressed {
  background: var(--color-ea-accent);
  border-color: var(--color-ea-accent);
  color: var(--color-ea-ink);
  transform: rotate(0deg) scale(0.86);
}

.ea-letter-greeting {
  display: block;
  margin-top: 18px;
  color: var(--color-ea-lavender);
  font-family: var(--font-ea-mono);
  font-size: 14px;
}

.ea-letter-field {
  flex: 1;
  width: 100%;
  min-height: 82px;
  margin-top: 8px;
  color: var(--color-ea-ink);
  font-family: var(--font-ea-mono);
  font-size: 13.5px;
  line-height: 1.65;
  white-space: pre-wrap;
}

.ea-letter-caret {
  display: inline-block;
  width: 0.52em;
  height: 1.08em;
  margin-left: 2px;
  background: var(--color-ea-lavender);
  vertical-align: -0.18em;
  animation: ea-caret 1s steps(2, jump-none) infinite;
}

@keyframes ea-caret {
  50% { opacity: 0; }
}

.ea-letter-meta {
  margin-top: auto;
  color: var(--color-ea-muted);
  font-family: var(--font-ea-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
}

.ea-letter-envelope-view {
  align-items: center;
  justify-content: center;
  gap: 18px;
  text-align: center;
}
.ea-letter-envelope-view .ea-letter-eyebrow { padding-right: 0; }

/* Dark Violet Editorial Envelope */
.ea-envelope {
  position: relative;
  display: block;
  width: min(100%, 300px);
  aspect-ratio: 1.62;
  border-radius: 6px;
  border: 1px solid rgba(194, 164, 255, 0.24);
  background: #14101D;
  box-shadow: 0 24px 48px -22px rgba(0, 0, 0, 0.85);
  container-type: inline-size;
  perspective: 900px;
}

.ea-envelope > span { position: absolute; }

.ea-envelope-letter {
  inset: 6% 7% auto;
  height: 86%;
  border-radius: 3px;
  background:
    repeating-linear-gradient(
      to bottom,
      transparent 0 9cqw,
      rgba(194, 164, 255, 0.28) 9cqw 9.6cqw
    ) 12% 24% / 64% 40% no-repeat,
    #1D1829;
  border: 1px solid rgba(194, 164, 255, 0.2);
}

.ea-envelope-side { inset: 0; border-radius: 6px; background: #191425; }
.ea-envelope-left { clip-path: polygon(0 0, 52% 56%, 0 100%); }
.ea-envelope-right { clip-path: polygon(100% 0, 48% 56%, 100% 100%); }

.ea-envelope-bottom {
  inset: 0;
  border-radius: 6px;
  background: #201A30;
  clip-path: polygon(0 100%, 50% 47%, 100% 100%);
}

.ea-envelope-flap {
  inset: 0 0 auto;
  height: 60%;
  filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.45));
  transform-origin: top center;
}

.ea-envelope-flap-shape {
  position: absolute;
  inset: 0;
  border-radius: 6px 6px 0 0;
  background: linear-gradient(to bottom, #2A213F, #1E182D);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.ea-wax-seal {
  top: 60%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 17cqw;
  aspect-ratio: 1;
  margin: -8.5cqw 0 0 -8.5cqw;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #A97BFF, #7F40FF 55%, #4A1EAB);
  box-shadow:
    0 4px 14px rgba(127, 64, 255, 0.55),
    inset 0 0 0 0.9cqw rgba(255, 255, 255, 0.22);
  color: #EAE5EC;
  font-size: 7.5cqw;
  font-weight: 700;
  line-height: 1;
}

.ea-postmark {
  right: 7%;
  bottom: 9%;
  display: grid;
  place-items: center;
  align-content: center;
  width: 23cqw;
  aspect-ratio: 1;
  border: 0.45cqw solid var(--color-ea-lavender);
  border-radius: 50%;
  color: var(--color-ea-lavender);
  font-size: 2.5cqw;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.9;
}

.ea-postmark::before {
  content: '';
  position: absolute;
  inset: 7%;
  border: 0.25cqw solid currentColor;
  border-radius: 50%;
}

.ea-postmark-date {
  font-family: var(--font-ea-mono);
  font-weight: 400;
  letter-spacing: 0.04em;
}

/* Desktop wide editorial composition */
@media (min-width: 1024px) and (min-aspect-ratio: 5/4) {
  .ea-hero {
    display: grid;
    grid-template-rows: auto 1fr;
  }

  .ea-stage {
    position: relative;
    min-height: calc(var(--ea-w) * 620 / 1500 + 48px);
    padding: 0;
  }

  .ea-canvas {
    --ea-u: max(min(100cqw / 1280, (100cqh - 36px) / 620), 100cqw / 1560);
    --ea-slack: max(0px, 100cqh - 660 * var(--ea-u));
    --ea-top: calc(14 * var(--ea-u) + var(--ea-slack) * 0.16);
    --ea-last-top: calc(var(--ea-top) + 216 * var(--ea-u));
    --ea-last-base: calc(var(--ea-top) + 372 * var(--ea-u));
    --ea-portrait-h: min(calc(470 * var(--ea-u) + var(--ea-slack) * 0.35), calc(100cqh - var(--ea-top) - 56 * var(--ea-u)));
    --ea-portrait-w: calc(var(--ea-portrait-h) * 0.86);
    --ea-portrait-left: max(calc(340 * var(--ea-u)), calc(50cqw - var(--ea-portrait-w) * 0.62));

    position: absolute;
    inset: 0;
    display: block;
    container-type: size;
  }

  .ea-figure { display: contents; }

  .ea-layer {
    position: absolute;
    inset: 0;
    display: block;
    pointer-events: none;
  }

  .ea-layer-name { z-index: 0; }
  .ea-layer-portrait { z-index: 2; }

  .ea-layer-base {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      transparent calc(var(--ea-spot-r, 0px) - 1px),
      #000 calc(var(--ea-spot-r, 0px) + 1px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-layer-ink {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      #000 calc(var(--ea-spot-r, 0px) + 1px),
      transparent calc(var(--ea-spot-r, 0px) + 2px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-name {
    --ea-mask-top: 0.08em;
    --ea-mask-bottom: 0.08em;
    position: static;
    display: block;
    line-height: 1;
  }

  .ea-name-first,
  .ea-name-last {
    position: absolute;
    white-space: nowrap;
  }

  .ea-name-first {
    top: calc(var(--ea-top) - 0.1em);
    left: -0.02em;
    margin: 0;
    font-size: calc(214 * var(--ea-u));
    letter-spacing: 0.025em;
  }

  .ea-name-last {
    top: calc(var(--ea-last-top) - 0.08em);
    right: -0.02em;
    margin: 0;
    font-size: calc(188 * var(--ea-u));
    letter-spacing: 0.03em;
  }

  .ea-portrait-card {
    position: absolute;
    margin: 0;
    bottom: 0;
    left: var(--ea-portrait-left);
    width: var(--ea-portrait-w);
    height: var(--ea-portrait-h);
    aspect-ratio: auto;
    border-radius: 18px 18px 0 0;
    border-bottom: 0;
  }

  .ea-intro {
    position: absolute;
    z-index: 3;
    top: calc(var(--ea-last-top) + 36 * var(--ea-u));
    left: 0;
    width: calc(265 * var(--ea-u));
  }

  .ea-intro-roles {
    font-size: max(11px, 11.5 * var(--ea-u));
    margin-bottom: calc(16 * var(--ea-u));
  }

  .ea-intro-headline {
    font-size: max(20px, 26 * var(--ea-u));
    line-height: 1.12;
    margin-bottom: calc(22 * var(--ea-u));
  }

  .ea-intro-rule {
    width: calc(52 * var(--ea-u));
    margin-bottom: calc(22 * var(--ea-u));
  }

  .ea-intro-description {
    max-width: calc(255 * var(--ea-u));
    font-size: max(13.5px, 14.5 * var(--ea-u));
  }

  .ea-book {
    position: absolute;
    z-index: 1;
    top: var(--ea-top);
    right: 0;
    width: calc(340 * var(--ea-u));
  }

  .ea-book-frame {
    height: calc(194 * var(--ea-u));
    aspect-ratio: auto;
    border-radius: calc(10 * var(--ea-u));
  }

  .ea-book-caption {
    gap: calc(10 * var(--ea-u));
    margin-top: calc(9 * var(--ea-u));
  }

  .ea-pad {
    position: absolute;
    z-index: 3;
    top: calc(var(--ea-last-base) + 20 * var(--ea-u));
    right: 0;
    width: max(calc(340 * var(--ea-u)), calc(100cqw - (var(--ea-portrait-left) + var(--ea-portrait-w) + 28 * var(--ea-u))));
    height: calc(100% - var(--ea-last-base) - 20 * var(--ea-u));
  }

  .ea-pad-inner {
    min-height: 0;
    height: 100%;
    padding-top: calc(10 * var(--ea-u));
  }

  .ea-letter-sheet {
    border-radius: 6px 6px 0 0;
    border-bottom: 0;
    padding: calc(22 * var(--ea-u)) calc(24 * var(--ea-u)) calc(18 * var(--ea-u));
  }

  .ea-letter-stamp {
    top: calc(14 * var(--ea-u));
    right: calc(16 * var(--ea-u));
    width: max(62px, 74 * var(--ea-u));
    height: max(62px, 74 * var(--ea-u));
    font-size: max(8.5px, 9.5 * var(--ea-u));
  }

  .ea-letter-greeting {
    margin-top: calc(18 * var(--ea-u));
    font-size: max(12.5px, 14 * var(--ea-u));
  }

  .ea-letter-field {
    min-height: 0;
    font-size: max(12.5px, 14 * var(--ea-u));
    line-height: 1.62;
  }

  .ea-envelope {
    width: min(100%, 300 * var(--ea-u));
  }

  .ea-socials {
    position: absolute;
    z-index: 3;
    bottom: calc(28 * var(--ea-u));
    left: 0;
    font-size: 13px;
  }
}

/* Link hover underline */
.ea-link { position: relative; }

.ea-book-arrow .ea-cta-mark {
  --ea-cta-mark: clamp(24px, 28 * var(--ea-u, 1px), 28px);
}

@media (hover: hover) {
  .ea-link::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: calc(50% - 0.9em);
    height: 1px;
    background: var(--color-ea-lavender);
    transform: scaleX(0);
    transform-origin: right;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .ea-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-out {
    transform: translate(160%, -160%);
  }
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-in {
    transform: translate(0, 0);
  }
}

.ea-splash-name {
  width: min(88vw, 128svh);
  max-height: 70%;
  height: auto;
  overflow: visible;
}

@media (prefers-reduced-motion: reduce) {
  .ea-splash { display: none; }
}

.ea-has-cursor,
.ea-has-cursor * {
  cursor: none;
}

/* 3D Hardcover Dossier Book */
.ea-book-slot {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transform-style: preserve-3d;
}

.ea-book-stage {
  position: absolute;
  inset: 0;
  text-align: left;
  display: grid;
  place-items: center;
  perspective: 900px;
}

.ea-book-shadow {
  position: absolute;
  bottom: 9cqh;
  width: 48cqh;
  height: 7cqh;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(127, 64, 255, 0.45), transparent);
  filter: blur(5px);
}

.ea-book-3d {
  --ea-book-depth: 9cqh;
  position: relative;
  display: block;
  height: 74cqh;
  aspect-ratio: 0.72;
  transform-style: preserve-3d;
}

.ea-book-3d > span { position: absolute; }

.ea-book-back {
  display: block;
  inset: 0;
  border-radius: 2px 5px 5px 2px;
  background: color-mix(in srgb, var(--ea-cover, #0F0C18) 85%, black);
  transform: translateZ(calc(var(--ea-book-depth) / -2));
}

.ea-book-edge {
  display: block;
  top: 2%;
  right: 0;
  width: var(--ea-book-depth);
  height: 96%;
  background: repeating-linear-gradient(to right, #231D33 0 1.5px, #151020 1.5px 2.5px);
  transform: translateX(50%) rotateY(90deg);
}

.ea-book-spine {
  top: 0;
  left: 0;
  width: var(--ea-book-depth);
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--ea-spine, var(--color-ea-accent));
  transform: translateX(-50%) rotateY(-90deg);
}

.ea-book-spine > span {
  color: #EAE5EC;
  font-size: 3.1cqh;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  transform: rotate(90deg);
}

.ea-book-page {
  inset: 2% 3% 2% 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 10% 0 14%;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.35), transparent 16%), #161221;
  border: 1px solid rgba(194, 164, 255, 0.14);
  transform: translateZ(calc(var(--ea-book-depth) / 2 - 2px));
}

.ea-book-page-chapter {
  color: var(--color-ea-lavender);
  font-size: 3cqh;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.ea-book-page-text {
  color: #EAE5EC;
  font-size: 3.6cqh;
  line-height: 1.48;
}

.ea-book-folio {
  position: absolute;
  bottom: 6%;
  left: 0;
  right: 0;
  color: var(--color-ea-muted);
  font-family: var(--font-ea-mono);
  font-size: 2.8cqh;
  text-align: center;
}

.ea-book-hinge {
  inset: 0;
  transform: translateZ(calc(var(--ea-book-depth) / 2));
  transform-style: preserve-3d;
}

.ea-book-cover {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  transform-style: preserve-3d;
}

.ea-book-cover-front,
.ea-book-cover-inside {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  backface-visibility: hidden;
}

.ea-book-cover-front {
  justify-content: space-between;
  padding: 11% 10% 9%;
  border-radius: 2px 5px 5px 2px;
  overflow: hidden;
  background: var(--ea-cover, #0F0C18);
  color: var(--ea-cover-type, #EAE5EC);
  border: 1px solid rgba(194, 164, 255, 0.25);
  box-shadow: inset 3px 0 0 rgba(194, 164, 255, 0.35);
}

.ea-book-cover-inside {
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 12%;
  border-radius: 5px 2px 2px 5px;
  background: linear-gradient(to left, rgba(0, 0, 0, 0.35), transparent 16%), #161221;
  border: 1px solid rgba(194, 164, 255, 0.14);
  transform: rotateY(180deg);
}

.ea-book-inside-title {
  color: #EAE5EC;
  font-size: 7.4cqh;
  font-weight: 600;
  line-height: 0.96;
  letter-spacing: 0.01em;
}

.ea-book-title {
  font-size: 8.8cqh;
  font-weight: 600;
  line-height: 0.96;
  letter-spacing: 0.01em;
}

.ea-book-byline {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-size: 2.6cqh;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #C2A4FF;
}

.ea-book-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}

.ea-book-title,
.ea-book-byline { position: relative; }

@media (prefers-reduced-motion: reduce) {
  .ea-letter-caret { animation: none; }
}
`;

export const Elias = ({
  brand = { name: '', href: '#' },
  navLinks = { left: [], right: [] },
  navCta,
  navStatus = { label: '', detail: '' },
  name = { first: '', last: '' },
  intro = { roles: [], headline: [], description: '' },
  portrait,
  books = [],
  bookCard = { href: '#', open: 'Open', close: 'Close and show the next credential', folio: '1' },
  letter,
  socialLinks = [],
  backdrop,
  motion,
  splash,
  reducedMotion,
  className,
}: EliasProps) => {
  const value: EliasContextValue = {
    BRAND: brand,
    NAV_LINKS: navLinks,
    NAV_CTA: navCta,
    NAV_STATUS: navStatus,
    NAME: name,
    INTRO: intro,
    IMAGES: { portrait },
    BOOKS: books,
    BOOK_CARD: bookCard,
    LETTER: letter ?? EMPTY_LETTER,
    SOCIAL_LINKS: socialLinks,
    BACKDROP: backdrop,
    MOTION: {
      ...DEFAULT_MOTION,
      ...motion,
      delays: { ...DEFAULT_MOTION.delays, ...motion?.delays },
      depth: { ...DEFAULT_MOTION.depth, ...motion?.depth },
      letter: { ...DEFAULT_MOTION.letter, ...motion?.letter },
      spotlight: { ...DEFAULT_MOTION.spotlight, ...motion?.spotlight },
      cursor: { ...DEFAULT_MOTION.cursor, ...motion?.cursor },
    },
    SPLASH: { ...DEFAULT_SPLASH, ...splash },
    REDUCED: reducedMotion,
  };

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <div data-slot='elias' className={cn('bg-ea-page', className)} style={FILL}>
          <HeroSection />
        </div>
      </LazyMotion>
    </EliasContext.Provider>
  );
};

export default Elias;
