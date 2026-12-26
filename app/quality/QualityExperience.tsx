'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ClipboardCheck, FlaskConical, Layers3 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { QualityCredentials } from './QualityCredentials';
import { GARMENT_DETAILS, IMPROVEMENT_STEPS, QUALITY_INPUTS, QUALITY_JOURNEY, TEST_TOPICS } from './quality-experience-data';
import styles from './QualityExperience.module.css';

const JOURNEY_IMAGES = [
  { src: '/assets/images/quality_process.webp', alt: 'Illustrative product development discussion around garment samples' },
  { src: '/assets/images/quality-hero-inspection.webp', alt: 'Illustrative close view of a knit garment being inspected' },
  { src: '/assets/images/process-quality-control.webp', alt: 'Illustrative garment inspection at a production workstation' },
  { src: '/assets/images/process-export-packing.webp', alt: 'Illustrative packing of finished garments into cartons' },
];

const TOPIC_VISUALS = {
  checks: [
    { file: 'measurement', alt: '3D illustration of a fabric sample with a measuring ruler' },
    { file: 'seams', alt: '3D illustration of stitched fabric and a thread spool' },
    { file: 'fabric', alt: '3D illustration of layered textile samples' },
    { file: 'shade', alt: '3D illustration of a fan of colour swatches' },
    { file: 'finishing', alt: '3D illustration of folded knitwear with a presentation tag' },
    { file: 'labels', alt: '3D illustration of a garment label and hangtag on fabric' },
    { file: 'packing', alt: '3D illustration of a sealed shipping carton with a tag' },
  ],
  tests: [
    { file: 'stability', alt: '3D illustration of a marked fabric sample and ruler' },
    { file: 'colourfastness', alt: '3D illustration of contrasting textile samples for colour comparison' },
    { file: 'composition', alt: '3D illustration of yarn spools and a fabric sample' },
    { file: 'abrasion', alt: '3D illustration of a circular abrasion fixture on fabric' },
    { file: 'substances', alt: '3D illustration of fabric samples and laboratory vials' },
  ],
} as const;

const CONTROLS = [
  { value: '4-point', label: 'Fabric inspection', detail: 'The listed four point system identifies and grades visible fabric defects before cutting.', Icon: Layers3 },
  { value: 'AQL 1.5', label: 'Final inspection reference', detail: 'The company profile lists AQL 1.5 for final inspection. Confirm the sampling plan and acceptance criteria for each order.', Icon: ClipboardCheck },
  { value: 'In-house lab', label: 'Material testing', detail: 'The listed lab covers colourfastness, shrinkage and physical attributes. Confirm the methods required for your programme.', Icon: FlaskConical },
];

