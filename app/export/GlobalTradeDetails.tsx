'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FileText,
  Plane,
  ShieldCheck,
  Ship,
  Truck,
  Warehouse,
} from 'lucide-react';
import { GlobalReveal } from './GlobalReveal';
import styles from './GlobalExperience.module.css';
import { EXPORT_STATUS } from './ExportStatusData';
import { ExportStatusStars } from './ExportStatusStars';

type TopicId = 'documents' | 'customs' | 'warehousing' | 'freight';
type FreightMode = 'sea' | 'air';

interface TopicFact {
  id: string;
  name: string;
  detail: string;
  note: string;
}

interface TopicItem {
  id: TopicId;
  number: string;
  title: string;
  label: string;
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  facts: readonly TopicFact[];
  Icon: typeof FileText;
}

const TOPICS: readonly TopicItem[] = [
  {
    id: 'documents',
    number: '01',
    title: 'Export documentation',
    label: 'DOCUMENTATION & RECORDS',
    heading: 'Every shipment begins with the right paperwork.',
    description:
      'A commercial invoice describes the transaction and declared goods value; a packing list shows how items are grouped; shipping instructions provide details used to prepare transport documents. Certificates or permits may also apply depending on the shipment and destination.',
    image: '/assets/export/trade/export-documentation.webp',
    imageAlt:
      'Representative documentary photograph of gantry cranes and a cargo vessel berthed at a maritime container terminal.',
    imageCaption: 'Representative port terminal operations · documentation & berth handoff',
    facts: [
      {
        id: 'commercial-invoice',
        name: 'Commercial invoice',
        detail: 'Transaction and goods details',
        note: 'Summarizes the sale, goods, parties and declared value for customs and commercial records.',
      },
      {
        id: 'packing-list',
        name: 'Packing list',
        detail: 'Package contents and quantities',
        note: 'Shows carton contents, quantities, weights and package dimensions for handling and inspection.',
      },
      {
        id: 'shipping-instructions',
        name: 'Shipping instructions',
        detail: 'Details for transport paperwork',
        note: 'Provides the shipment information used to prepare carrier transport documents; required certificates depend on the destination.',
      },
    ],
    Icon: FileText,
  },
  {
    id: 'customs',
    number: '02',
    title: 'Customs and compliance',
    label: 'FACTORS THAT MAY MATTER',
    heading: 'The destination shapes the requirements.',
    description:
      'Customs procedures and paperwork vary by destination, commodity and applicable regulations. Classification, declared value, origin and permits can affect what authorities request. Requirements are confirmed for the specific goods and route.',
    image: '/assets/export/trade/customs-compliance.webp',
    imageAlt:
      'Representative documentary photograph of stacked shipping containers staged along a maritime port quay.',
    imageCaption: 'Representative container terminal staging · destination clearance',
    facts: [
      {
        id: 'commodity',
        name: 'Commodity',
        detail: 'Description and classification',
        note: 'Accurate garment descriptions and classification determine the applicable customs treatment.',
      },
      {
        id: 'destination',
        name: 'Destination',
        detail: 'Local customs procedures',
        note: 'Import procedures, filing standards and inspection rules vary across destination markets.',
      },
      {
        id: 'regulations',
        name: 'Regulations',
        detail: 'Applicable declarations or permits',
        note: 'Origin records, certificates or destination permits may be requested for the route and goods.',
      },
    ],
    Icon: ShieldCheck,
  },
  {
    id: 'warehousing',
    number: '03',
    title: 'Warehousing and cargo handling',
    label: 'PLANNING CONSIDERATIONS',
    heading: 'Cargo readiness starts before dispatch.',
    description:
      'Where storage and handling are provided, organized inventory, suitable packaging and clear dispatch planning help prepare cargo. Storage windows, handling arrangements and readiness align with the order and carrier handoff.',
    image: '/assets/export/trade/warehousing-cargo.webp',
    imageAlt:
      'Representative documentary photograph of an industrial warehouse with palletized export cartons and high-bay racking.',
    imageCaption: 'Representative export warehouse staging · palletized cargo readiness',
    facts: [
      {
        id: 'storage',
        name: 'Storage',
        detail: 'Space and timing before dispatch',
        note: 'Staging windows keep packed cartons organized ahead of scheduled carrier collection or container loading.',
      },
      {
        id: 'inventory',
        name: 'Inventory',
        detail: 'Organized goods and records',
        note: 'Clear carton grouping and inventory records support verification prior to export handoff.',
      },
      {
        id: 'readiness',
        name: 'Readiness',
        detail: 'Packaging, labels and handoff',
        note: 'Export-carton packing, shipping marks and handling checks align with buyer and carrier instructions.',
      },
    ],
    Icon: Warehouse,
  },
  {
    id: 'freight',
    number: '04',
    title: 'Freight and delivery terms',
    label: 'PLAN AROUND THE CARGO',
    heading: 'The route follows the shipment.',
    description:
      'Sea and air freight are planned around shipment dimensions, destination, schedules and agreed delivery terms. Cargo handling needs, route options, booking availability and responsibility for each leg also shape the plan.',
    image: '/assets/export/trade/freight-sea.webp',
    imageAlt:
      'Representative documentary photograph of a container vessel berthed alongside port gantry cranes.',
    imageCaption: 'Representative sea freight loading · berth and vessel operations',
    facts: [],
    Icon: Truck,
  },
];

