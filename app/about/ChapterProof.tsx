'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CUSTOMER_BRANDS } from '@/src/data/company-content';
import generatedBrands from '@/src/data/brands.generated.json';
import { getLogoSize } from '@/src/lib/brand-logo-size';
import { gsap, ScrollTrigger } from './about-gsap';
import s from './about-cinema-story.module.css';

const STATS = [
  { target: 1990, prefix: '', suffix: '', label: 'Established', note: 'Tiruppur, India', pad: 4 },
  { target: 3, prefix: '', suffix: '', label: 'Tiruppur Units', note: 'HQ & Unit 2 · Unit 1 · Unit 3', pad: 2 },
  { target: 1000, prefix: '', suffix: '+', label: 'Workforce', note: 'Operators, staff & support', pad: 1 },
  { target: 200, prefix: '', suffix: ' kWp', label: 'Rooftop Solar', note: 'Netaji Apparel Park unit', pad: 1 },
  { target: 125000, prefix: '~', suffix: '', label: 'Trees Planted', note: 'Vanathukkul Tiruppur (2 yrs)', pad: 1 },
] as const;

const COMPLIANCE_RECORDS = [
  {
    tag: 'Facility compliance',
    title: 'WRAP #9322',
    body: 'Valid 1 Jun 2026 – 1 Jun 2027 at Shed 29, Netaji Apparel Park (cutting, sewing, trimming, checking, ironing, packing).',
  },
  {
    tag: 'Social monitoring',
    title: 'amfori BSCI Summary',
    body: 'Monitoring initiated Feb 2025 for Fashion Knits Branch at Netaji Apparel Park; full report available on buyer request.',
  },
  {
    tag: 'Export & textile scope',
    title: 'OEKO-TEX® & Export Status',
    body: 'OEKO-TEX #2011149 Printing Division scope listed; Two-Star Export House & GOTS/OCS renewals marked [NEEDED] for current confirmation.',
  },
] as const;

const brandMeta = new Map(generatedBrands.map((b) => [b.slug, b]));
const brandItems = CUSTOMER_BRANDS.flatMap((brand) => {
  const meta = brandMeta.get(brand.slug);
  return meta ? [{ ...brand, ...meta }] : [];
});
const rowA = brandItems.filter((_, i) => i % 2 === 0);
const rowB = brandItems.filter((_, i) => i % 2 === 1);

