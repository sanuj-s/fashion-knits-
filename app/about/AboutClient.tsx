'use client';

import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './about-gsap';
import {
  ChapterProgressRail,
  CustomStoryCursor,
  PreloaderCurtain,
} from './AboutCinemaChrome';
import { ChapterOpeningWebGL } from './ChapterOpeningWebGL';
import { ChapterSpark } from './ChapterSpark';
import { ChapterStruggle } from './ChapterStruggle';
import { ChapterTurningPoint3D } from './ChapterTurningPoint3D';
import { ChapterJourney } from './ChapterJourney';
import { ChapterCraftDeck } from './ChapterCraftDeck';
import { ChapterPeople } from './ChapterPeople';
import { ChapterProof } from './ChapterProof';
import { ChapterFinale } from './ChapterFinale';
import s from './about-cinema-story.module.css';

export function AboutClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const themes = [
      { bg: '#171614', ink: '#f5f2ee' }, // 01 Opening
      { bg: '#f2efe9', ink: '#1e1d1a' }, // 02 Spark
      { bg: '#0d0c0b', ink: '#f5f2ee' }, // 03 Struggle
      { bg: '#141312', ink: '#f5f2ee' }, // 04 Turning Point
      { bg: '#f2efe9', ink: '#1e1d1a' }, // 05 Journey
      { bg: '#f5f2ee', ink: '#1e1d1a' }, // 06 Craft
      { bg: '#1a1917', ink: '#f5f2ee' }, // 07 People
      { bg: '#f2efe9', ink: '#1e1d1a' }, // 08 Proof
      { bg: '#121110', ink: '#f5f2ee' }, // 09 Finale
    ];

    const applyTheme = (idx: number) => {
      setActiveChapter(idx);
      const t = themes[idx] ?? themes[0];
      root.style.setProperty('--scene-bg', t.bg);
      root.style.setProperty('--scene-ink', t.ink);
    };

    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter-idx]'));
    const triggers = chapters.map((chapter) => {
      const idx = Number(chapter.dataset.chapterIdx ?? 0);
      return ScrollTrigger.create({
        trigger: chapter,
        start: 'top 52%',
        end: 'bottom 52%',
        onEnter: () => applyTheme(idx),
        onEnterBack: () => applyTheme(idx),
      });
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }
    });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <div ref={rootRef} className={s.cinemaPage}>
      <div className={s.filmGrain} aria-hidden="true" />
      <PreloaderCurtain onComplete={() => setPreloaderDone(true)} />
      <CustomStoryCursor />
      <ChapterProgressRail activeChapter={activeChapter} />

      <ChapterOpeningWebGL preloaderDone={preloaderDone} />
      <ChapterSpark />
      <ChapterStruggle />
      <ChapterTurningPoint3D />
      <ChapterJourney />
      <ChapterCraftDeck />
      <ChapterPeople />
      <ChapterProof />
      <ChapterFinale />
    </div>
  );
}
