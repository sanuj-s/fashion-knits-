'use client';

import Image from 'next/image';
import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/animations';
import s from './cinematic.module.css';

const chapters = [
  {
    number: '01',
    label: 'The workplace',
    title: 'A home for the work.',
    body: 'Our Tiruppur facilities bring office coordination and garment production together. The head office and Unit 2 are in Angeripalayam, with Unit 1 at Netaji Apparel Park.',
    image: '/assets/about-cinema/head-office.webp',
    alt: 'Fashion Knits head office building in Angeripalayam',
    caption: 'Head Office & Unit 2 · Angeripalayam',
    href: '#locations',
    link: 'Explore our locations',
  },
  {
    number: '02',
    label: 'The manufacturing unit',
    title: 'A base for production.',
    body: 'Unit 1 is located at Netaji Apparel Park in Tiruppur. The facility is part of the company’s network of garment-making locations.',
    image: '/assets/about-cinema/netaji-factory.webp',
    alt: 'Exterior of the Fashion Knits unit at Netaji Apparel Park',
    caption: 'Unit 1 · Netaji Apparel Park',
    href: '#locations',
    link: 'View facility locations',
  },
  {
    number: '03',
    label: 'The production floor',
    title: 'From pattern to finishing.',
    body: 'Cutting, sewing, printing, embroidery and finishing form the production route. Each garment follows the construction and finishing requirements agreed with the buyer.',
    image: '/assets/about-cinema/production-study.webp',
    alt: 'Operators working along rows of sewing machines on the garment production floor',
    caption: 'Illustrative scene · Garment production',
    href: '/manufacturing',
    link: 'Explore manufacturing',
  },
  {
    number: '04',
    label: 'The sample room',
    title: 'Where ideas take shape.',
    body: 'Samples give buyers and our team a starting point for discussing fit, fabric, construction and finishing before a production programme is confirmed.',
    image: '/assets/about-cinema/showroom-study.webp',
    alt: 'Sample showroom and meeting space with garment rails and a conference table',
    caption: 'Illustrative scene · Sample showroom',
    href: '/get-a-quote',
    link: 'Discuss a product brief',
  },
];

export function AboutCinemaMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        const hero = root.current?.querySelector('[data-cinema-hero]');
        const heroImage = hero?.querySelector('[data-hero-image]');
        const words = hero?.querySelectorAll('[data-hero-word]');
        if (hero && heroImage) {
          gsap.to(heroImage, {
            scale: 1.12,
            yPercent: 9,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
          });
        }
        if (words?.length && window.scrollY < 40) {
          gsap.from(words, { yPercent: 105, duration: 1, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' });
        }
        root.current?.querySelectorAll<HTMLElement>('[data-cinema-chapter]').forEach((chapter) => {
          const image = chapter.querySelector('[data-chapter-image]');
          const mask = chapter.querySelector('[data-chapter-mask]');
          const progress = chapter.querySelector('[data-chapter-progress]');
          if (image) {
            gsap.fromTo(image, { scale: 1.06, yPercent: -2 }, {
              scale: 1.14, yPercent: 2, ease: 'none',
              scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          }
          if (mask) {
            gsap.fromTo(mask, { clipPath: 'inset(0 0 8% 0)' }, {
              clipPath: 'inset(0 0 0% 0)', ease: 'none',
              scrollTrigger: { trigger: chapter, start: 'top 95%', end: 'top 35%', scrub: true },
            });
          }
          if (progress) {
            gsap.fromTo(progress, { scaleX: 0 }, {
              scaleX: 1, ease: 'none',
              scrollTrigger: { trigger: chapter, start: 'top 75%', end: 'bottom 25%', scrub: true },
            });
          }
        });
      }, root);
      return () => context.revert();
    });
    return () => media.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}

export function AboutCinematicHero() {
  return (
    <section id="hero" className={s.hero} data-cinema-hero aria-labelledby="about-cinema-title">
      <div className={s.heroPhoto} data-hero-image>
        <Image src="/assets/about-cinema/exterior-study.webp" alt="Illustrative exterior of a textile manufacturing building" fill priority sizes="100vw" className={s.photo} />
      </div>
      <div className={s.heroShade} aria-hidden="true" />
      <div className={s.heroContent}>
        <nav className={s.breadcrumb} aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">About</span>
        </nav>
        <div className={s.heroCopy}>
          <p className={s.eyebrow}><span className={s.rule} /> Fashion Knits · Tiruppur</p>
          <h1 id="about-cinema-title" className={s.heroTitle}>
            <span className={s.wordClip}><span data-hero-word>A thread through</span></span>
            <span className={s.wordClip}><em data-hero-word>time.</em></span>
          </h1>
          <p className={s.heroIntro}>Since 1990, we’ve made knitted and woven garments for apparel brands from our base in Tiruppur, India.</p>
          <a className={s.heroLink} href="#film-story">Discover our story <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
        <div className={s.heroFoot}>
          <span>01 / Company story</span>
          <span>Illustrative exterior · Tiruppur story</span>
        </div>
      </div>
    </section>
  );
}

export function AboutCinematicChapters() {
  return (
    <section id="film-story" className={s.chapters} aria-labelledby="chapter-heading">
      <header className={s.chapterIntro}>
        <p className={s.eyebrow}><span className={s.rule} /> The company in focus</p>
        <h2 id="chapter-heading">A closer look at <em>Fashion Knits.</em></h2>
        <p>Follow the work from our workplace to the production floor and sample room.</p>
      </header>
      {chapters.map((chapter, index) => (
        <article key={chapter.number} className={s.chapter} data-cinema-chapter>
          <figure className={s.chapterVisual}>
            <div className={s.chapterMask} data-chapter-mask>
              <div className={s.chapterPhoto} data-chapter-image>
                <Image src={chapter.image} alt={chapter.alt} fill sizes="(max-width: 900px) 100vw, 60vw" className={s.photo} />
              </div>
            </div>
            <figcaption className={s.photoCaption}>{chapter.caption}</figcaption>
          </figure>
          <div className={s.chapterCopy}>
            <p className={s.chapterIndex}><span>{chapter.number}</span> / {chapter.label}</p>
            <h3>{chapter.title}</h3>
            <p className={s.chapterBody}>{chapter.body}</p>
            <a href={chapter.href} className={s.chapterLink}>{chapter.link} <ArrowRight size={16} aria-hidden="true" /></a>
            <div className={s.progressTrack} aria-hidden="true"><span data-chapter-progress /></div>
            <span className={s.chapterCount} aria-hidden="true">{String(index + 1).padStart(2, '0')} / 04</span>
          </div>
        </article>
      ))}
    </section>
  );
}
