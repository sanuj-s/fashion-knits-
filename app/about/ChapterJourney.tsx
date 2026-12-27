'use client';

import { useEffect, useRef } from 'react';
import { DrawSVGPlugin, gsap } from './about-gsap';
import s from './about-cinema-story.module.css';

interface MilestoneItem {
  id: string;
  year: string | null;
  neededBadge?: string;
  title: string;
  detail: string;
  place: string;
}

const MILESTONES: readonly MilestoneItem[] = [
  {
    id: 'm-1990',
    year: '1990',
    title: 'Established in Tiruppur',
    detail:
      'Fashion Knits began manufacturing knitted and woven garments, building long-term partnerships with apparel brands.',
    place: 'Tiruppur · Origin [NEEDED: founding anecdote]',
  },
  {
    id: 'm-hq',
    year: null,
    neededBadge: '[YEAR NEEDED]',
    title: 'Head Office & Unit 2',
    detail:
      'Angeripalayam Main Road facility anchors commercial coordination alongside garment production in Tiruppur 641 603.',
    place: '81/82 Angeripalayam Main Road',
  },
  {
    id: 'm-nap',
    year: null,
    neededBadge: '[YEAR NEEDED]',
    title: 'Unit 1 · Netaji Apparel Park',
    detail:
      'Dedicated manufacturing branch at Shed No. 29 covering cutting, sewing, trimming, checking, ironing, and export packing.',
    place: 'New Tiruppur 641 666',
  },
  {
    id: 'm-u3',
    year: null,
    neededBadge: '[YEAR NEEDED]',
    title: 'Unit 3 · P.N. Road Expansion',
    detail:
      'SF No. 275 P.N. Road expands production capacity across Tiruppur. [NEEDED: Unit 3 role, year & PIN code]',
    place: 'P.N. Road · Tiruppur',
  },
  {
    id: 'm-2026',
    year: '2026',
    title: 'Solar, Tree Planting & Compliance',
    detail:
      '200 kWp rooftop solar at Netaji Apparel Park, nearly 125,000 trees planted with Vanathukkul Tiruppur, and documented WRAP & BSCI records.',
    place: 'Ongoing Stewardship [NEEDED: solar install year]',
  },
];

function OdometerYear({ year, neededBadge }: { year: string | null; neededBadge?: string }) {
  if (!year) {
    return (
      <span className="inline-flex items-center rounded-md border border-dashed border-[#8a6c3e]/55 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6c3e]">
        {neededBadge ?? '[YEAR NEEDED]'}
      </span>
    );
  }

  return (
    <div className={s.odometer} aria-label={year}>
      {year.split('').map((digit, index) => (
        <span key={index} className={s.odometerSlot} aria-hidden="true">
          <span className={s.odometerReel} data-odo-digit={digit}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </div>
  );
}

export function ChapterJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const trackWrap = trackWrapRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !trackWrap || !track) return;

    const media = gsap.matchMedia();

    // Desktop (>= 900px): Horizontal scroll timeline + DrawSVG + Odometer roll
    media.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
      const ctx = gsap.context(() => {
        const shift = () => Math.max(0, track.scrollWidth - trackWrap.clientWidth + 64);

        const horizLine = section.querySelector<SVGPathElement>('[data-journey-hline]');
        if (horizLine) gsap.set(horizLine, { drawSVG: '0%' });

        const scrollTween = gsap.to(track, {
          x: () => -shift(),
          ease: 'none',
          scrollTrigger: {
            trigger: viewport,
            start: 'top top',
            end: () => `+=${Math.max(900, shift())}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        if (horizLine) {
          gsap.to(horizLine, {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: viewport,
              start: 'top top',
              end: () => `+=${Math.max(900, shift())}`,
              scrub: true,
            },
          });
        }

        // Odometer reels roll cleanly on milestone arrival
        track.querySelectorAll<HTMLElement>('[data-odo-digit]').forEach((reel) => {
          const target = Number(reel.dataset.odoDigit || 0);
          gsap.fromTo(
            reel,
            { yPercent: 0 },
            {
              yPercent: -target * 10,
              duration: 1.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: reel.closest('li')!,
                containerAnimation: scrollTween,
                start: 'left 85%',
                once: true,
              },
            }
          );
        });
      }, section);

      return () => ctx.revert();
    });

    // Mobile (< 900px): Vertical timeline + vertical DrawSVG + Odometer roll
    media.add('(prefers-reduced-motion: no-preference) and (max-width: 899px)', () => {
      const ctx = gsap.context(() => {
        const vLine = section.querySelector<SVGPathElement>('[data-journey-vline]');
        if (vLine) {
          gsap.fromTo(
            vLine,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top 75%',
                end: 'bottom 45%',
                scrub: true,
              },
            }
          );
        }

        track.querySelectorAll<HTMLElement>('[data-odo-digit]').forEach((reel) => {
          const target = Number(reel.dataset.odoDigit || 0);
          gsap.fromTo(
            reel,
            { yPercent: 0 },
            {
              yPercent: -target * 10,
              duration: 1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: reel,
                start: 'top 85%',
                once: true,
              },
            }
          );
        });
      }, section);

      return () => ctx.revert();
    });

    // Reduced motion: snap odometer digits immediately
    media.add('(prefers-reduced-motion: reduce)', () => {
      track.querySelectorAll<HTMLElement>('[data-odo-digit]').forEach((reel) => {
        const target = Number(reel.dataset.odoDigit || 0);
        reel.style.transform = `translateY(-${target * 10}%)`;
      });
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chapter-journey"
      data-chapter-idx="4"
      aria-labelledby="journey-heading"
      className={s.journeySection}
    >
      <div ref={viewportRef} className={s.journeyViewport}>
        <div className={s.mobileSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
            <line x1="14" y1="0" x2="14" y2="400" stroke="rgba(138,108,62,0.2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path data-journey-vline d="M 14 0 L 14 400" fill="none" stroke="#8a6c3e" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <div className="mx-auto w-full max-w-[88rem]">
          <header className="max-w-3xl">
            <p className={s.eyebrow} style={{ color: '#8a6c3e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              05 / The journey
            </p>
            <h2 id="journey-heading" className={`${s.displayHeading} mt-3 text-4xl sm:text-5xl lg:text-6xl`}>
              Milestones drawn along one continuous thread.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#1e1d1a]/72">
              Only verified company facts and locations are published below; missing establishment years and historical photos are marked [NEEDED] for your confirmation.
            </p>
          </header>

          <div ref={trackWrapRef} className={s.journeyTrackWrap}>
            <svg className={s.journeyLineSvg} viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true">
              <line x1="0" y1="6" x2="1000" y2="6" stroke="rgba(138,108,62,0.22)" strokeWidth="1" />
              <path data-journey-hline d="M 0 6 L 1000 6" fill="none" stroke="#8a6c3e" strokeWidth="2" />
            </svg>

            <ol ref={trackRef} className={s.journeyTrack} aria-label="Company timeline">
              {MILESTONES.map((item, idx) => (
                <li key={item.id} className={s.journeyCard}>
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className={s.monoMeta} style={{ color: '#8a6c3e' }}>
                        Milestone 0{idx + 1}
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full bg-[#8a6c3e]" aria-hidden="true" />
                    </div>
                    <div className="mt-5">
                      <OdometerYear year={item.year} neededBadge={item.neededBadge} />
                    </div>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#1e1d1a]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#1e1d1a]/75">{item.detail}</p>
                  </div>
                  <p className="mt-5 border-t border-[#1e1d1a]/12 pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8a6c3e]">
                    {item.place}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

void DrawSVGPlugin;