const FREIGHT_MODES: Record<
  FreightMode,
  {
    label: string;
    image: string;
    imageAlt: string;
    imageCaption: string;
    rows: readonly { id: string; name: string; detail: string }[];
  }
> = {
  sea: {
    label: 'Sea',
    image: '/assets/export/trade/freight-sea.webp',
    imageAlt:
      'Representative documentary photograph of a container vessel berthed alongside port gantry cranes.',
    imageCaption: 'Representative sea freight loading · berth and vessel operations',
    rows: [
      {
        id: 'sea-capacity',
        name: 'Capacity',
        detail: 'Higher volume per movement',
      },
      {
        id: 'sea-use',
        name: 'Often considered for',
        detail: 'Larger or consolidated consignments',
      },
      {
        id: 'sea-planning',
        name: 'Planning considerations',
        detail: 'Container needs, port access, vessel schedules and inland legs',
      },
    ],
  },
  air: {
    label: 'Air',
    image: '/assets/export/trade/freight-air.webp',
    imageAlt:
      'Representative documentary photograph of a wide-body cargo freighter aircraft on an airport runway.',
    imageCaption: 'Representative air freight aircraft · schedule-sensitive transit',
    rows: [
      {
        id: 'air-capacity',
        name: 'Capacity',
        detail: 'More constrained by size and chargeable weight',
      },
      {
        id: 'air-use',
        name: 'Often considered for',
        detail: 'Smaller consignments or when schedule matters',
      },
      {
        id: 'air-planning',
        name: 'Planning considerations',
        detail: 'Size limits, airport cut-offs, security checks and onward delivery',
      },
    ],
  },
};

