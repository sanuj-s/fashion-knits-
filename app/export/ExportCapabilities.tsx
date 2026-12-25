'use client';

import Image from 'next/image';
import { ArrowUpRight, PackageCheck, Ship, UsersRound } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import styles from './ExportCapabilities.module.css';

const CAPABILITIES = [
  {
    title: 'Order Coordination',
    copy: 'Align order details, production plans and timelines.',
    Icon: PackageCheck,
  },
  {
    title: 'Cross-Team Communication',
    copy: 'Connect merchandising, production, quality and logistics.',
    Icon: UsersRound,
  },
  {
    title: 'Shipment Readiness',
    copy: 'Prepare documentation, packing and dispatch.',
    Icon: Ship,
  },
];

export function ExportCapabilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="export-capabilities"
      aria-labelledby="export-capabilities-title"
      className={styles.section}
    >
      <div className={styles.scene} aria-hidden="true">
        <Image
          src="/assets/export/redesign/container-port-golden-hour.webp"
          alt=""
          fill
          sizes="100vw"
          className={styles.sceneImage}
          quality={82}
        />
        <div className={styles.sceneShade} />

        <span className={styles.sceneNote}>Illustrative coordination · arrangements confirmed per order</span>
      </div>

      <svg className={styles.curveDefinitions} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="fkExportCapabilitiesCurve" clipPathUnits="objectBoundingBox">
            <path d="M 0 0 H 0.70 C 0.705 0.06 0.704 0.12 0.70 0.22 C 0.694 0.38 0.675 0.55 0.66 0.68 C 0.646 0.81 0.63 0.93 0.61 1 H 0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className={styles.paperPanel}>
        <motion.div
          className={styles.copyBlock}
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: reduceMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className={styles.eyebrow}>
            <span aria-hidden="true" />
            <span>02&nbsp; / &nbsp;Export capabilities</span>
          </p>

          <h2 id="export-capabilities-title" className={styles.headline}>
            <span>A dedicated export team</span>
            <span>that keeps</span>
            <em>global orders moving</em>
          </h2>

          <p className={styles.intro}>
            From order planning to final dispatch, our export coordination brings together people, processes and documentation to support international order fulfilment.
          </p>

          <div className={styles.capabilityChoices} role="group" aria-label="Export capabilities">
            {CAPABILITIES.map(({ title, copy, Icon }, index) => (
              <button
                type="button"
                key={title}
                aria-pressed={activeIndex === index}
                className={`${styles.capabilityChoice} ${activeIndex === index ? styles.capabilityChoiceActive : ''}`}
                onClick={() => setActiveIndex(index)}
              >
                <span className={styles.choiceTop}>
                  <Icon aria-hidden="true" strokeWidth={1.55} />
                </span>
                <span className={styles.choiceTitle}>{title}</span>
                <span className={styles.choiceCopy}>{copy}</span>
                <ArrowUpRight aria-hidden="true" className={styles.choiceArrow} />
              </button>
            ))}
          </div>

          <div className={styles.choicePagination} aria-hidden="true">
            {CAPABILITIES.map(({ title }, index) => (
              <span className={activeIndex === index ? styles.choiceDotActive : ''} key={title} />
            ))}
          </div>

        </motion.div>
      </div>
    </section>
  );
}
