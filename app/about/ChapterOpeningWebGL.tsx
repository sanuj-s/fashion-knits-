'use client';

import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { gsap } from './about-gsap';
import s from './about-opening.module.css';

export function ChapterOpeningWebGL({ preloaderDone }: { preloaderDone: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const photo = photoRef.current;
    if (!stage || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(photo, { scale: 1 }, {
        scale: 1.07,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, stage);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="chapter-opening"
      data-chapter-idx="0"
      aria-labelledby="opening-heading"
      className={s.hero}
      data-ready={preloaderDone}
    >
      <div ref={stageRef} className={s.stage}>

        <div className={s.copy}>
          <p className={s.eyebrow}><span aria-hidden="true" /> About Fashion Knits</p>
          <h1 id="opening-heading" className={s.title}>
            Apparel manufacturing for global brands.
          </h1>
          <p className={s.lead}>
            From Tiruppur to global markets, we bring knitted and woven apparel to life through integrated development, decoration and production.
          </p>
          <div className={s.actions}>
            <a href="#chapter-spark" className={s.primary}>
              Read our story <ArrowDown size={17} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <a href="#chapter-journey" className={s.secondary}>
              Explore facilities <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        </div>
        <figure className={s.visual}>
          <div ref={photoRef} className={s.photo}>
            <Image
              src="/assets/facilities/angeripalayam-hq-reference.webp"
              alt="Fashion Knits Head Office and Unit 2 in Angeripalayam, Tiruppur"
              fill
              priority
              sizes="100vw"
              className={s.image}
            />
          </div>
          <div className={s.imageShade} aria-hidden="true" />
          <figcaption className={s.imageCaption}>
            <span className={s.captionRule} aria-hidden="true" />
            <div>
              <p className={s.captionTitle}>Head Office &amp; Unit 2</p>
              <p className={s.captionLocation}>Angeripalayam, Tiruppur, India</p>
            </div>
          </figcaption>
        </figure>
      </div>

      <div className={s.metricsBand}>
        <dl className={s.metrics} aria-label="Company at a glance">
          <div className={s.metric}>
            <dt>Year established</dt>
            <dd>1990</dd>
          </div>
          <div className={s.metric}>
            <dt>Facilities in Tiruppur</dt>
            <dd>03</dd>
          </div>
          <div className={s.metric}>
            <dt>Workforce</dt>
            <dd>1,000+</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
