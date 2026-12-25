import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { COMPANY_LOCATIONS, EQUIPMENT_ITEMS } from '@/src/data/company-content';
import { ABOUT_FACTS, ABOUT_SITE_CONTACT } from './about-data';
import { leadership, MD_NOTE, PUBLIC_APPOINTMENTS, MD_FULL_NAME } from './leadership-content';
import {
  AboutDrawLine,
  AboutHeroDot,
  AboutHeroEntry,
  AboutHeroWord,
  AboutListItemReveal,
  AboutMagneticLink,
  AboutNameWord,
  AboutPortraitReveal,
  AboutReveal,
  AboutSectionSeam,
  AboutStoryYear,
} from './AboutMotion';
import { AboutProofStrip } from './AboutProofStrip';
import {
  AboutBuyersSection,
  AboutContinueExploring,
  AboutQualitySection,
  AboutTimeline,
  aboutBuyersAreReady,
  aboutQualityIsReady,
} from './AboutSupplementalSections';
import FactoryGallery from './FactoryGallery';
import styles from './about.module.css';

const HERO_IMAGE = {
  src: '/assets/facilities/angeripalayam-hq-exterior-enhanced.webp',
};

const LEADERSHIP_IMAGE = {
  src: '/assets/images/leadership/ramu-raj-enhanced.jpeg',
  alt: `${MD_FULL_NAME}, Managing Director of Fashion Knits`,
};

const FEATURED_EQUIPMENT = [
  {
    number: '01',
    title: 'Pattern & Cutting',
    item: EQUIPMENT_ITEMS[0],
    detail: 'Fashion Knits uses Lectra and Bullmer E80 fully automatic cutting machines.',
  },
  {
    number: '02',
    title: 'Printing',
    item: EQUIPMENT_ITEMS[6],
    detail: 'M&R Alpha 8 Oval printing machine.',
  },
  {
    number: '03',
    title: 'Embroidery',
    item: EQUIPMENT_ITEMS[8],
    detail: 'Tajima embroidery machine.',
  },
] as const;

const contactItems = [
  {
    label: 'Phone',
    item: leadership.contact.phone,
    href: leadership.contact.phone.value
      ? `tel:${leadership.contact.phone.value.replace(/[^\d+]/g, '')}`
      : undefined,
  },
  {
    label: 'WhatsApp',
    item: leadership.contact.whatsapp,
    href: leadership.contact.whatsapp.value.replace(/\D/g, '')
      ? `https://wa.me/${leadership.contact.whatsapp.value.replace(/\D/g, '')}`
      : undefined,
  },
  {
    label: 'Email',
    item: leadership.contact.email,
    href: leadership.contact.email.value
      ? `mailto:${leadership.contact.email.value}`
      : undefined,
  },
  {
    label: 'Visit',
    item: leadership.contact.visitNote,
    href: undefined,
  },
].filter(({ item, href }) => item.value.trim() && item.consentToPublish && (href || item === leadership.contact.visitNote));

const siteContactItems = [
  {
    label: 'Phone',
    value: ABOUT_SITE_CONTACT.phone,
    href: `tel:${ABOUT_SITE_CONTACT.phone}`,
  },
  {
    label: 'WhatsApp',
    value: ABOUT_SITE_CONTACT.phone,
    href: `https://wa.me/${ABOUT_SITE_CONTACT.phone}`,
  },
  {
    label: 'Email',
    value: ABOUT_SITE_CONTACT.email,
    href: `mailto:${ABOUT_SITE_CONTACT.email}`,
  },
  {
    label: 'General email',
    value: ABOUT_SITE_CONTACT.generalEmail,
    href: `mailto:${ABOUT_SITE_CONTACT.generalEmail}`,
  },
];

const visibleAppointments = PUBLIC_APPOINTMENTS;
const showRolesStrip = visibleAppointments.length > 0;
const showCtaSeam = aboutBuyersAreReady || !aboutQualityIsReady;

