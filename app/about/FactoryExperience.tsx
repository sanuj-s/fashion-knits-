'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode, Component } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { RotateCcw, MoveHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import type { SceneControls } from './FactoryScene';
import s from './experience.module.css';

const FactoryScene = dynamic(() => import('./FactoryScene'), { ssr: false, loading: () => null });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function FactoryExperience() {
  const [controls, setControls] = useState<SceneControls>({ azimuth: 0, view: 'exterior', reset: 0 });
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = stage.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    const sync = () => {
      setEnabled(near && !media.matches);
      if (!near || media.matches) setReady(false);
    };
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; sync(); }, { rootMargin: '600px' });
    observer.observe(el);
    media.addEventListener('change', sync);
    return () => { observer.disconnect(); media.removeEventListener('change', sync); };
  }, []);

  const turn = (amount: number) => setControls(c => ({ ...c, azimuth: Math.max(-0.95, Math.min(0.95, c.azimuth + amount)) }));
  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!ready || e.button !== 0) return;
    drag.current = { x: e.clientX, angle: controls.azimuth };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const azimuth = Math.max(-0.95, Math.min(0.95, drag.current.angle + (e.clientX - drag.current.x) * 0.008));
    setControls(c => ({ ...c, azimuth }));
  };

  return <MotionConfig reducedMotion="user">
    <section className={`${s.section} ${s.modelSection}`} id="facility-model" aria-labelledby="model-title">
      <div className={s.inner}>
        <div className={s.modelHeading}>
          <div><p className={s.sectionLabel}>Architectural study</p><h2 id="model-title" className={s.sectionTitle}>Inside the facility.</h2></div>
          <p className={s.body}>Explore an illustrative architectural model of the Netaji Apparel Park unit. Switch to the production view to see the layout in section.</p>
        </div>
        <div className={s.modelStage} ref={stage}>
          <div className={s.stageTop}><span>Netaji Apparel Park</span><span>Facility study / 01</span></div>
          <div className={s.sceneArea} data-ready={ready} onPointerDown={startDrag} onPointerMove={moveDrag}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
            onLostPointerCapture={() => { drag.current = null; }}>
            <div className={s.sceneFallback}>
              <Image src="/assets/about-cinema/netaji-factory.webp" alt="Fashion Knits Unit 1 at Netaji Apparel Park" fill sizes="100vw" />
            </div>
            {enabled && <SceneBoundary><FactoryScene controls={controls} view={controls.view} onReady={onReady} /></SceneBoundary>}
          </div>
          <div className={s.stageBottom}>
            <div className={s.sceneCaption}><span className={s.captionTitle}>{ready ? 'Architectural model' : 'Facility photograph'}</span><span>{ready ? 'Illustrative interpretation' : 'Unit 1 · Netaji Apparel Park'}</span></div>
            {ready && <div className={s.sceneControls}>
              <div className={s.viewSwitch} role="group" aria-label="Architectural view">
                {(['exterior', 'production'] as const).map(view => <button key={view} type="button"
                  aria-pressed={controls.view === view} onClick={() => setControls(c => ({ ...c, view }))}>
                  {controls.view === view && <motion.span layoutId="factory-view" className={s.activeView} />}
                  <span>{view === 'exterior' ? 'Exterior' : 'Production'}</span>
                </button>)}
              </div>
              <div className={s.orbitControls} role="group" aria-label="Rotate architectural model">
                <button type="button" onClick={() => turn(-0.25)} aria-label="Rotate left"><ChevronLeft size={16} /></button>
                <button type="button" onClick={() => setControls(c => ({ ...c, azimuth: 0, view: 'exterior', reset: c.reset + 1 }))} aria-label="Reset model"><RotateCcw size={15} /></button>
                <button type="button" onClick={() => turn(0.25)} aria-label="Rotate right"><ChevronRight size={16} /></button>
              </div>
            </div>}
          </div>
          {ready && <div className={s.dragHint}><MoveHorizontal size={14} /> Drag to rotate</div>}
        </div>
      </div>
    </section>
  </MotionConfig>;
}
