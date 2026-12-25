import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { GlobalHero } from './GlobalHero';
import { GlobalMarkets } from './GlobalMarkets';
import { GlobalReveal } from './GlobalReveal';
import { GlobalTradeDetails } from './GlobalTradeDetails';
import { ExportCapabilities } from './ExportCapabilities';
import { ExportStatusBand } from './ExportStatusBand';
import styles from './GlobalExperience.module.css';

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={[styles.eyebrow, light ? styles.eyebrowLight : ''].filter(Boolean).join(' ')}>
      <span aria-hidden="true" className={styles.eyebrowLine} />
      {children}
    </p>
  );
}

export function ExportClient() {
  return (
    <div className={styles.page}>
      <GlobalHero />
      <ExportStatusBand />
      <GlobalMarkets />
      <ExportCapabilities />
      <GlobalTradeDetails />

      <section aria-labelledby="global-cta-title" className={styles.finalCta}>
        <Image
          src="/assets/export/redesign/sea-freight.webp"
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className={styles.ctaImage}
          quality={82}
        />
        <div aria-hidden="true" className={styles.ctaShade} />
        <div className={[styles.container, styles.ctaContent].join(' ')}>
          <GlobalReveal>
            <Eyebrow light>Take business beyond borders</Eyebrow>
            <h2 id="global-cta-title" className={styles.ctaTitle}>
              YOUR NEXT MARKET <span>STARTS HERE.</span>
            </h2>
            <p className={styles.ctaCopy}>
              Every market opens a different conversation. Share the destination and order you have in mind, and our team can discuss what may be needed next.
            </p>
            <div className={styles.ctaActions}>
              <Link href="#contact" className={styles.buttonPrimary}>
                Contact Our Export Team <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="#export-capabilities" className={styles.buttonText}>
                Explore Our Capabilities <ArrowDownRight aria-hidden="true" />
              </Link>
            </div>
            <p className={styles.ctaFootnote}>
              Representative shipping image · shipment arrangements are confirmed order by order.
            </p>
          </GlobalReveal>
        </div>
      </section>
    </div>
  );
}