export function ChapterProof() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowARef = useRef<HTMLDivElement>(null);
  const rowBRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<number[]>(STATS.map((st) => st.target));
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Counting stats + velocity-boosted logo marquee
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // One-shot stat count-up
      ScrollTrigger.create({
        trigger: section,
        start: 'top 78%',
        once: true,
        onEnter: () => {
          STATS.forEach((item, idx) => {
            const obj = { val: 0 };
            gsap.to(obj, {
              val: item.target,
              duration: 0.85,
              ease: 'power2.out',
              onUpdate: () => {
                setCounts((prev) => {
                  const next = [...prev];
                  next[idx] = Math.round(obj.val);
                  return next;
                });
              },
            });
          });
        },
      });
    }, section);

    // Velocity-linked horizontal marquee using GSAP ticker
    let xA = 0;
    let xB = -50;
    let inView = false;
    let scrollBoost = 0;

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        scrollBoost = Math.min(3.5, Math.abs(self.getVelocity()) / 750);
      },
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(section);

    const tick = (_: number, deltaMs: number) => {
      if (!inView || pausedRef.current) return;
      const dt = Math.min(deltaMs, 48) / 1000;
      scrollBoost *= 0.92;
      const hoverFactor = hoveredRef.current ? 0.25 : 1;
      const rate = (2.1 + scrollBoost * 4.2) * hoverFactor;

      xA = (xA - rate * dt) % 50;
      xB = xB + rate * 0.85 * dt;
      if (xB > 0) xB = (xB % 50) - 50;

      if (rowARef.current) rowARef.current.style.transform = `translate3d(${xA}%, 0, 0)`;
      if (rowBRef.current) rowBRef.current.style.transform = `translate3d(${xB}%, 0, 0)`;
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      st.kill();
      ctx.revert();
    };
  }, []);

  const renderLogoChip = (item: (typeof brandItems)[number], keyPrefix: string) => {
    const size = getLogoSize(item.aspect, false);
    return (
      <div key={`${keyPrefix}-${item.slug}`} className={s.logoChip}>
        <Image
          src={`/brands/_processed/${item.slug}.color.webp`}
          alt={item.name}
          width={item.w}
          height={item.h}
          unoptimized
          style={{ width: Math.min(size.width, 110), height: 'auto' }}
        />
        <span className="font-mono text-[9px] uppercase tracking-wider text-[#1e1d1a]/62">{item.name}</span>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="chapter-proof"
      data-chapter-idx="7"
      aria-labelledby="proof-heading"
      className={`${s.chapterSection} ${s.proofSection}`}
    >
      <div className={s.mobileSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
          <path d="M 14 0 L 14 400" fill="none" stroke="#8a6c3e" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className={s.desktopSpine} aria-hidden="true">
        <svg className={s.spineSvg} viewBox="0 0 1000 600" preserveAspectRatio="none">
          <line x1="500" y1="0" x2="500" y2="600" stroke="rgba(138,108,62,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <div className={s.inner}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className={s.eyebrow} style={{ color: '#8a6c3e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              08 / Proof &amp; credentials
            </p>
            <h2 id="proof-heading" className={`${s.displayHeading} mt-3 text-4xl sm:text-5xl lg:text-6xl`}>
              Built over three decades. Audited in the open.
            </h2>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link
              href="/quality#certificates"
              className="inline-flex items-center gap-1.5 border-b border-[#8a6c3e] pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1e1d1a] hover:text-[#8a6c3e]"
            >
              Certificate archive <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link
              href="/export"
              className="inline-flex items-center gap-1.5 border-b border-[#8a6c3e] pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1e1d1a] hover:text-[#8a6c3e]"
            >
              Export readiness <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ul className={s.statGrid} aria-label="Verified company numbers">
          {STATS.map((item, idx) => {
            const val = counts[idx];
            const formatted =
              item.pad > 1 ? String(val).padStart(item.pad, '0') : val.toLocaleString('en-US');
            return (
              <li key={item.label} className={s.statBox}>
                <p className={s.statNum}>
                  {item.prefix}
                  {formatted}
                  {item.suffix}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#1e1d1a]">{item.label}</p>
                <p className="mt-0.5 text-xs text-[#1e1d1a]/65">{item.note}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {COMPLIANCE_RECORDS.map((rec) => (
            <article key={rec.title} className="rounded-xl border border-[#1e1d1a]/12 bg-[#faf8f5] p-5">
              <p className={s.monoMeta} style={{ color: '#8a6c3e' }}>
                {rec.tag}
              </p>
              <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{rec.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1e1d1a]/74">{rec.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className={s.monoMeta} style={{ color: '#8a6c3e' }}>
              Brand roster from company profile · {brandItems.length} brands
            </p>
            <p className="mt-1 text-xs text-[#1e1d1a]/70">
              Marquee accelerates with scroll speed. Display approval &amp; current programme scope remain [NEEDED].
            </p>
          </div>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#1e1d1a]/25 bg-white px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1e1d1a]"
            >
              {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
              <span>{paused ? 'Play brands' : 'Pause brands'}</span>
            </button>
          )}
        </div>

        {reduced ? (
          <div className={s.reducedMarqueeGrid} aria-label="Apparel brands">
            {brandItems.map((b) => renderLogoChip(b, 'static'))}
          </div>
        ) : (
          <div
            className={s.marqueeViewport}
            onPointerEnter={() => {
              hoveredRef.current = true;
            }}
            onPointerLeave={() => {
              hoveredRef.current = false;
            }}
            aria-label="Apparel brands scrolling marquee"
          >
            <div ref={rowARef} className={s.marqueeRow}>
              {rowA.map((b) => renderLogoChip(b, 'a1'))}
              {rowA.map((b) => renderLogoChip(b, 'a2'))}
            </div>
            <div ref={rowBRef} className={s.marqueeRow}>
              {rowB.map((b) => renderLogoChip(b, 'b1'))}
              {rowB.map((b) => renderLogoChip(b, 'b2'))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
