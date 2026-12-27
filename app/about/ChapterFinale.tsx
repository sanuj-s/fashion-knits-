'use client';

import Link from 'next/link';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { DrawSVGPlugin, gsap } from './about-gsap';
import { ABOUT_ROUTES, ABOUT_SITE_CONTACT } from './about-data';
import s from './about-cinema-story.module.css';

const CONTINUE_LINKS = [
  { label: 'Products', href: ABOUT_ROUTES.products },
  { label: 'Manufacturing', href: ABOUT_ROUTES.manufacturing },
  { label: 'Quality', href: ABOUT_ROUTES.quality },
  { label: 'Sustainability', href: ABOUT_ROUTES.sustainability },
  { label: 'Global Export', href: ABOUT_ROUTES.globalExport },
] as const;

export function ChapterFinale() {
  const sectionRef = useRef<HTMLElement>(null);
  const magneticBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const logoPaths = section.querySelectorAll<SVGGeometryElement>('[data-finale-draw]');
      if (!logoPaths.length) return;
      gsap.set(logoPaths, { drawSVG: '0%' });
      gsap.to(logoPaths, {
        drawSVG: '100%',
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'center 52%',
          scrub: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const handleMagneticMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = magneticBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.max(-18, Math.min(18, (e.clientX - (rect.left + rect.width / 2)) * 0.25));
    const dy = Math.max(-18, Math.min(18, (e.clientY - (rect.top + rect.height / 2)) * 0.25));
    gsap.to(el, { x: dx, y: dy, duration: 0.28, ease: 'power3.out' });
  };

  const handleMagneticLeave = () => {
    if (!magneticBtnRef.current) return;
    gsap.to(magneticBtnRef.current, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)' });
  };

  return (
    <section
      ref={sectionRef}
      id="chapter-finale"
      data-chapter-idx="8"
      aria-labelledby="finale-heading"
      className={s.finaleSection}
    >
      <div className={s.mobileSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 28 320" preserveAspectRatio="none">
          <path data-finale-draw d="M 14 0 L 14 260 C 14 286, 25 294, 14 304" fill="none" stroke="#c9a96e" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={s.desktopSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 1000 420" preserveAspectRatio="none">
          <path data-finale-draw d="M 500 0 L 500 220" fill="none" stroke="#c9a96e" strokeOpacity="0.6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <div className={s.finaleLayout}>
        <div>
          <p className={s.eyebrow} style={{ color: '#c9a96e' }}>
            <span className={s.eyebrowLine} aria-hidden="true" />
            09 / Finale · Next chapter
          </p>
          <h2 id="finale-heading" className={`${s.displayHeading} mt-3 text-4xl sm:text-5xl lg:text-6xl`}>
            Ready to stitch your next collection?
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#f5f2ee]/76">
            Send a garment reference, tech pack, fabric specification, or target volume — our Tiruppur team responds directly with sampling and production planning.
          </p>
          <div className="mt-6 flex flex-wrap gap-5 text-sm text-[#f5f2ee]/80">
            <a
              href={`tel:${ABOUT_SITE_CONTACT.phone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center gap-2 hover:text-[#c9a96e]"
            >
              <Phone size={15} aria-hidden="true" style={{ color: '#c9a96e' }} />
              {ABOUT_SITE_CONTACT.phone}
            </a>
            <a
              href={`mailto:${ABOUT_SITE_CONTACT.email}`}
              className="inline-flex items-center gap-2 hover:text-[#c9a96e]"
            >
              <Mail size={15} aria-hidden="true" style={{ color: '#c9a96e' }} />
              {ABOUT_SITE_CONTACT.email}
            </a>
          </div>
        </div>

        <div
          className={s.finaleCtaStage}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
        >
          {/* Thread forms the Fashion Knits orbital mark around the CTA */}
          <svg className={s.finaleLogoSvg} viewBox="0 0 360 300" fill="none" aria-hidden="true">
            <circle
              data-finale-draw
              cx="180"
              cy="150"
              r="98"
              stroke="#55D2D2"
              strokeOpacity="0.48"
              strokeWidth="1.4"
            />
            <ellipse
              data-finale-draw
              cx="180"
              cy="150"
              rx="156"
              ry="64"
              transform="rotate(-24 180 150)"
              stroke="#c9a96e"
              strokeWidth="2.1"
            />
            <ellipse
              data-finale-draw
              cx="180"
              cy="150"
              rx="142"
              ry="52"
              transform="rotate(-24 180 150)"
              stroke="rgba(245,242,238,0.28)"
              strokeDasharray="6 6"
              strokeWidth="1.1"
            />
          </svg>

          <div ref={magneticBtnRef} data-cursor="magnetic">
            <Link href="/get-a-quote" className={s.primaryBtn}>
              Start an enquiry <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Continue exploring Fashion Knits" className="relative z-10 mx-auto mt-14 max-w-[88rem] border-t border-[#f5f2ee]/15 pt-6">
        <p className={s.monoMeta} style={{ color: 'rgba(245,242,238,0.52)' }}>
          Continue exploring
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
          {CONTINUE_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#f5f2ee]/75 hover:text-[#c9a96e]"
              >
                {item.label} <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

void DrawSVGPlugin;
