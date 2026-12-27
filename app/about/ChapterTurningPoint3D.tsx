'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COMPANY_LOCATIONS } from '@/src/data/company-content';
import { gsap, ScrollTrigger } from './about-gsap';
import s from './about-cinema-story.module.css';

const ASSEMBLY_STEPS = [
  { label: '01 · Fragments', note: 'Three facilities & operations sit apart before integration.' },
  { label: '02 · Snap to Grid', note: 'Pattern cutting, print, embroidery & sewing align on one route.' },
  { label: '03 · Locked Seam', note: 'A connected Tiruppur workflow ignites under shared oversight.' },
] as const;

export function ChapterTurningPoint3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const [activePhase, setActivePhase] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const photo = photoRef.current;
    const image = imageRef.current;
    if (!section || !photo || !image) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const seams = section.querySelectorAll<SVGPathElement>('[data-turning-thread]');
      gsap.fromTo(seams, { drawSVG: '0%' }, {
        drawSVG: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          end: 'bottom 30%',
          scrub: true,
        },
      });

      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: photo,
          start: 'top 92%',
          end: 'center 42%',
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });
      reveal.fromTo(photo, { clipPath: 'inset(5% 0% 5% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1,
        ease: 'none',
      }, 0);
      reveal.fromTo(image, { scale: 1.09, yPercent: -2 }, {
        scale: 1,
        yPercent: 0,
        duration: 1,
        ease: 'none',
      }, 0);

      ScrollTrigger.create({
        trigger: section,
        start: 'top 70%',
        end: 'bottom 35%',
        onUpdate: (self) => {
          const phase = self.progress < 0.35 ? 0 : self.progress < 0.8 ? 1 : 2;
          setActivePhase((previous) => previous === phase ? previous : phase);
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chapter-turning-point"
      data-chapter-idx="3"
      aria-labelledby="turning-heading"
      className={s.turningSection}
    >
      <div className={s.turningViewport}>
        <div className={s.mobileSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
            <path
              data-turning-thread
              d="M 14 0 L 14 110 L 21 140 L 7 170 L 21 200 L 7 230 L 14 260 L 14 400"
              fill="none"
              stroke="#c9a96e"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className={s.desktopSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 1000 700" preserveAspectRatio="none">
            <line x1="500" y1="0" x2="500" y2="700" stroke="rgba(201,169,110,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path
              data-turning-thread
              d="M 500 0 L 500 130 C 525 180, 475 230, 500 280 C 525 330, 475 380, 500 430 L 500 700"
              fill="none"
              stroke="#c9a96e"
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className={s.turningGrid}>
          <div>
            <p className={s.eyebrow} style={{ color: '#c9a96e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              04 / The turning point
            </p>
            <h2 id="turning-heading" className={`${s.displayHeading} mt-4 text-4xl sm:text-5xl lg:text-6xl`}>
              Scattered pieces snapped into one route.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#f5f2ee]/75">
              Instead of coordinating fragmented subcontractors, Fashion Knits brought three Tiruppur units, CAD cutting, in-house printing and embroidery, sewing lines, and buyer sampling under one connected discipline. [NEEDED: Exact expansion year &amp; catalyst]
            </p>

            <div className="mt-6 grid gap-2 sm:grid-cols-3" role="status" aria-live="polite">
              {ASSEMBLY_STEPS.map((step, i) => (
                <div
                  key={step.label}
                  className="rounded-lg border px-3 py-2.5 transition-colors"
                  style={{
                    borderColor: activePhase === i ? 'rgba(201,169,110,0.75)' : 'rgba(245,242,238,0.14)',
                    backgroundColor: activePhase === i ? 'rgba(201,169,110,0.11)' : 'rgba(255,255,255,0.025)',
                  }}
                >
                  <p className={s.monoMeta} style={{ color: '#c9a96e' }}>
                    {step.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#f5f2ee]/72">{step.note}</p>
                </div>
              ))}
            </div>

            <div className={s.turningUnits} aria-label="Tiruppur units">
              {COMPANY_LOCATIONS.map((loc, index) => {
                const clean = loc.address.replace(/\{UNIT3_PIN\}/g, '[PIN NEEDED]').replace(/\s+/g, ' ').trim();
                const mapsQuery = loc.address.replace(/\{UNIT3_PIN\}/g, '').replace(/\s+/g, ' ').trim();
                return (
                  <article key={loc.name} className={s.turningUnitCard}>
                    <p className={s.monoMeta} style={{ color: '#c9a96e' }}>
                      0{index + 1} · Location
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-[#faf8f5]">{loc.name}</h3>
                    <address className="mt-1 not-italic text-xs leading-relaxed text-[#f5f2ee]/68">{clean}</address>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#c9a96e] hover:underline"
                    >
                      Map <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>

          <figure className={s.turningFigure}>
            <div ref={photoRef} className={s.turningStage}>
              <div ref={imageRef} className={s.turningPhoto}>
                <Image
                  src="/assets/about-story/netaji-golden-exterior.webp"
                  alt="Exterior study of the Fashion Knits Netaji Apparel Park facility"
                  fill
                  loading="lazy"
                  sizes="(max-width: 899px) 90vw, 46vw"
                />
              </div>
            </div>
            <figcaption className={s.turningCaption}>
              Netaji Apparel Park · Tiruppur
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

