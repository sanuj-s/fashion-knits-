'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DrawSVGPlugin, gsap, ScrollTrigger } from './about-gsap';
import s from './about-cinema-story.module.css';

const CRAFT_CARDS = [
  {
    number: '01',
    title: 'CAD Pattern & Precision Cutting',
    detail:
      'In-house CAD planning drives Lectra, Bullmer E80, and Eastman EC-700N automatic cutters so every panel follows the approved measurement chart.',
    image: '/assets/about-story/atelier-pattern-draft.webp',
    alt: 'Pattern drafting table with unbleached pattern paper, dashed cut lines, brass shears, and cotton knit swatches',
    microLabel: 'Plotter trace active',
    microType: 'plotter' as const,
  },
  {
    number: '02',
    title: 'In-House Print & Embroidery',
    detail:
      'Five automatic printing machines (Kornit Storm 931, M&R Challenger II, Sportsman EX, Alpha 8 Oval) and five Barudan/Tajima embroidery machines stay in-house.',
    image: '/assets/images/factory-gallery/enhanced/printing-floor.jpg',
    alt: 'Multi-station textile screen printing presses arranged across the production floor',
    microLabel: 'Registration lock',
    microType: 'rings' as const,
  },
  {
    number: '03',
    title: 'Interlock Sewing & Finishing',
    detail:
      'Category-trained sewing lines, trimming stations, and steam finishing turn cut fabric into consistent knit and woven garments.',
    image: '/assets/about-story/craft-knit-macro.webp',
    alt: 'Macro view of charcoal and cream combed cotton jersey panels joined by a brass-gold lockstitch seam',
    microLabel: 'Lockstitch tension',
    microType: 'stitch' as const,
  },
  {
    number: '04',
    title: 'Sample Sign-Off & Export Packing',
    detail:
      'Buyer showroom reviews, AQL garment checks, metal detection, and export-carton packing align finished orders for dispatch.',
    image: '/assets/about-story/showroom-clean.webp',
    alt: 'Apparel sample showroom with neutral knitwear hanging rails and central buyer meeting table',
    microLabel: 'Export seal verified',
    microType: 'seal' as const,
  },
] as const;

