'use client';

import { useEffect, useRef, useState } from 'react';
import pageStyles from './GlobalExperience.module.css';
import styles from './ExportStatusBand.module.css';

function AeoEmblem() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false">
      <circle cx="40" cy="40" r="34" className={styles.outerRing} />
      <circle cx="40" cy="40" r="30" className={styles.innerRing} />
      <circle cx="40" cy="40" r="26" className={styles.movingTicks} />
      <g className={styles.orbit}>
        <circle cx="40" cy="40" r="19" />
        <ellipse className={styles.longitude} cx="40" cy="40" rx="9" ry="19" />
        <path d="M22 34h36M22 46h36M21 40h38" />
      </g>
      <path className={styles.emblemAccent} d="M40 16v5m0 38v5M16 40h5m38 0h5" />
    </svg>
  );
}

function ExportHouseEmblem() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false">
      <circle cx="40" cy="40" r="34" className={styles.outerRing} />
      <circle cx="40" cy="40" r="30" className={styles.innerRing} />
      <circle cx="40" cy="40" r="26" className={styles.movingTicks} />
      <g className={styles.starPair}>
        <path pathLength="1" d="m29 29 3.1 6.4 7.1 1-5.1 5 1.2 7.1-6.3-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1L29 29Z" />
        <path pathLength="1" d="m51 29 3.1 6.4 7.1 1-5.1 5 1.2 7.1-6.3-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1L51 29Z" />
      </g>
      <path className={styles.emblemAccent} d="M31 55h18M35 59h10M36 21h8" />
      <path className={styles.sparkle} d="M61 16l1.2 3.8L66 21l-3.8 1.2L61 26l-1.2-3.8L56 21l3.8-1.2L61 16Z" />
    </svg>
  );
}

const credentials = [
  {
    name: 'AEO Certified',
    detail: 'Authorized Economic Operator',
    Emblem: AeoEmblem,
  },
  {
    name: 'Two Star Export House',
    detail: 'Government-recognised export house',
    Emblem: ExportHouseEmblem,
  },
] as const;

export function ExportStatusBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="export-status"
      aria-labelledby="export-credentials-title"
      className={`${styles.band} ${hasEntered ? styles.entered : ''} ${inView ? styles.inView : ''}`}
    >
      <div className={`${pageStyles.container} ${styles.inner}`}>
        <div className={styles.topline}>
          <h2 id="export-credentials-title" className={styles.sectionLabel}>Trade credentials</h2>
          <a
            className={styles.documentsLink}
            href="#export-documentation"
            onClick={() => window.dispatchEvent(new Event('export-status:open-documents'))}
          >
            View export documentation
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
              <path d="M5 10h10m-4-4 4 4-4 4" />
            </svg>
          </a>
        </div>
        <div className={styles.credentials}>
          {credentials.map(({ name, detail, Emblem }) => (
            <div className={styles.credential} key={name}>
              <div className={styles.emblem}><Emblem /></div>
              <div className={styles.credentialText}>
                <h3>{name}</h3>
                <p>{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
