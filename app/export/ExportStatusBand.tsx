'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EXPORT_STATUS } from './ExportStatusData';
import { EXPORT_STATUS_STAR_PATHS } from './ExportStatusStars';
import pageStyles from './GlobalExperience.module.css';
import styles from './ExportStatusBand.module.css';

const STATUS_FACTS = [
  ['Issuer', EXPORT_STATUS.issuer],
  ['Policy', EXPORT_STATUS.policy],
  ['Certificate number', EXPORT_STATUS.certificateNumber],
  ['Valid until', EXPORT_STATUS.validUntil],
] as const;

const [titleLead = EXPORT_STATUS.title, ...titleRest] = EXPORT_STATUS.title.split(' ');
const titleAccent = titleRest.join(' ');
const availableFacts = STATUS_FACTS.filter(([, value]) => value?.trim());

export function ExportStatusBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHasEntered(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="export-status"
      aria-labelledby="export-status-title"
      className={[styles.statusBand, hasEntered ? styles.hasEntered : ''].filter(Boolean).join(' ')}
    >
      <svg className={styles.paperGrain} viewBox="0 0 160 160" aria-hidden="true" focusable="false">
        <defs>
          <filter id="export-status-paper-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <pattern
            id="export-status-paper-pattern"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            <rect width="160" height="160" filter="url(#export-status-paper-grain)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#export-status-paper-pattern)" />
      </svg>

      <div className={[styles.statusInner, pageStyles.container].join(' ')}>
        <div className={styles.statusContent}>
          <div className={styles.statusCaption}>
            <span aria-hidden="true" className={styles.captionRule} />
            <p>{EXPORT_STATUS.label}</p>
          </div>

          <h2 id="export-status-title" className={styles.statusTitle}>
            <span className={styles.titleLead}>{titleLead}</span>
            <span className={styles.titleAccent}>{titleAccent}</span>
          </h2>

          <p className={styles.statusBody}>{EXPORT_STATUS.body}</p>

          <a
            className={styles.statusLink}
            href="#export-documentation"
            onClick={() => window.dispatchEvent(new Event('export-status:open-documents'))}
          >
            <span>{EXPORT_STATUS.linkLabel}</span>
            <ArrowRight aria-hidden="true" className={styles.statusLinkArrow} />
          </a>
        </div>

        {availableFacts.length > 0 && (
          <dl className={styles.statusFacts}>
            {availableFacts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

        <div className={styles.statusStampPlacement} aria-hidden="true">
          <div className={styles.statusStampDrift}>
            <svg className={styles.statusStamp} viewBox="0 0 400 400" focusable="false">
              <defs>
                <filter
                  id="export-status-ink-distress"
                  x="-10%"
                  y="-10%"
                  width="120%"
                  height="120%"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.9"
                    numOctaves="2"
                    seed="7"
                    result="inkNoise"
                  />
                  <feColorMatrix
                    in="inkNoise"
                    type="matrix"
                    values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2126 0.7152 0.0722 0 0"
                    result="inkNoiseAlpha"
                  />
                  <feComponentTransfer in="inkNoiseAlpha" result="inkMask">
                    <feFuncA
                      type="discrete"
                      tableValues="0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1"
                    />
                  </feComponentTransfer>
                  <feComposite
                    in="SourceGraphic"
                    in2="inkMask"
                    operator="in"
                    result="erodedInk"
                  />
                  <feDisplacementMap
                    in="erodedInk"
                    in2="inkNoise"
                    scale="1.5"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>
                <path
                  id="export-status-stamp-copy-path"
                  d="M 200 44 A 156 156 0 1 1 200 356 A 156 156 0 1 1 200 44"
                />
              </defs>

              <circle className={styles.stampBloom} cx="200" cy="200" r="156" />
              <g className={styles.stampInk} filter="url(#export-status-ink-distress)">
                <circle className={styles.stampOuterRing} cx="200" cy="200" r="176" />
                <circle className={styles.stampInnerRing} cx="200" cy="200" r="158" />
                <text className={styles.stampCopy}>
                  <textPath
                    href="#export-status-stamp-copy-path"
                    startOffset="50%"
                    textAnchor="middle"
                    textLength="974"
                    lengthAdjust="spacing"
                  >
                    TWO STAR EXPORT HOUSE · FASHION KNITS · TIRUPPUR · INDIA ·
                  </textPath>
                </text>
                {EXPORT_STATUS_STAR_PATHS.map((path, index) => (
                  <path key={index} className={styles.stampStar} pathLength="1" d={path} />
                ))}
              </g>
            </svg>
          </div>
        </div>
    </section>
  );
}
