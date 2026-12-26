'use client';

import Image from 'next/image';
import localFont from 'next/font/local';
import { ArrowRight, ChevronDown, PackageCheck, Ship, UsersRound } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import styles from './ExportCapabilities.module.css';

const editorialFont = localFont({
  src: './fonts/Newsreader-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
});

const CAPABILITIES = [
  {
    title: 'Order coordination',
    copy: 'Order details and production timing',
    Icon: PackageCheck,
    details: [
      ['Define the order', 'Review garment styles, fabric specifications, colourways and quantities by size.'],
      ['Plan approvals', 'Identify sample and specification approvals needed before bulk production.'],
      ['Set milestones', 'Discuss material availability, production timing and the requested dispatch date.'],
      ['Confirm terms', 'Agree minimum quantities, payment terms and delivery responsibilities in the quotation.'],
    ],
    buyerInput: 'Share your tech pack, size breakdown, quantities and target delivery date.',
    link: 'Discuss your order',
    href: '#contact',
  },
  {
    title: 'Cross-team communication',
    copy: 'Merchandising, production and quality',
    Icon: UsersRound,
    details: [
      ['Merchandising', 'Consolidate buyer comments, specifications and changes for the production discussion.'],
      ['Production', 'Clarify style requirements, material needs and the sequence of planned work.'],
      ['Quality', 'Review inspection expectations and how feedback or corrections will be communicated.'],
    ],
    buyerInput: 'Share approved samples, measurement tolerances and inspection requirements.',
    link: 'Discuss your requirements',
    href: '#contact',
  },
  {
    title: 'Shipment readiness',
    copy: 'Packing, documents and dispatch',
    Icon: Ship,
    details: [
      ['Packing checks', 'Review carton quantities, size and colour assortments, labels and buyer shipping marks.'],
      ['Commercial records', 'Match the commercial invoice and packing list to the agreed goods and quantities.'],
      ['Dispatch handoff', 'Confirm shipping instructions and who arranges transport under the agreed delivery terms.'],
    ],
    buyerInput: 'Share the destination, shipping marks, packing instructions and agreed delivery terms.',
    link: 'Explore export documents',
    href: '#export-documentation',
  },
] as const;

export function ExportCapabilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const id = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = CAPABILITIES[activeIndex];

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % CAPABILITIES.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index + CAPABILITIES.length - 1) % CAPABILITIES.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = CAPABILITIES.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveIndex(next);
    tabs.current[next]?.focus();
  }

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
          sizes="(max-width: 980px) 92vw, 85vw"
          className={styles.sceneImage}
          quality={90}
        />
        <span className={styles.sceneNote}>Representative port image</span>
      </div>

      <div className={styles.paperPanel}>
        <motion.div
          className={styles.copyBlock}
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className={styles.eyebrow}>
            <span aria-hidden="true" />
            Export capabilities
          </p>

          <h2 id="export-capabilities-title" className={`${styles.headline} ${editorialFont.className}`}>
            <span>Export coordination,</span> <span>from order to dispatch.</span>
          </h2>

          <p className={styles.intro}>
            Explore the decisions that shape an export order, from specifications and approvals to packing and shipment handoff.
          </p>

          <div className={styles.capabilityChoices} role="tablist" aria-label="Export capabilities">
            {CAPABILITIES.map(({ title, copy, Icon }, index) => (
              <button
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-selected={activeIndex === index}
                aria-controls={`${id}-panel`}
                tabIndex={activeIndex === index ? 0 : -1}
                ref={(element) => { tabs.current[index] = element; }}
                key={title}
                className={`${styles.capabilityChoice} ${activeIndex === index ? styles.capabilityChoiceActive : ''}`}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <Icon aria-hidden="true" className={styles.choiceIcon} strokeWidth={1.5} />
                <span className={styles.choiceTitle}>{title}</span>
                <span className={styles.choiceCopy}>{copy}</span>
                <ChevronDown aria-hidden="true" className={styles.choiceArrow} />
              </button>
            ))}
          </div>

          <div
            className={styles.detailPanel}
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${activeIndex}`}
            tabIndex={0}
          >
            <motion.div
              key={active.title}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
            >
              <p className={styles.detailLabel}>Inside the process</p>
              <ul className={styles.detailList}>
                {active.details.map(([label, detail]) => (
                  <li key={label}>
                    <strong>{label}</strong>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              <p className={styles.buyerInput}>
                <strong>For your enquiry</strong>
                <span>{active.buyerInput}</span>
              </p>
              <a
                className={styles.detailLink}
                href={active.href}
                onClick={() => {
                  if (active.href === '#export-documentation') {
                    window.dispatchEvent(new Event('export-status:open-documents'));
                  }
                }}
              >
                {active.link} <ArrowRight aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </motion.div>
      </div>


    </section>
  );
}
