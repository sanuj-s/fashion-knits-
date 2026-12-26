'use client';

import Image from 'next/image';
import { ArrowUpRight, ChevronDown, FileCheck2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import styles from './QualityCredentials.module.css';

const CERTIFICATES = [
  {
    name: 'OEKO-TEX® STANDARD 100',
    kind: 'Product standard',
    period: 'Period ended 30 Nov 2026',
    entity: 'Fashion Knits · Printing Division',
    scope: 'Product Class I, Annex 6. The document covers specified commission printing on knitted and woven fabrics, with listed fibres and print methods.',
    preview: '/assets/certificates/previews/quality-oeko.webp',
    pdf: '/assets/certificates/oeko-tex-standard-100.pdf',
    logo: '/assets/certificates/logos/display/oekotex.png',
    theme: 'sage',
  },
  {
    name: 'WRAP Certificate of Compliance',
    kind: 'Facility certificate',
    period: '1 Jun 2026 – 1 Jun 2027',
    entity: 'Fashion Knits Branch · WRAP #9322',
    scope: 'Shed 29, Netaji Apparel Park. The document lists cutting, sewing, trimming, checking, ironing and packing at the named facility.',
    preview: '/assets/certificates/previews/quality-wrap.webp',
    pdf: '/assets/certificates/wrap-certificate-of-compliance.pdf',
    logo: '/assets/certificates/logos/display/wrap.png',
    theme: 'sand',
  },
] as const;

export function QualityCredentials() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="certificates" aria-labelledby="credentials-title" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}><FileCheck2 aria-hidden="true" /> Quality credentials</p>
            <h2 id="credentials-title">Certificates and records</h2>
          </div>
          <p className={styles.intro}>Explore the documents, the facilities and processes they cover, and their stated periods.</p>
        </header>

        <div className={styles.cards}>
          {CERTIFICATES.map((certificate, index) => (
            <motion.article
              key={certificate.name}
              className={styles.card}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.preview + ' ' + (certificate.theme === 'sage' ? styles.sage : styles.sand)}>
                <div className={styles.previewLabel}>
                  <span className={styles.logo}><Image src={certificate.logo} alt="" fill sizes="64px" /></span>
                  <span>{certificate.kind}</span>
                </div>
                <div className={styles.sheet + ' ' + (certificate.theme === 'sage' ? styles.portrait : styles.landscape)} aria-hidden="true">
                  <Image src={certificate.preview} alt="" fill sizes="220px" className={styles.previewImage} />
                </div>
              </div>
              <div className={styles.cardBody}>
                <p className={styles.period}>{certificate.period}</p>
                <h3>{certificate.name}</h3>
                <p className={styles.entity}>{certificate.entity}</p>
                <p className={styles.scope}>{certificate.scope}</p>
                <a className={styles.pdfLink} href={certificate.pdf} target="_blank" rel="noreferrer" aria-label={'Open ' + certificate.name + ' PDF in a new tab'}>
                  <span>View certificate</span><ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <div className={styles.monitoring}>
          <div className={styles.monitorIcon}><Image src="/assets/certificates/logos/display/amfori-bsci.png" alt="" fill sizes="120px" /></div>
          <div>
            <p className={styles.recordType}>Social monitoring record</p>
            <h3>amfori BSCI monitoring summary</h3>
            <p>A Fashion Knits Branch summary describes monitoring beginning 25 February 2025 at Netaji Apparel Park. Request a current summary for buyer review.</p>
          </div>
        </div>

        <p className={styles.note}>Document periods and scope apply to the named entity and processes. Confirm current status and product eligibility with the relevant programme.</p>

        <details className={styles.history}>
          <summary>
            <span><strong>Historical records</strong><small>GOTS, OCS and Disney FAMA</small></span>
            <span className={styles.expand}>Record notes <ChevronDown aria-hidden="true" /></span>
          </summary>
          <div className={styles.historyGrid}>
            <article>
              <p>Expired · 27 Sep 2026</p>
              <h3>GOTS Scope Certificate</h3>
              <div>Lists apparel and textile processes. Some processes may be subcontracted. Shipped goods require applicable transaction documentation.</div>
              <a href="/assets/certificates/gots-organic-textile.pdf" target="_blank" rel="noreferrer">Open record <ArrowUpRight aria-hidden="true" /></a>
            </article>
            <article>
              <p>Expired · 13 Oct 2026</p>
              <h3>OCS Scope Certificate</h3>
              <div>Lists textile processes and products. Goods claims require the applicable transaction documentation.</div>
              <a href="/assets/certificates/ocs-organic-content.pdf" target="_blank" rel="noreferrer">Open record <ArrowUpRight aria-hidden="true" /></a>
            </article>
            <article>
              <p>Historical · one year</p>
              <h3>Disney FAMA authorisation</h3>
              <div>Issued 4 November 2024 for the named facility and licensee Sun City. The stated term has ended.</div>
            </article>
          </div>
        </details>
      </div>
    </section>
  );
}