export function AboutClient() {
  return (
    <div className="bg-warm-white text-charcoal">
      <section id="hero" className={`relative isolate overflow-hidden bg-charcoal px-5 pb-6 pt-8 text-off-white sm:px-8 sm:pb-8 sm:pt-10 lg:px-16 lg:pb-10 lg:pt-12 ${styles.heroSection}`}>
        <div className={styles.heroImage}>
          <Image
            src={HERO_IMAGE.src}
            alt="Fashion Knits headquarters in Tiruppur, with blue glass windows and the main factory entrance"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div aria-hidden="true" className={styles.heroScrim} />
        <div aria-hidden="true" className={styles.heroGrid} />
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.2em] text-accent sm:text-xs">
              <Link href="/" className="hover:text-white">Home</Link>
              <span aria-hidden="true" className="text-white/50">/</span>
              <span aria-current="page" className="text-white/90">About</span>
            </nav>
          </div>

          <div className={styles.heroContent}>
            <div className={styles.heroCopy}>
              <div>
                <AboutHeroEntry>
                  <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent sm:text-xs">
                    <span aria-hidden="true" className="h-px w-8 bg-accent" />
                    APPAREL MANUFACTURING · TIRUPPUR, INDIA
                  </p>
                </AboutHeroEntry>
                <h1 className={`${styles.heroTitle} mt-6 max-w-2xl font-semibold leading-[1.04] tracking-[-0.03em] text-white`}>
                  <span className="block overflow-hidden"><AboutHeroWord delay={0.08}>Fashion</AboutHeroWord></span>
                  <span className="block overflow-hidden"><AboutHeroWord delay={0.16}>Knits</AboutHeroWord><span className="text-[#c9a96e]"><AboutHeroDot /></span></span>
                </h1>
                <p className="mt-7 max-w-xl font-serif text-[clamp(1.5rem,3vw,2.5rem)] leading-tight text-[#d8c18f]">
                  Garment making, grounded in Tiruppur.
                </p>
                <p className="mt-5 max-w-xl text-sm leading-7 text-white/68 sm:text-base sm:leading-8">
                  Since 1990, Fashion Knits has made knitted and woven garments for men, women, children, toddlers and newborns.
                </p>
                <Link href="#manufacturing" className={`${styles.heroCta} mt-8 inline-flex min-h-12 items-center gap-3 border border-white/45 px-5 text-[10px] font-bold uppercase tracking-[0.13em] text-white hover:border-accent hover:bg-accent hover:text-charcoal`}>
                  EXPLORE OUR CAPABILITIES <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className={styles.heroFooter}>
            <span>TIRUPPUR, INDIA</span>
            <span>MANUFACTURING FACILITIES</span>
          </div>
        </div>
      </section>

      <AboutProofStrip facts={ABOUT_FACTS} />

      <FactoryGallery />

      <section id="story" aria-labelledby="company-story-title" className="overflow-hidden bg-warm-white px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-28">
        <div className="mx-auto grid max-w-[90rem] items-center gap-10 md:grid-cols-12 md:gap-12 lg:gap-16">
          <AboutReveal amount={0.3} className="relative md:col-span-6">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#907348]">Company story</p>
            <AboutStoryYear className="font-serif text-[clamp(6rem,15vw,13rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#d1c8b8]">1990</AboutStoryYear>
            <h2 id="company-story-title" className="mt-9 max-w-xl text-[clamp(2.25rem,4.8vw,4.3rem)] font-semibold leading-[1.04] tracking-[-0.03em]">Fashion Knits, built on craft.</h2>
            <div aria-hidden="true" className={`${styles.storyRule} mt-8 h-px w-full max-w-md bg-charcoal/18`} />
          </AboutReveal>
          <AboutReveal delay={0.1} amount={0.3} className="md:col-span-6 md:pt-10">
            <p className="max-w-2xl text-base leading-7 text-charcoal/75 sm:text-lg sm:leading-8">
              Since 1990, Fashion Knits has made knitted and woven garments for men, women, children, toddlers and newborns.
            </p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-charcoal/60 sm:text-base sm:leading-8">
              The company operates from its Head Office &amp; Unit 2 in Angeripalayam, Unit 1 at Netaji Apparel Park, and Unit 3 on P.N. Road.
            </p>
            <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#907348]">Knitted &amp; woven apparel · India</p>
          </AboutReveal>
        </div>
      </section>

      <AboutTimeline />

      <section id="leadership" aria-labelledby="md-profile-title" className="relative bg-charcoal px-5 py-16 text-off-white sm:px-8 sm:py-20 lg:px-16 lg:py-28">
        <AboutSectionSeam />
        <div className="mx-auto max-w-[90rem]">
          <div className="grid items-start gap-9 md:grid-cols-12 md:gap-12 lg:gap-16">
            <AboutPortraitReveal className="md:col-span-5 lg:col-span-4">
              <figure>
                <div className="relative mx-auto aspect-[4/5] max-w-[25rem] overflow-hidden bg-[#ded8ce] md:max-w-none">
                  <Image
                    src={LEADERSHIP_IMAGE.src}
                    alt={LEADERSHIP_IMAGE.alt}
                    fill
                    sizes="(max-width: 767px) 88vw, (max-width: 1023px) 42vw, 34vw"
                    className="object-cover object-[50%_12%] mix-blend-multiply"
                  />
                  <span aria-hidden="true" className={styles.portraitLine} />
                </div>
                <figcaption className={`${styles.portraitCaption} flex items-center justify-between border-b border-white/20 py-3 font-mono uppercase tracking-[0.15em]`}>
                  <span>Fashion Knits</span>
                  <span>Tiruppur, India</span>
                  <AboutDrawLine className={styles.portraitCaptionRule} />
                </figcaption>
              </figure>
            </AboutPortraitReveal>

            <div className="md:col-span-7 lg:col-span-8">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Leadership · Fashion Knits</p>
              <h2 id="md-profile-title" className="break-words text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-white" style={{ overflowWrap: 'anywhere' }}>
                <AboutNameWord>{MD_FULL_NAME}</AboutNameWord>
              </h2>
              <p className="mt-5 text-sm font-medium tracking-[0.02em] text-[#d8c18f] sm:text-base">Managing Director, Fashion Knits</p>
              {leadership.buyerRole.trim() && (
                <p className="mt-6 max-w-3xl text-base leading-7 text-white/72 sm:text-lg sm:leading-8">{leadership.buyerRole}</p>
              )}

              <AboutReveal className={`${styles.mdNote} mt-8 border-t border-white/15 pt-6`}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">From Fashion Knits</p>
                  <h3 className="mt-3 text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-white">
                    A Note from the Managing Director
                  </h3>
                  <div className="mt-5 space-y-4 text-sm leading-7 text-white/72 sm:text-base sm:leading-8">
                    {MD_NOTE.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  <div className="mt-6 flex items-end gap-4 border-t border-white/15 pt-5">
                    <span aria-hidden="true" className="mb-2 h-px w-10 bg-[#907348]" />
                    <div>
                      <p className="text-lg font-semibold tracking-[-0.03em]">{MD_FULL_NAME}</p>
                      <p className="text-sm text-white/55">Managing Director, Fashion Knits</p>
                    </div>
                  </div>
              </AboutReveal>

              {contactItems.length > 0 && (
                <AboutReveal delay={0.1} className="mt-7">
                  <div aria-label="Managing Director contact details" className="flex flex-wrap gap-x-5 gap-y-3 border-t border-white/15 pt-5 text-xs text-white/70">
                    {contactItems.map(({ label, item, href }) => (
                      href ? (
                        <a key={label} href={href}>
                          <span className="mr-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/45">{label}</span>{item.value}
                        </a>
                      ) : (
                        <span key={label}>
                          <span className="mr-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/45">{label}</span>{item.value}
                        </span>
                      )
                    ))}
                  </div>
                </AboutReveal>
              )}

              <AboutReveal delay={contactItems.length > 0 ? 0.2 : 0.1} className="mt-7">
                <Link href="/get-a-quote" className="inline-flex min-h-12 items-center gap-3 border border-accent bg-accent px-5 text-[10px] font-bold uppercase tracking-[0.13em] text-charcoal">
                  Start a conversation <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </AboutReveal>
            </div>
          </div>

          {showRolesStrip && (
            <div className={styles.rolesStrip}>
              <p className="max-w-[62ch] text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
                {MD_FULL_NAME} is an Executive Committee Member of the Tiruppur Exporters&apos; Association (TEA), a Director on the Board of the Apparel, Made-Ups &amp; Home Furnishing Sector Skill Council (AMHSSC), and a Director of Netaji Apparel Park.
              </p>
              <h3 id="leadership-appointments-title" className="mt-8 text-[clamp(1.75rem,3vw,2rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-white">
                Industry leadership
              </h3>

              <ol className={`${styles.appointmentsList} mt-5 border-y border-white/15`}>
                {visibleAppointments.map((appointment, index) => (
                  <AboutListItemReveal key={appointment.number} delay={index * 0.06} className={styles.appointmentListItem}>
                    <details className={styles.appointmentDetails}>
                      <summary className={styles.appointmentSummary}>
                        <span className={styles.appointmentNumber} aria-hidden="true">{appointment.number}</span>
                        <span className={styles.appointmentRole}>{appointment.role}</span>
                        <span className={styles.appointmentOrganization}>{appointment.organization}</span>
                        <span className={styles.appointmentRecordName}>{appointment.recordName}</span>
                        <ChevronDown aria-hidden="true" className={styles.appointmentChevron} />
                      </summary>
                      <div className={styles.appointmentContent}>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Organisation context</p>
                          <p className="mt-2 max-w-3xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7">{appointment.organizationContext}</p>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em]">
                          <a href={appointment.appointmentSource} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:text-white">
                            Appointment record <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                          </a>
                          <a href={appointment.contextSource} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-white/55 hover:text-white">
                            Organisation remit <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </details>
                  </AboutListItemReveal>
                ))}
              </ol>

            </div>
          )}
        </div>
      </section>

      <section id="capabilities" aria-labelledby="manufacturing-title" className={`${styles.manufacturingSection} relative overflow-hidden bg-[#eae6de] px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-28`}>
        <AboutSectionSeam />
        <span id="manufacturing" aria-hidden="true" className={styles.anchorAlias} />
        <div aria-hidden="true" className={styles.capabilityBackdrop} />
        <div className="relative mx-auto max-w-[90rem]">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <AboutReveal className="md:col-span-7">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#907348]">Manufacturing capabilities</p>
              <h2 id="manufacturing-title" className="max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[1.04] tracking-[-0.03em]">Tools for precise garment making.</h2>
            </AboutReveal>
            <AboutReveal delay={0.1} className="md:col-span-5 md:pb-1">
              <p className="text-sm leading-6 text-charcoal/65 sm:text-base sm:leading-7">
              Equipment for pattern cutting, printing and embroidery.
              </p>
            </AboutReveal>
          </div>

          <ol className="mt-11 grid items-stretch gap-5 md:grid-cols-3 md:gap-4 lg:gap-6">
            {FEATURED_EQUIPMENT.map(({ number, title, item, detail }, index) => (
              <AboutListItemReveal key={item.name} delay={index * 0.09} className={`${styles.equipmentPanel} group relative border-t border-charcoal/25 pt-4`}>
                <span aria-hidden="true" className={styles.equipmentAccentLine} />
                <div className={styles.equipmentMedia}>
                  <Image src={item.image} alt={item.name} fill sizes="(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 30vw" className={styles.equipmentImage} />
                  <span className={styles.equipmentNumber}>{number} / EQUIPMENT</span>
                </div>
                <div className="flex items-start justify-between gap-3 pt-4">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#907348]">{title}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-[1.04] tracking-[-0.03em] sm:text-xl">{item.name}</h3>
                  </div>
                  <span aria-hidden="true" className={styles.equipmentTitleRule} />
                </div>
                <p className="mt-3 max-w-md text-sm leading-6 text-charcoal/60">{detail}</p>
              </AboutListItemReveal>
            ))}
          </ol>

        </div>
      </section>

      <section id="locations" aria-labelledby="locations-title" className="bg-warm-white px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[90rem]">
          <div className="mb-9 grid gap-5 md:grid-cols-12 md:items-end">
            <AboutReveal className="md:col-span-7">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#907348]">Tiruppur · Tamil Nadu · India</p>
              <h2 id="locations-title" className="text-[clamp(2.6rem,5.5vw,5rem)] font-semibold leading-[1.04] tracking-[-0.03em]">Where we work.</h2>
            </AboutReveal>
            <AboutReveal delay={0.08} className="md:col-span-5">
              <p className="text-sm leading-6 text-charcoal/60 sm:text-base">
                Fashion Knits operates from three locations in Tiruppur.
              </p>
            </AboutReveal>
          </div>

          <ul className={`${styles.locationGrid} grid items-stretch gap-4 md:grid-cols-3`}>
            {[COMPANY_LOCATIONS[1], COMPANY_LOCATIONS[0], COMPANY_LOCATIONS[2]].map((location) => {
              const mapsAddress = location.address.replace('{UNIT3_PIN}', '').replace(/\s+/g, ' ').trim();
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsAddress)}`;
              return (
                <AboutListItemReveal key={location.name} hoverLift className={`${styles.locationCard} overflow-hidden border border-charcoal/10 bg-[#f8f6f1]`}>
                  <div className={`${styles.locationCardBody} p-5 sm:p-6`}>
                    <h3 className="text-xl font-medium leading-[1.04] tracking-[-0.03em]">{location.name}</h3>
                    <address className="mt-3 not-italic text-sm leading-6 text-charcoal/60">{location.address}</address>
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className={styles.mapsLink}>
                      Open in Maps <ArrowUpRight aria-hidden="true" className={styles.mapsArrow} />
                    </a>
                  </div>
                </AboutListItemReveal>
              );
            })}
          </ul>
        </div>
      </section>

      <AboutQualitySection />
      <AboutBuyersSection />

      <section id="cta" aria-labelledby="about-cta-title" className="relative bg-charcoal px-5 py-14 text-off-white sm:px-8 sm:py-16 lg:px-16">
        {showCtaSeam && <AboutSectionSeam />}
        <div className="mx-auto grid max-w-[90rem] gap-7 border-t border-white/15 pt-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">Working together</p>
            <AboutReveal amount={0.3} className="mt-2">
              <h2 id="about-cta-title" className="text-[clamp(1.5rem,3vw,2rem)] font-medium leading-[1.04] tracking-[-0.03em]">Bring a product brief or reference sample.</h2>
            </AboutReveal>
          </div>
          <div className="flex flex-col items-start gap-5 lg:items-end">
            {(siteContactItems.length > 0 || contactItems.length > 0) && (
              <div aria-label="Fashion Knits contact details" className={styles.ctaContacts}>
                {siteContactItems.map(({ label, value, href }) => (
                  <a key={`site-${label}`} href={href}>
                    <span className={styles.ctaContactLabel}>{label}</span>{value}
                  </a>
                ))}
                {contactItems.map(({ label, item, href }) => (
                  href ? (
                    <a key={`md-${label}`} href={href}>
                      <span className={styles.ctaContactLabel}>Managing Director · {label}</span>{item.value}
                    </a>
                  ) : (
                    <span key={`md-${label}`}>
                      <span className={styles.ctaContactLabel}>Managing Director · {label}</span>{item.value}
                    </span>
                  )
                ))}
              </div>
            )}
            <AboutMagneticLink href="/get-a-quote" className="w-fit shrink-0">
              Start a conversation <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </AboutMagneticLink>
          </div>
        </div>
        <div className="mx-auto max-w-[90rem]">
          <AboutContinueExploring />
        </div>
      </section>
    </div>
  );
}
