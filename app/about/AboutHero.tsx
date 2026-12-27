'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import s from './experience.module.css';

const DepthPhoto = dynamic(() => import('./DepthPhoto'), { ssr: false, loading: () => null });

class PhotoBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function AboutHero() {
  const hero = useRef<HTMLElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setEnabled(!media.matches && window.innerWidth > 900);
      if (media.matches || window.innerWidth <= 900) setReady(false);
    };
    sync();
    media.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => { media.removeEventListener('change', sync); window.removeEventListener('resize', sync); };
  }, []);
  return <section ref={hero} className={s.photoHero} id="hero" aria-labelledby="about-title">
    <div className={s.heroImage}>
      <Image src="/assets/about-cinema/exterior-study.webp" alt="Illustrative exterior of a textile manufacturing facility" fill priority sizes="100vw" />
    </div>
    {enabled && <div className={`${s.depthLayer} ${ready ? s.depthReady : ''}`} aria-hidden="true">
      <PhotoBoundary><DepthPhoto host={hero} onReady={onReady} /></PhotoBoundary>
    </div>}
    <div className={s.photoShade} aria-hidden="true" />
    <div className={s.photoHeroContent}>
      <div className={s.breadcrumb}><a href="/">Home</a><span>/</span><span>About</span></div>
      <div className={s.photoHeroMain}>
        <p className={s.kicker}><span /> Fashion Knits · Tiruppur</p>
        <h1 id="about-title">Made in<br />Tiruppur<span className={s.period}>.</span></h1>
        <p>Knitted and woven apparel, made in India since 1990.</p>
        <div className={s.heroActions}>
          <a href="#company-story" className={s.primaryLink}>Explore the story <ArrowDown size={17} /></a>
          <a href="#facility-model" className={s.secondaryLink}>View 3D facility <ArrowUpRight size={17} /></a>
        </div>
      </div>
      <div className={s.photoHeroFoot}><span>Company profile</span><span>Illustrative exterior</span></div>
    </div>
  </section>;
}
