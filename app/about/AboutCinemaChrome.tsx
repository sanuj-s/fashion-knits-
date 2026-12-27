'use client';

import { useEffect, useRef, useState } from 'react';
import { DrawSVGPlugin, gsap } from './about-gsap';
import s from './about-cinema-story.module.css';

export type ChapterMeta = {
  id: string;
  number: string;
  label: string;
};

export const STORY_CHAPTERS: readonly ChapterMeta[] = [
  { id: 'chapter-opening', number: '01', label: 'Opening' },
  { id: 'chapter-spark', number: '02', label: 'The Spark' },
  { id: 'chapter-struggle', number: '03', label: 'The Struggle' },
  { id: 'chapter-turning-point', number: '04', label: 'Turning Point' },
  { id: 'chapter-journey', number: '05', label: 'The Journey' },
  { id: 'chapter-craft', number: '06', label: 'The Craft' },
  { id: 'chapter-people', number: '07', label: 'The People' },
  { id: 'chapter-proof', number: '08', label: 'Proof' },
  { id: 'chapter-finale', number: '09', label: 'Finale' },
];

export function PreloaderCurtain({ onComplete }: { onComplete?: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  const dismiss = () => {
    setDone(true);
    onComplete?.();
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dismiss();
      return;
    }

    const root = rootRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const center = centerRef.current;
    if (!root || !left || !right || !center) return;

    const ctx = gsap.context(() => {
      const strokes = root.querySelectorAll<SVGGeometryElement>('[data-preload-draw]');
      gsap.set(strokes, { drawSVG: '0%' });

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });

      tl.to(strokes, {
        drawSVG: '100%',
        duration: 0.52,
        stagger: 0.06,
        ease: 'power2.inOut',
      })
        .to(center, { opacity: 0, scale: 0.96, duration: 0.2, ease: 'power2.in' }, '+=0.05')
        .to(left, { xPercent: -102, duration: 0.42, ease: 'power3.inOut' }, '-=0.04')
        .to(right, { xPercent: 102, duration: 0.42, ease: 'power3.inOut' }, '<');
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className={s.preloader} data-done={done ? 'true' : undefined} role="dialog" aria-label="Story intro animation">
      <div ref={leftRef} className={s.curtainLeft} aria-hidden="true" />
      <div ref={rightRef} className={s.curtainRight} aria-hidden="true" />
      <div ref={centerRef} className={s.preloaderCenter}>
        <svg className={s.preloaderSvg} viewBox="0 0 320 90" fill="none" aria-hidden="true">
          <circle data-preload-draw cx="48" cy="45" r="24" stroke="#55D2D2" strokeWidth="1.6" />
          <ellipse
            data-preload-draw
            cx="48"
            cy="45"
            rx="38"
            ry="14"
            transform="rotate(-30 48 45)"
            stroke="#c9a96e"
            strokeWidth="2.2"
          />
          <path
            data-preload-draw
            d="M 38 35 V 55 M 38 35 H 49 M 38 45 H 47 M 54 35 V 55 M 64 35 L 54 45 L 65 55"
            stroke="#f5f2ee"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-preload-draw
            d="M 102 52 H 295"
            stroke="#c9a96e"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          <text x="102" y="44" fill="#f5f2ee" fontFamily="Inter, sans-serif" fontSize="22" fontWeight="700" letterSpacing="-0.6">
            Fashion Knits
          </text>
        </svg>
        <p className={s.preloaderCaption}>We Design Your Dreams · Tiruppur</p>
        <button type="button" className={s.preloaderSkip} onClick={dismiss}>
          Skip intro
        </button>
      </div>
    </div>
  );
}

export function CustomStoryCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'default' | 'inspect' | 'drag' | 'link' | 'magnetic'>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const setX = gsap.quickTo(el, 'left', { duration: 0.16, ease: 'power3.out' });
    const setY = gsap.quickTo(el, 'top', { duration: 0.16, ease: 'power3.out' });

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      setVisible(true);
      setX(event.clientX);
      setY(event.clientY);

      const target = event.target instanceof Element ? event.target : null;
      const marked = target?.closest<HTMLElement>('[data-cursor]');
      if (marked) {
        const nextMode = marked.dataset.cursor as typeof mode;
        setMode(nextMode || 'default');
        return;
      }
      if (target?.closest('a, button, summary')) {
        setMode('link');
        return;
      }
      setMode('default');
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const label = mode === 'inspect' ? 'Inspect' : mode === 'drag' ? '3D / Drag' : mode === 'link' ? 'Open' : '';

  return (
    <div
      ref={cursorRef}
      className={s.customCursor}
      data-visible={visible ? 'true' : undefined}
      data-mode={mode}
      aria-hidden="true"
    >
      <span className={s.cursorLabel}>{label}</span>
    </div>
  );
}

export function ChapterProgressRail({ activeChapter }: { activeChapter: number }) {
  const current = STORY_CHAPTERS[activeChapter] ?? STORY_CHAPTERS[0];

  return (
    <aside className={s.chapterRail} aria-label="Story chapter progress">
      <span className={s.railCounter}>{current.number} / 09</span>
      <span className={s.railTitle}>{current.label}</span>
      <nav aria-label="Jump to story chapter" className={s.railDots}>
        {STORY_CHAPTERS.map((chap, idx) => (
          <a
            key={chap.id}
            href={`#${chap.id}`}
            className={s.railDot}
            data-active={idx === activeChapter ? 'true' : undefined}
            aria-label={`Chapter ${chap.number}: ${chap.label}`}
          />
        ))}
      </nav>
    </aside>
  );
}
