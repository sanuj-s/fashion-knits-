'use client';

import Image from 'next/image';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { gsap } from './about-gsap';
import { MD_FULL_NAME, MD_NOTE, PUBLIC_APPOINTMENTS } from './leadership-content';
import s from './about-cinema-story.module.css';

export function ChapterPeople() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitCardRef = useRef<HTMLDivElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const filterId = useId().replace(/:/g, '');

  useEffect(() => {
    const section = sectionRef.current;
    const wrap = portraitWrapRef.current;
    const card = portraitCardRef.current;
    if (!section || !wrap || !card) return;

    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Masked portrait reveal
        gsap.fromTo(
          card,
          { clipPath: 'inset(100% 0% 0% 0% round 1rem)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 1rem)',
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }, section);

      return () => ctx.revert();
    });

    return () => media.revert();
  }, []);

  const handleTiltMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = portraitCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    card.style.transform = `perspective(1100px) rotateY(${nx * 10}deg) rotateX(${-ny * 10}deg)`;
  };

  const handleLiquidEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (displacementRef.current) {
      gsap.fromTo(
        displacementRef.current,
        { attr: { scale: e.pointerType === 'touch' ? 14 : 22 } },
        { attr: { scale: 0 }, duration: 0.7, ease: 'power2.out' }
      );
    }
  };

  const handleTiltLeave = () => {
    if (portraitCardRef.current) {
      portraitCardRef.current.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg)';
    }
  };

  return (
    <section
      ref={sectionRef}
      id="chapter-people"
      data-chapter-idx="6"
      aria-labelledby="people-heading"
      className={`${s.chapterSection} ${s.peopleSection}`}
    >
      {/* Inline SVG liquid displacement filter */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id={`liquid-${filterId}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.024" numOctaves="2" result="noise" />
            <feDisplacementMap ref={displacementRef} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <div className={s.mobileSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
          <line x1="14" y1="0" x2="14" y2="400" stroke="rgba(201,169,110,0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M 14 0 C 8 120, 20 260, 14 400" fill="none" stroke="#c9a96e" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={s.desktopSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 1000 700" preserveAspectRatio="none">
          <line x1="500" y1="0" x2="500" y2="700" stroke="rgba(201,169,110,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M 500 0 L 500 320 C 460 400, 540 500, 500 580 L 500 700" fill="none" stroke="#c9a96e" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M 500 320 C 540 400, 460 500, 500 580" fill="none" stroke="rgba(245,242,238,0.38)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <div className={s.inner}>
        <div className={s.peopleLayout}>
          <div ref={portraitWrapRef} className={s.portraitStage} data-cursor="inspect">
            <div
              ref={portraitCardRef}
              className={s.portraitCard}
              onPointerEnter={handleLiquidEnter}
              onPointerMove={handleTiltMove}
              onPointerLeave={handleTiltLeave}
            >
              <Image
                src="/assets/images/leadership/ramu-raj-enhanced.jpeg"
                alt={`${MD_FULL_NAME}, Managing Director of Fashion Knits`}
                fill
                loading="lazy"
                sizes="(max-width: 899px) 85vw, 32vw"
                style={{ filter: `url(#liquid-${filterId})` }}
              />
            </div>
            <p className={s.caption + ' ' + s.captionDark}>
              <span>{MD_FULL_NAME}</span>
              <span>Managing Director · Tilt &amp; liquid study</span>
            </p>
          </div>

          <div>
            <p className={s.eyebrow} style={{ color: '#c9a96e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              07 / The people behind it
            </p>
            <h2 id="people-heading" className={`${s.displayHeading} mt-3 text-4xl sm:text-5xl lg:text-6xl`}>
              {MD_FULL_NAME}
            </h2>
            <p className={`${s.monoMeta} mt-2`} style={{ color: '#c9a96e' }}>
              Managing Director · Fashion Knits
            </p>

            <div className="mt-5 grid gap-4 text-base leading-relaxed text-[#f5f2ee]/76">
              {MD_NOTE.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-7 border-t border-[#f5f2ee]/15" aria-label="Industry roles and appointments">
              {PUBLIC_APPOINTMENTS.map((item) => (
                <details key={item.number} className="border-b border-[#f5f2ee]/15 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 text-sm font-medium text-[#faf8f5]">
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#c9a96e]">{item.number}</span>
                      <span>
                        {item.role} · {item.organization}
                      </span>
                    </span>
                    <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[#c9a96e]" />
                  </summary>
                  <p className="mt-2 pl-7 text-xs leading-relaxed text-[#f5f2ee]/70">
                    {item.organizationContext}{' '}
                    <a
                      href={item.appointmentSource}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#c9a96e] underline underline-offset-4"
                    >
                      Source <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  </p>
                </details>
              ))}
            </div>

            <div className={`${s.neededSlot} mt-6`}>
              <p className={s.monoMeta} style={{ color: '#c9a96e' }}>
                Additional Leadership &amp; Department Heads · [NEEDED]
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#f5f2ee]/72">
                Add verified names, titles, and studio portraits for merchandising, sampling, production, and quality leads as soon as available.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-6 overflow-hidden rounded-2xl border border-[#f5f2ee]/15 bg-[#121110] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl lg:col-span-6" data-cursor="inspect">
            <Image
              src="/assets/about-story/sewing-floor-clean.webp"
              alt="Garment workers operating sewing lines along the bright central aisle at Fashion Knits"
              fill
              loading="lazy"
              sizes="(max-width: 899px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 lg:pl-6">
            <p className={s.monoMeta} style={{ color: '#c9a96e' }}>
              Workforce behind production
            </p>
            <p className="mt-2 font-serif text-5xl text-[#c9a96e] sm:text-6xl">1,000+</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#faf8f5]">
              One thousand hands. One shared standard.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#f5f2ee]/74">
              Behind Fashion Knits&apos; garment operations is a wider workforce of operators, staff, executives, and supporting personnel backed by hostel accommodation, catering, and transport facilities.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