function Enter({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function SectionHeading({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <Enter className={styles.heading}>
      <div><p className={styles.eyebrow}><span />{label}</p><h2>{title}</h2></div>
      <p className={styles.headingCopy}>{description}</p>
    </Enter>
  );
}

export function QualityExperience() {
  const [mode, setMode] = useState<'checks' | 'tests'>('checks');
  const [selected, setSelected] = useState(0);
  const reduce = useReducedMotion();
  const items = mode === 'checks'
    ? GARMENT_DETAILS.map((item) => ({ title: item.title, description: item.what, reason: item.why, reference: item.agree, Icon: item.icon }))
    : TEST_TOPICS.map((item) => ({ title: item.title, description: item.description, reason: '', reference: item.reference, Icon: FlaskConical }));
  const active = items[selected];
  const ActiveIcon = active.Icon;

  return (
    <>
      <section id="quality-approach" className={styles.controlsSection} aria-label="Quality assurance controls">
        <div className={styles.container}>
          <SectionHeading label="Quality assurance" title="Quality on the production floor" description="Explore the inspection and testing capabilities described in the Fashion Knits company profile." />
          <div className={styles.controls}>
            {CONTROLS.map(({ value, label, detail, Icon }, index) => (
              <Enter key={label} delay={index * 0.07} className={styles.control}>
                <Icon aria-hidden="true" />
                <p className={styles.controlValue}>{value}</p>
                <h3>{label}</h3>
                <p>{detail}</p>
              </Enter>
            ))}
          </div>
        </div>
      </section>

      <section id="quality-journey" className={styles.lightSection} aria-label="Quality journey">
        <div className={styles.container}>
          <SectionHeading label="Production journey" title="Quality through each stage" description="The references and checks to agree as a style moves from development to finished garments." />
          <div className={styles.journeyGrid}>
            {QUALITY_JOURNEY.map((stage, index) => (
              <Enter key={stage.title} delay={index * 0.06} className={styles.journeyCard}>
                <div className={styles.journeyImage}>
                  <Image src={JOURNEY_IMAGES[index].src} alt={JOURNEY_IMAGES[index].alt} fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 23vw" />
                  <span className={styles.stageNumber}>0{index + 1}</span>
                </div>
                <h3>{stage.title}</h3>
                <p>{stage.description}</p>
              </Enter>
            ))}
          </div>
          <p className={styles.caption}>The journey is a planning guide. Timing and responsibility for individual checks are agreed for each order. Images illustrate the process.</p>
        </div>
      </section>

      <section className={styles.briefSection} aria-label="Buyer specification">
        <div className={styles.container + ' ' + styles.briefLayout}>
          <Enter className={styles.briefVisual}>
            <Image src="/assets/images/quality-hero-garment-inspection.webp" alt="Illustrative close view of garment inspection" fill sizes="(max-width: 900px) 100vw, 38vw" />
            <div className={styles.imageNote}>Illustrative image</div>
            <div className={styles.visualCaption}><span>Product development</span><strong>Start with the approved brief.</strong></div>
          </Enter>
          <div>
            <p className={styles.eyebrow}><span />Buyer specification</p>
            <h2 className={styles.sectionTitle}>What to agree before production</h2>
            <p className={styles.bodyCopy}>A shared reference helps the buyer and production team make decisions about fit, materials, construction and testing.</p>
            <div className={styles.briefList}>
              {QUALITY_INPUTS.map((item, index) => (
                <details key={item.title}>
                  <summary><span className={styles.listNumber}>0{index + 1}</span><strong>{item.title}</strong><ChevronDown aria-hidden="true" /></summary>
                  <div><p>{item.detail}</p><p><strong>Buyer reference</strong> {item.reference}</p></div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.explorerSection} aria-label="Quality checks and testing">
        <div className={styles.container}>
          <SectionHeading label="Inspection and testing" title="Explore the quality checks" description="Review garment inspection topics and examples of performance tests to discuss for your product." />
          <div className={styles.modeSwitch} role="group" aria-label="Quality topic category">
            <button type="button" aria-pressed={mode === 'checks'} onClick={() => { setMode('checks'); setSelected(0); }}>Garment checks</button>
            <button type="button" aria-pressed={mode === 'tests'} onClick={() => { setMode('tests'); setSelected(0); }}>Performance tests</button>
          </div>
          <div className={styles.explorer}>
            <div className={styles.topicList} role="group" aria-label={mode === 'checks' ? 'Garment checks' : 'Performance tests'}>
              {items.map((item, index) => (
                <button type="button" key={item.title} aria-pressed={selected === index} aria-controls="quality-topic-detail" onClick={() => setSelected(index)}>
                  <span className={styles.listNumber}>0{index + 1}</span>{item.title}<ArrowRight aria-hidden="true" />
                </button>
              ))}
            </div>
            <label className={styles.mobileTopic}>
              Choose a topic
              <select value={selected} onChange={(event) => setSelected(Number(event.target.value))} aria-controls="quality-topic-detail">
                {items.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
              </select>
            </label>
            <div id="quality-topic-detail" className={styles.topicDetail} aria-live="polite">
              <div className={styles.topicVisual}>
              <motion.div className={styles.topicImage} key={mode + selected}
                initial={reduce ? false : { opacity: 0.65 }} animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.3 }}>
                <Image src={`/assets/images/quality-topics/${TOPIC_VISUALS[mode][selected].file}.webp`}
                  alt={TOPIC_VISUALS[mode][selected].alt} fill sizes="(max-width: 760px) 100vw, 55vw" />
              </motion.div>
              <span>3D illustration</span>
            </div>
            <motion.div className={styles.topicContent} key={mode + selected} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.3 }}>
                <span className={styles.topicIcon}><ActiveIcon aria-hidden="true" /></span>
                <p className={styles.detailKicker}>{mode === 'checks' ? 'Garment inspection' : 'Test planning'}</p>
                <h3>{active.title}</h3>
                <p>{active.description}</p>
                {active.reason && <p>{active.reason}</p>}
                <div className={styles.reference}><strong>Agree with the buyer</strong><p>{active.reference}</p></div>
              </motion.div>
            </div>
          </div>
          <div className={styles.testingNotes}>
            <div>
              <h3>Inspection and laboratory testing</h3>
              <p>Inspection compares the garment with the agreed specification. Laboratory testing assesses a sample using a defined method. Confirm the testing route and acceptance criteria for each programme.</p>
            </div>
            <div>
              <h3>Buyer chemical requirements</h3>
              <p>Review the buyer’s current restricted substances list and the applicable product scope. AFIRM provides industry guidance for apparel chemical requirements.</p>
              <a href="https://afirm-group.com/afirm-rsl/" target="_blank" rel="noreferrer">Explore AFIRM guidance <ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.responseSection} aria-label="Corrective action">
        <div className={styles.container}>
          <SectionHeading label="Corrective action" title="When a finding needs attention" description="A general framework for discussing a deviation, its cause and the next action with the relevant team." />
          <ol className={styles.responseGrid}>
            {IMPROVEMENT_STEPS.map((step, index) => (
              <li key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <QualityCredentials />

      <section className={styles.exportSection} aria-label="Quality and export preparation">
        <div className={styles.exportImage}>
          <Image src="/assets/images/process-export-packing.webp" alt="Illustrative garment packing and carton preparation" fill sizes="(max-width: 900px) 100vw, 42vw" />
        </div>
        <Enter className={styles.exportCopy}>
          <p className={styles.eyebrow}><span />Packing and dispatch</p>
          <h2>Ready for the final handoff</h2>
          <p>Export preparation includes the agreed labels, folding, carton marks and assortment details. Confirm any metal detection and shipment document requirements for the order.</p>
          <div className={styles.exportActions}>
            <Link href="/export">Explore export preparation <ArrowRight aria-hidden="true" /></Link>
            <Link href="/get-a-quote">Discuss your requirements <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </Enter>
      </section>
    </>
  );
}