export function GlobalTradeDetails() {
  const [activeTopicId, setActiveTopicId] = useState<TopicId>('documents');
  const [expandedFactId, setExpandedFactId] = useState<string | null>(null);
  const [freightMode, setFreightMode] = useState<FreightMode>('sea');
  const reduceMotion = useReducedMotion();
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const selectDocuments = () => setActiveTopicId('documents');
    const syncTopicFromHash = () => {
      if (window.location.hash === '#export-documentation') selectDocuments();
    };

    window.addEventListener('hashchange', syncTopicFromHash);
    window.addEventListener('export-status:open-documents', selectDocuments);

    return () => {
      window.removeEventListener('hashchange', syncTopicFromHash);
      window.removeEventListener('export-status:open-documents', selectDocuments);
    };
  }, []);

  const activeTopic = TOPICS.find((topic) => topic.id === activeTopicId) ?? TOPICS[0];

  const activeImage =
    activeTopic.id === 'freight' ? FREIGHT_MODES[freightMode].image : activeTopic.image;
  const activeImageAlt =
    activeTopic.id === 'freight' ? FREIGHT_MODES[freightMode].imageAlt : activeTopic.imageAlt;
  const activeImageCaption =
    activeTopic.id === 'freight'
      ? FREIGHT_MODES[freightMode].imageCaption
      : activeTopic.imageCaption;

  const selectTopic = (topicId: TopicId) => {
    setActiveTopicId(topicId);
    setExpandedFactId(null);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % TOPICS.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + TOPICS.length) % TOPICS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TOPICS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const nextTopic = TOPICS[nextIndex];
    selectTopic(nextTopic.id);
    tabRefs.current[nextIndex]?.focus();
  };

  const getTabId = (id: TopicId) =>
    id === 'documents' ? 'export-documentation' : `${baseId}-tab-${id}`;
  const getPanelId = () => `${baseId}-panel`;

  return (
    <section
      id="trade-details"
      aria-labelledby="trade-details-title"
      className={styles.tradeDetails}
    >
      <div className={styles.container}>
        <GlobalReveal className={styles.tradeDetailsHeading}>
          <div className={styles.tradeDetailsHeadlineBlock}>
            <p className={styles.tradeDetailsEyebrow}>GLOBAL OPERATIONS</p>
            <h2 id="trade-details-title" className={styles.tradeDetailsTitle}>
              THE DETAILS THAT MOVE <span>GLOBAL TRADE</span>
            </h2>
          </div>
          <p className={styles.tradeDetailsIntro}>
            Every international shipment involves decisions about documentation, cargo handling,
            customs requirements, transportation, and delivery terms. The details depend on the
            destination and the shipment.
          </p>
        </GlobalReveal>

        <div className={styles.tradeDetailsLayout}>
          <div
            className={styles.topicChoices}
            role="tablist"
            aria-label="Global trade operations categories"
            aria-orientation="vertical"
          >
            {TOPICS.map((topic, index) => {
              const selected = activeTopicId === topic.id;
              const nextIsActive = TOPICS[index + 1]?.id === activeTopicId;
              const TopicIcon = topic.Icon;
              return (
                <button
                  key={topic.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={getTabId(topic.id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTopic(topic.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={[
                    styles.topicChoice,
                    selected ? styles.topicChoiceActive : '',
                    nextIsActive ? styles.topicChoiceBeforeActive : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <TopicIcon
                    aria-hidden="true"
                    className={styles.topicChoiceIcon}
                    strokeWidth={1.45}
                  />
                  <span className={styles.topicChoiceText}>
                    <span className={styles.topicChoiceNumber}>{topic.number}</span>
                    <span className={styles.topicChoiceTitle}>{topic.title}</span>
                  </span>
                  {selected ? (
                    <ArrowRight
                      aria-hidden="true"
                      className={styles.topicChoiceArrow}
                      strokeWidth={1.55}
                    />
                  ) : (
                    <ArrowUpRight
                      aria-hidden="true"
                      className={styles.topicChoiceArrow}
                      strokeWidth={1.45}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            id={getPanelId()}
            role="tabpanel"
            aria-labelledby={getTabId(activeTopic.id)}
            className={styles.topicPanel}
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activeTopic.id}
                className={styles.topicMain}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={styles.topicNarrative}>
                  <p className={styles.topicKicker}>{activeTopic.label}</p>
                  <h3 id="export-topic-heading" className={styles.topicHeading}>
                    {activeTopic.heading}{' '}
                    {activeTopic.id === 'documents' && (
                      <span className={styles.exportHouseBadge}>
                        <ExportStatusStars
                          className={styles.exportHouseBadgeStars}
                          starClassName={styles.exportHouseBadgeStar}
                        />
                        <span>{EXPORT_STATUS.title}</span>
                      </span>
                    )}
                  </h3>
                  <p className={styles.topicDescription}>{activeTopic.description}</p>

                  {activeTopic.id !== 'freight' ? (
                    <ul className={styles.topicFacts}>
                      {activeTopic.facts.map((fact) => {
                        const isExpanded = expandedFactId === fact.id;
                        const detailRegionId = `${baseId}-fact-${fact.id}`;
                        return (
                          <li key={fact.id} className={styles.topicFactItem}>
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={detailRegionId}
                              onClick={() =>
                                setExpandedFactId((prev) => (prev === fact.id ? null : fact.id))
                              }
                              className={[
                                styles.topicFactTrigger,
                                isExpanded ? styles.topicFactTriggerExpanded : '',
                              ]
                                .filter(Boolean)
                                .join(' ')}
                            >
                              <span className={styles.topicFactRow}>
                                <span aria-hidden="true" className={styles.topicFactDot} />
                                <span className={styles.topicFactCopy}>
                                  <span className={styles.topicFactName}>{fact.name}</span>
                                  <span className={styles.topicFactDetail}>{fact.detail}</span>
                                </span>
                                <ChevronRight
                                  aria-hidden="true"
                                  className={styles.topicFactArrow}
                                  strokeWidth={1.6}
                                />
                              </span>
                            </button>
                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  id={detailRegionId}
                                  className={styles.topicFactNote}
                                  initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                                  transition={{
                                    duration: reduceMotion ? 0 : 0.2,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                >
                                  <p className={styles.topicFactNoteInner}>{fact.note}</p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className={styles.freightComparison}>
                      <div className={styles.freightComparisonHeading}>
                        <span>Mode comparison</span>
                        <div
                          className={styles.freightModeSwitch}
                          role="group"
                          aria-label="Compare sea and air freight"
                        >
                          <button
                            type="button"
                            aria-pressed={freightMode === 'sea'}
                            onClick={() => setFreightMode('sea')}
                            className={freightMode === 'sea' ? styles.freightModeActive : ''}
                          >
                            <Ship aria-hidden="true" /> Sea
                          </button>
                          <button
                            type="button"
                            aria-pressed={freightMode === 'air'}
                            onClick={() => setFreightMode('air')}
                            className={freightMode === 'air' ? styles.freightModeActive : ''}
                          >
                            <Plane aria-hidden="true" /> Air
                          </button>
                        </div>
                      </div>

                      <motion.ul
                        key={freightMode}
                        className={styles.topicFacts}
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.18,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        aria-live="polite"
                      >
                        {FREIGHT_MODES[freightMode].rows.map((row) => (
                          <li key={row.id} className={styles.topicFactStaticItem}>
                            <span aria-hidden="true" className={styles.topicFactDot} />
                            <span className={styles.topicFactCopy}>
                              <span className={styles.topicFactName}>{row.name}</span>
                              <span className={styles.topicFactDetail}>{row.detail}</span>
                            </span>
                          </li>
                        ))}
                      </motion.ul>

                      <p className={styles.freightNote}>
                        The suitable mode depends on the cargo, destination, schedule and agreed
                        delivery terms.
                      </p>
                    </div>
                  )}
                </div>

                <figure className={styles.topicVisualColumn}>
                  <div className={styles.topicVisualFrame}>
                    <AnimatePresence initial={false} mode="wait">
                      <motion.div
                        key={activeImage}
                        className={styles.topicVisual}
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Image
                          src={activeImage}
                          alt={activeImageAlt}
                          fill
                          sizes="(max-width: 900px) 100vw, 46vw"
                          className={styles.topicVisualImage}
                          quality={84}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <figcaption className={styles.topicVisualCaption}>
                    <span>{activeTopic.number} / 04</span>
                    <span>{activeImageCaption}</span>
                  </figcaption>
                </figure>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
