'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import s from './cinematic.module.css';

const ThreadCanvas = dynamic(() => import('./ThreadCanvas'), { ssr: false, loading: () => null });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error('Unable to render the spool scene', error); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function ThreadStudy() {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    const sync = () => {
      setActive(near && !motion.matches);
      if (!near || motion.matches) setReady(false);
    };
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      sync();
    }, { rootMargin: '200px' });
    observer.observe(element);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
    };
  }, []);

  return (
    <section className={s.threadSection} aria-labelledby="thread-title">
      <div className={s.threadInner}>
        <div className={s.threadEditorial}>
          <p className={s.eyebrow}><span className={s.rule} /> Material study</p>
          <h2 id="thread-title">It begins with <em>thread.</em></h2>
          <p>Yarn, fabric and construction come together in every garment. The choices made at the material stage shape the feel and finish of the final piece.</p>
          <figure className={s.threadPhoto}>
            <Image src="/assets/about-cinema/yarn-study.webp" alt="Illustrative close-up of cream yarn wound around a wooden spool" fill sizes="(max-width: 900px) 90vw, 40vw" className={s.photo} />
            <figcaption className={s.photoCaption}>Illustrative material detail</figcaption>
          </figure>
        </div>
        <div ref={stage} className={s.threadStage} data-thread-scene data-scene-active={active} data-scene-ready={ready} aria-hidden="true">
          <div className={s.stageGrid} />
          {!ready && <SpoolIllustration />}
          {active && <SceneBoundary><ThreadCanvas onReady={() => setReady(true)} /></SceneBoundary>}
          <span className={s.stageLabel}>01 / Spool study · 3D</span>
        </div>
      </div>
    </section>
  );
}

function SpoolIllustration() {
  return (
    <svg className={s.spoolIllustration} viewBox="0 0 420 360" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="spool-thread" x1="0" x2="1">
          <stop stopColor="#9d8766" /><stop offset=".38" stopColor="#f0dfbc" /><stop offset="1" stopColor="#a89170" />
        </linearGradient>
        <linearGradient id="spool-wood" x1="0" x2="1">
          <stop stopColor="#503321" /><stop offset=".45" stopColor="#aa7950" /><stop offset="1" stopColor="#65432c" />
        </linearGradient>
        <pattern id="spool-lines" width="8" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)">
          <path d="M0 1 H8" stroke="#725c42" strokeOpacity=".45" strokeWidth="1" />
          <path d="M0 3 H8" stroke="#fff3d9" strokeOpacity=".35" strokeWidth="1" />
        </pattern>
      </defs>
      <g transform="translate(210 175) rotate(27)">
        <ellipse cy="114" rx="78" ry="20" fill="#543923" />
        <path d="M-56 -90 Q0 -111 56 -90 L56 90 Q0 109 -56 90Z" fill="url(#spool-thread)" />
        <path d="M-56 -90 Q0 -111 56 -90 L56 90 Q0 109 -56 90Z" fill="url(#spool-lines)" />
        <ellipse cy="93" rx="78" ry="20" fill="url(#spool-wood)" />
        <path d="M-78 93 V105 Q0 141 78 105 V93 Q0 128 -78 93Z" fill="url(#spool-wood)" />
        <ellipse cy="-94" rx="78" ry="20" fill="url(#spool-wood)" />
        <path d="M-78 -94 V-84 Q0 -49 78 -84 V-94 Q0 -59 -78 -94Z" fill="url(#spool-wood)" />
        <ellipse cy="-96" rx="18" ry="6" fill="#39271d" />
      </g>
    </svg>
  );
}
