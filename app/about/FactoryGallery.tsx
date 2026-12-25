import Image from 'next/image';
import { AboutReveal } from './AboutMotion';
import s from './FactoryGallery.module.css';

const productionSteps = [
  {
    label: 'Sewing',
    src: '/assets/images/factory-gallery/enhanced/sewing-floor.jpg',
    alt: 'Garment operators working along the sewing floor and central aisle',
    focal: '50% 50%',
  },
  {
    label: 'Printing',
    src: '/assets/images/factory-gallery/enhanced/printing-floor.jpg',
    alt: 'Printing equipment arranged across a factory production floor',
    focal: '50% 50%',
  },
  {
    label: 'Finishing',
    src: '/assets/images/factory-gallery/enhanced/ironing-section.jpg',
    alt: 'Operators pressing garments at the finishing tables',
    focal: '52% 48%',
  },
  {
    label: 'Packing',
    src: '/assets/images/factory-gallery/enhanced/packing-section.jpg',
    alt: 'Garment workers sorting and packing finished clothing',
    focal: '56% 50%',
  },
];

export default function FactoryGallery() {
  return (
    <div className={s.story}>
      <section id="facility-story" aria-labelledby="facility-story-title" className={`${s.storySection} ${s.facilitySection}`}>
        <div className={s.container}>
          <header className={s.sectionHeader}>
            <div>
              <p className={s.eyebrow}>Section 01 <span aria-hidden="true">/</span> Our facility</p>
              <h2 id="facility-story-title" className={s.sectionTitle}>A setting built around the work.</h2>
            </div>
            <p className={s.sectionIntro}>
              A manufacturing environment built to support garment production, coordination and quality-led operations.
            </p>
          </header>

          <div className={s.facilityGrid}>
            <AboutReveal className={s.facilityLead}>
              <figure className={s.figure}>
                <div className={`${s.frame} ${s.facilityMainFrame}`}>
                  <Image
                    src="/assets/images/factory-gallery/enhanced/factory-exterior-sunlight.jpg"
                    alt="Exterior of a Fashion Knits manufacturing building beside trees"
                    fill
                    quality={85}
                    sizes="(max-width: 900px) 100vw, 58vw"
                    className={`${s.image} ${s.exteriorImage}`}
                  />
                </div>
                <figcaption className={s.caption}>
                  <span>Manufacturing facility</span>
                  <span className={s.captionMeta}>Tiruppur, Tamil Nadu</span>
                </figcaption>
              </figure>
            </AboutReveal>

            <div className={s.facilitySupport}>
              <AboutReveal delay={0.08}>
                <figure className={s.figure}>
                  <div className={`${s.frame} ${s.facilitySupportFrame}`}>
                    <Image
                      src="/assets/facilities/office_angeripalayam_actual_enhanced.webp"
                      alt="Head Office and Unit 2 building in Angeripalayam"
                      fill
                      quality={85}
                      sizes="(max-width: 639px) 100vw, (max-width: 900px) 46vw, 32vw"
                      className={`${s.image} ${s.smallPhoto}`}
                    />
                  </div>
                  <figcaption className={s.caption}><span>Head Office &amp; Unit 2</span></figcaption>
                </figure>
              </AboutReveal>

              <AboutReveal delay={0.16}>
                <figure className={s.figure}>
                  <div className={`${s.frame} ${s.facilitySupportFrame}`}>
                    <Image
                      src="/assets/facilities/factory_netaji_park_actual_enhanced.jpeg"
                      alt="Fashion Knits factory building at Netaji Apparel Park"
                      fill
                      quality={85}
                      sizes="(max-width: 639px) 100vw, (max-width: 900px) 46vw, 32vw"
                      className={`${s.image} ${s.smallPhoto}`}
                    />
                  </div>
                  <figcaption className={s.caption}><span>Netaji Apparel Park</span></figcaption>
                </figure>
              </AboutReveal>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="production-environment-title" className={`${s.storySection} ${s.environmentSection}`}>
        <div className={s.container}>
          <header className={s.sectionHeader}>
            <div>
              <p className={s.eyebrow}>Section 02 <span aria-hidden="true">/</span> The production environment</p>
              <h2 id="production-environment-title" className={s.sectionTitle}>The floor in motion.</h2>
            </div>
            <p className={s.sectionIntro}>
              Sewing operations, cutting equipment and garment production come together across active factory floors.
            </p>
          </header>

          <div className={s.environmentGrid}>
            <AboutReveal className={s.environmentLead}>
              <figure className={s.figure}>
                <div className={`${s.frame} ${s.environmentMainFrame}`}>
                  <Image
                    src="/assets/images/factory-gallery/enhanced/sewing-floor.jpg"
                    alt="Garment workers sewing white garments along rows of machines and a yellow-marked central aisle"
                    fill
                    quality={85}
                    sizes="(max-width: 900px) 100vw, 66vw"
                    className={`${s.image} ${s.productionFloorImage}`}
                  />
                </div>
                <figcaption className={s.caption}>
                  <span>Production floor</span>
                  <span className={s.captionMeta}>Sewing operations</span>
                </figcaption>
              </figure>
            </AboutReveal>

            <div className={s.equipmentSupport}>
              <AboutReveal delay={0.08}>
                <figure className={s.figure}>
                  <div className={`${s.frame} ${s.equipmentFrame}`}>
                    <Image
                      src="/assets/manufacturing-equipment/lectra-automatic-cutting-about-enhanced.webp"
                      alt="Lectra automatic fabric cutting machine in the factory"
                      fill
                      quality={85}
                      sizes="(max-width: 639px) 100vw, (max-width: 900px) 46vw, 32vw"
                      className={`${s.image} ${s.equipmentImage}`}
                    />
                  </div>
                  <figcaption className={s.caption}><span>Pattern &amp; cutting</span></figcaption>
                </figure>
              </AboutReveal>

              <AboutReveal delay={0.16}>
                <figure className={s.figure}>
                  <div className={`${s.frame} ${s.equipmentFrame}`}>
                    <Image
                      src="/assets/images/factory-gallery/enhanced/printing-floor.jpg"
                      alt="Rows of printing equipment on the factory production floor"
                      fill
                      quality={85}
                      sizes="(max-width: 639px) 100vw, (max-width: 900px) 46vw, 32vw"
                      className={`${s.image} ${s.equipmentImage}`}
                    />
                  </div>
                  <figcaption className={s.caption}><span>Printing operations</span></figcaption>
                </figure>
              </AboutReveal>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="production-journey-title" className={`${s.storySection} ${s.journeySection}`}>
        <div className={s.container}>
          <header className={s.journeyHeader}>
            <div>
              <p className={s.eyebrow}>Section 03 <span aria-hidden="true">/</span> From production to finishing</p>
              <h2 id="production-journey-title" className={s.sectionTitle}>A connected production journey.</h2>
            </div>
            <p className={s.sectionIntro}>A visual sequence through the work shown across the factory.</p>
          </header>

          <ol className={s.processGrid}>
            {productionSteps.map((step, index) => (
              <li key={step.label} className={s.processItem}>
                <AboutReveal delay={index * 0.05}>
                  <figure className={s.processFigure}>
                    <div className={`${s.frame} ${s.processFrame}`}>
                      <Image
                        src={step.src}
                        alt={step.alt}
                        fill
                        quality={85}
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                        className={s.image}
                        style={{ objectPosition: step.focal }}
                      />
                      <span className={s.processNumber} aria-hidden="true">0{index + 1}</span>
                    </div>
                    <figcaption className={s.processLabel}>{step.label}</figcaption>
                  </figure>
                </AboutReveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="buyer-spaces-title" className={`${s.storySection} ${s.buyerSection}`}>
        <div className={s.container}>
          <header className={s.sectionHeader}>
            <div>
              <p className={s.eyebrow}>Section 04 <span aria-hidden="true">/</span> Sample &amp; buyer spaces</p>
              <h2 id="buyer-spaces-title" className={s.sectionTitle}>Space for samples and conversation.</h2>
            </div>
            <p className={s.sectionIntro}>
              The sample showroom and meeting room support product review and buyer discussions.
            </p>
          </header>

          <div className={s.buyerGrid}>
            <AboutReveal className={s.buyerLead}>
              <figure className={s.figure}>
                <div className={`${s.frame} ${s.buyerMainFrame}`}>
                  <Image
                    src="/assets/images/factory-gallery/enhanced/showroom-samples.jpg"
                    alt="Sample showroom with garment rails, mannequins and a display table"
                    fill
                    quality={85}
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 58vw, 52vw"
                    className={s.image}
                  />
                </div>
                <figcaption className={s.caption}><span>Sample showroom</span></figcaption>
              </figure>
            </AboutReveal>

            <AboutReveal delay={0.1} className={s.buyerSupport}>
              <figure className={s.figure}>
                <div className={`${s.frame} ${s.buyerSupportFrame}`}>
                  <Image
                    src="/assets/images/factory-gallery/enhanced/showroom-meeting.jpg"
                    alt="Buyer meeting room with sample racks and a conference table"
                    fill
                    quality={85}
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 42vw, 38vw"
                    className={s.image}
                  />
                </div>
                <figcaption className={s.caption}><span>Buyer meeting room</span></figcaption>
              </figure>
              <div className={s.buyerNote}>
                <span aria-hidden="true" className={s.buyerRule} />
                <p>Garments and samples are presented in a dedicated space for product discussion.</p>
              </div>
            </AboutReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
