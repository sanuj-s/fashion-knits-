'use client';

import { useEffect, useRef } from 'react';
import { gsap, MorphSVGPlugin, ScrollTrigger } from './about-gsap';
import s from './about-cinema-story.module.css';

const FRICTIONS = [
  {
    number: '01',
    title: 'Specification drift',
    body: 'Fabric weight, measurements, and trim tolerances slip when sample approval and bulk cutting sit in separate hands.',
  },
  {
    number: '02',
    title: 'Decoration delays',
    body: 'Sending panels outside for printing or embroidery stalls sewing lines and fragments colour consistency.',
  },
  {
    number: '03',
    title: 'Late defect discovery',
    body: 'Waiting until final packing to inspect workmanship forces last-minute rework under tight shipment deadlines.',
  },
  {
    number: '04',
    title: 'Split accountability',
    body: 'Buyers end up chasing disconnected subcontractors instead of working with one accountable manufacturing partner. [NEEDED: specific founding problem]',
  },
] as const;

export function ChapterStruggle() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    if (!section || !heading) return;

    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const shards = section.querySelectorAll<HTMLElement>('[data-shard]');
        shards.forEach((shard, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            shard,
            { x: -24 * dir, y: 20, rotate: -8 * dir },
            {
              x: 26 * dir,
              y: -26,
              rotate: 11 * dir,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });

        // Morph desktop straight spine into frayed struggling curve
        const strand = section.querySelector<SVGPathElement>('[data-struggle-morph]');
        const frayedTarget = section.querySelector<SVGPathElement>('[data-struggle-frayed]');
        if (strand && frayedTarget) {
          gsap.to(strand, {
            morphSVG: frayedTarget,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 70%',
              end: 'bottom 40%',
              scrub: true,
            },
          });
        }

        // Subtle scroll-velocity text skew (clamped safely for legibility)
        const setSkew = gsap.quickTo(heading, 'skewY', { duration: 0.25, ease: 'power2.out' });
        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const vel = Math.max(-3.2, Math.min(3.2, self.getVelocity() * 0.0014));
            setSkew(vel);
          },
          onLeave: () => setSkew(0),
          onLeaveBack: () => setSkew(0),
        });
      }, section);

      return () => ctx.revert();
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chapter-struggle"
      data-chapter-idx="2"
      aria-labelledby="struggle-heading"
      className={`${s.chapterSection} ${s.struggleSection}`}
    >
      {/* Drifting geometric fabric/pattern shards */}
      <div className={s.struggleShapes} aria-hidden="true">
        <div
          data-shard
          className={s.struggleShard}
          style={{ top: '12%', right: '8%', width: '130px', height: '130px', borderRadius: '18%' }}
        />
        <div
          data-shard
          className={s.struggleShard}
          style={{ bottom: '18%', left: '6%', width: '170px', height: '90px' }}
        />
        <div
          data-shard
          className={s.struggleShard}
          style={{ top: '52%', right: '18%', width: '95px', height: '95px', borderRadius: '50%' }}
        />
      </div>

      <div className={s.mobileSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
          <path d="M 14 0 L 9 135 L 20 265 L 14 400" fill="none" stroke="#c9a96e" strokeOpacity="0.65" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={s.desktopSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 1000 600" preserveAspectRatio="none">
          <path
            data-struggle-morph
            d="M 500 0 L 500 200 L 500 400 L 500 600"
            fill="none"
            stroke="#c9a96e"
            strokeOpacity="0.72"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            data-struggle-frayed
            d="M 500 0 C 380 140, 260 220, 290 310 C 325 405, 690 420, 500 600"
            fill="none"
            stroke="none"
          />
          <path
            d="M 500 40 C 620 175, 740 245, 710 340 C 675 435, 520 490, 500 600"
            fill="none"
            stroke="rgba(245,242,238,0.22)"
            strokeDasharray="6 6"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className={s.inner}>
        <p className={s.eyebrow} style={{ color: '#c9a96e' }}>
          <span className={s.eyebrowLine} aria-hidden="true" />
          03 / The struggle
        </p>
        <h2 ref={headingRef} id="struggle-heading" className={`${s.displayHeading} ${s.struggleHeading}`}>
          When five workshops touch one order, accountability unravels.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#f5f2ee]/72">
          Apparel brands rarely struggle for design ideas — they run into friction across disconnected handoffs between pattern making, decoration, sewing floors, inspection, and packing.
        </p>

        <ol className={s.struggleGrid} aria-label="Production challenges">
          {FRICTIONS.map((item) => (
            <li key={item.number} className={s.struggleFragment}>
              <span className={s.monoMeta} style={{ color: '#c9a96e' }}>
                Friction {item.number}
              </span>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#faf8f5]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#f5f2ee]/75">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

void MorphSVGPlugin;