function CardMicroAnimation({ type, active }: { type: (typeof CRAFT_CARDS)[number]['microType']; active: boolean }) {
  const animState = active ? 'running' : 'paused';

  if (type === 'plotter') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 18 L9 6 L15 11 L20 4" stroke="#c9a96e" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="9" cy="6" r="2.2" fill="#c9a96e" style={{ opacity: active ? 1 : 0.45 }} />
      </svg>
    );
  }
  if (type === 'rings') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="#c9a96e" strokeWidth="1.2" strokeDasharray="6 3" />
        <circle cx="12" cy="12" r="3.5" stroke="#55D2D2" strokeWidth="1.4" style={{ animationPlayState: animState }} />
      </svg>
    );
  }
  if (type === 'stitch') {
    return (
      <svg width="22" height="18" viewBox="0 0 28 18" fill="none" aria-hidden="true">
        <path d="M2 9 L8 3 L14 15 L20 3 L26 9" stroke="#c9a96e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="3" stroke="#c9a96e" strokeWidth="1.3" />
      <path d="M8 12 L11 15 L16 9" stroke="#c9a96e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChapterCraftDeck() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLLIElement | null>>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;

    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
      const ctx = gsap.context(() => {
        const cards = cardRefs.current.filter((c): c is HTMLLIElement => Boolean(c));
        const totalPeels = cards.length - 1;

        cards.forEach((card, i) => {
          gsap.set(card, {
            zIndex: cards.length - i,
            y: i * 12,
            scale: 1 - i * 0.035,
            opacity: 1,
            rotate: 0,
          });
        });

        const spine = section.querySelector<SVGPathElement>('[data-craft-thread]');
        if (spine) gsap.set(spine, { drawSVG: '0%' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: viewport,
            start: 'top top',
            end: '+=185%',
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.45,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const current = Math.min(cards.length - 1, Math.floor(self.progress * cards.length));
              setActiveCard(current);
            },
          },
        });

        pinTriggerRef.current = tl.scrollTrigger ?? null;

        if (spine) {
          tl.to(spine, { drawSVG: '100%', duration: totalPeels, ease: 'none' }, 0);
        }

        // Peel each top card up and away, bringing the underlying stack forward
        cards.slice(0, -1).forEach((card, idx) => {
          tl.to(
            card,
            {
              yPercent: -115,
              rotate: idx % 2 === 0 ? -4.5 : 4.5,
              opacity: 0,
              duration: 0.85,
              ease: 'power2.in',
            },
            idx
          );

          cards.slice(idx + 1).forEach((under, offset) => {
            tl.to(
              under,
              {
                y: offset * 12,
                scale: 1 - offset * 0.035,
                duration: 0.85,
                ease: 'power2.out',
              },
              idx
            );
          });
        });
      }, section);

      return () => {
        pinTriggerRef.current = null;
        ctx.revert();
      };
    });

    media.add('(prefers-reduced-motion: no-preference) and (max-width: 899px)', () => {
      const ctx = gsap.context(() => {
        const vSpine = section.querySelector<SVGPathElement>('[data-craft-thread]');
        if (vSpine) {
          gsap.fromTo(
            vSpine,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top 78%',
                end: 'bottom 45%',
                scrub: true,
              },
            }
          );
        }
      }, section);

      return () => ctx.revert();
    });

    return () => media.revert();
  }, []);

  const jumpToCard = (idx: number) => {
    setActiveCard(idx);
    const trigger = pinTriggerRef.current;
    if (trigger) {
      const progress = Math.min(0.95, idx / CRAFT_CARDS.length + 0.04);
      const y = trigger.start + (trigger.end - trigger.start) * progress;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="chapter-craft"
      data-chapter-idx="5"
      aria-labelledby="craft-heading"
      className={s.craftSection}
    >
      <div ref={viewportRef} className={s.craftViewport}>
        <div className={s.mobileSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
            <line x1="14" y1="0" x2="14" y2="400" stroke="rgba(138,108,62,0.2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path data-craft-thread d="M 14 0 L 14 400" fill="none" stroke="#8a6c3e" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className={s.desktopSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 1000 700" preserveAspectRatio="none">
            <line x1="500" y1="0" x2="500" y2="700" stroke="rgba(138,108,62,0.16)" strokeDasharray="5 5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path data-craft-thread d="M 500 0 L 500 700" fill="none" stroke="#8a6c3e" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <div className={s.craftDeckLayout}>
          <div>
            <p className={s.eyebrow} style={{ color: '#8a6c3e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              06 / The craft
            </p>
            <h2 id="craft-heading" className={`${s.displayHeading} mt-3 text-4xl sm:text-5xl lg:text-6xl`}>
              Precision in the cut. Calm on the floor.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#1e1d1a]/74">
              Scroll to peel back each stage of production — from CAD marker drafting and automated cutting to decoration, sewing, and export packing.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2" role="group" aria-label="Production craft stages">
              {CRAFT_CARDS.map((card, i) => (
                <button
                  key={card.number}
                  type="button"
                  onClick={() => jumpToCard(i)}
                  aria-pressed={activeCard === i}
                  className="rounded-lg border px-3 py-2.5 text-left transition-colors"
                  style={{
                    borderColor: activeCard === i ? '#8a6c3e' : 'rgba(30,29,26,0.15)',
                    backgroundColor: activeCard === i ? '#1e1d1a' : '#faf8f5',
                    color: activeCard === i ? '#f5f2ee' : '#1e1d1a',
                  }}
                >
                  <span className={s.monoMeta} style={{ color: activeCard === i ? '#c9a96e' : '#8a6c3e' }}>
                    {card.number}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold leading-snug">{card.title}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-5">
              <Link
                href="/manufacturing"
                className="inline-flex items-center gap-2 border-b border-[#8a6c3e] pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1e1d1a] hover:text-[#8a6c3e]"
              >
                Explore machinery <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link
                href="/quality"
                className="inline-flex items-center gap-2 border-b border-[#8a6c3e] pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1e1d1a] hover:text-[#8a6c3e]"
              >
                Quality protocols <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ol className={s.craftDeck} aria-label="Production stages deck">
            {CRAFT_CARDS.map((card, i) => (
              <li
                key={card.number}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={s.craftCard}
              >
                <div className={s.craftCardMedia} data-cursor="inspect">
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 899px) 100vw, 48vw"
                  />
                  <div className={s.craftMicroBadge}>
                    <CardMicroAnimation type={card.microType} active={activeCard === i} />
                    <span>{card.microLabel}</span>
                  </div>
                </div>
                <div className={s.craftCardBody}>
                  <p className={s.monoMeta} style={{ color: '#8a6c3e' }}>
                    Stage {card.number} / 04
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-[#1e1d1a]">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#1e1d1a]/74">{card.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

void DrawSVGPlugin;
