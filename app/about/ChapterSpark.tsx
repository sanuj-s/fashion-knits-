'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { DrawSVGPlugin, gsap, SplitText } from './about-gsap';
import s from './about-cinema-story.module.css';

export function ChapterSpark() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const proseRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const portal = portalRef.current;
    const prose = proseRef.current;
    if (!section || !viewport || !portal || !prose) return;

    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      let wordSplit: SplitText | null = null;
      const isDesktop = window.innerWidth >= 900;

      const ctx = gsap.context(() => {
        wordSplit = SplitText.create(prose, { type: 'words' });
        gsap.set(wordSplit.words, { opacity: 0.46 });

        const thread = section.querySelector<SVGPathElement>('[data-spark-thread]');
        if (thread) gsap.set(thread, { drawSVG: '0%' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: viewport,
            start: isDesktop ? 'top top' : 'top 65%',
            end: isDesktop ? '+=135%' : 'bottom 45%',
            pin: isDesktop,
            pinSpacing: isDesktop,
            anticipatePin: isDesktop ? 1 : 0,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // Zoom cleanly from a single golden point into the yarn origin visual
        tl.fromTo(
          portal,
          { clipPath: 'circle(10% at 50% 50%)', scale: 0.92 },
          { clipPath: 'circle(78% at 50% 50%)', scale: 1, duration: 0.85, ease: 'power2.out' },
          0
        )
          .to(
            wordSplit.words,
            {
              opacity: 1,
              stagger: 0.025,
              duration: 0.25,
              ease: 'none',
            },
            0
          );

        if (thread) {
          tl.to(thread, { drawSVG: '100%', duration: 1, ease: 'none' }, 0);
        }
      }, section);

      return () => {
        wordSplit?.revert();
        ctx.revert();
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chapter-spark"
      data-chapter-idx="1"
      aria-labelledby="spark-heading"
      className={s.sparkSection}
    >
      <div ref={viewportRef} className={s.sparkViewport}>
        <div className={s.mobileSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 28 400" preserveAspectRatio="none">
            <line x1="14" y1="0" x2="14" y2="400" stroke="rgba(138,108,62,0.2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path
              data-spark-thread
              d="M 14 0 L 14 140 C 26 140, 26 175, 14 175 C 2 175, 2 145, 14 145 L 14 400"
              fill="none"
              stroke="#8a6c3e"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className={s.desktopSpine} aria-hidden="true">
          <svg className={s.spineSvg} viewBox="0 0 1000 600" preserveAspectRatio="none">
            <line x1="500" y1="0" x2="500" y2="600" stroke="rgba(138,108,62,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path
              data-spark-thread
              d="M 500 0 L 500 185 C 500 230, 445 240, 445 290 C 445 340, 555 340, 555 290 C 555 240, 500 250, 500 315 L 500 600"
              fill="none"
              stroke="#8a6c3e"
              strokeWidth="1.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className={s.sparkLayout}>
          <div>
            <p className={s.eyebrow} style={{ color: '#8a6c3e' }}>
              <span className={s.eyebrowLine} aria-hidden="true" />
              02 / The spark
            </p>
            <p className={s.sparkYear} aria-label="Established in 1990">
              1990
            </p>
            <h2 id="spark-heading" className={`${s.displayHeading} ${s.sparkHeading}`}>
              Where a single thread set the standard.
            </h2>
            <p ref={proseRef} className={s.sparkProse}>
              Since 1990, Fashion Knits has made knitted and woven garments in Tiruppur. Guided by the conviction &ldquo;We Design Your Dreams,&rdquo; the work grew around product understanding, consistent workmanship, and transparent communication with apparel buyers. [NEEDED: exact 1990 founding story &amp; first workshop milestone]
            </p>
          </div>

          <figure className="m-0">
            <div className={s.sparkPortal} data-cursor="inspect">
              <div className={s.sparkPinPoint} aria-hidden="true" />
              <div ref={portalRef} className={s.sparkPortalInner}>
                <Image
                  src="/assets/about-story/spark-yarn-origin.webp"
                  alt="Editorial macro study of combed ecru yarn moving from a wooden bobbin through a brass tension guide across knitting needles"
                  fill
                  loading="lazy"
                  sizes="(max-width: 899px) 100vw, 45vw"
                />
              </div>
            </div>
            <figcaption className={s.caption}>
              <span>Origin material study · Editorial still life</span>
              <span>[NEEDED: 1990 archival photo]</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

void DrawSVGPlugin;
