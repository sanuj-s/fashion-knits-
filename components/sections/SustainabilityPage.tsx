import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowRight, Droplets, Leaf, ShieldCheck, Sun } from 'lucide-react';
import { SustainabilityPageMotion } from './SustainabilityPageMotion';
import styles from './SustainabilityPage.module.css';

const MATERIAL_GUIDANCE = [
  {
    icon: ShieldCheck,
    label: 'Established options',
    title: 'Cotton & cotton blends',
    detail:
      'Established choices for knitwear programs, with fibre content and construction set for each product.',
  },
  {
    icon: Leaf,
    label: 'Under exploration',
    title: 'Polyester, nylon, viscose & blends',
    detail:
      'Man-made fibres and blended knitwear are being evaluated for evolving apparel requirements.',
  },
];

export function SustainabilityPage() {
  return (
    <div data-sustainability-page className={`${styles.page} bg-[#f2efe9] text-[#201f1c]`}>
      <section
        data-motion-section="hero"
        className={`${styles.hero} relative isolate flex min-h-[100svh] flex-col overflow-hidden border-b border-white/10 bg-[#171614] py-20 text-white lg:min-h-[min(60rem,100svh)] lg:py-28`}
      >
        <div className={styles.heroMedia} data-sustainability-hero-media>
          <div className={styles.heroImageReveal}>
            <Image
              src="/assets/sustainability/eco-friendly-textile-still-life.webp"
              alt="Olive green knit sweater, cotton and yarn arranged on linen beside green leaves"
              fill
              sizes="100vw"
              preload
              className={`${styles.heroImage} object-cover object-[52%_52%] sm:object-[62%_54%] lg:object-[66%_54%]`}
            />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#171614]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#171614]/92 via-[#171614]/80 to-[#171614]/42 sm:bg-gradient-to-r sm:from-[#171614]/96 sm:via-[#171614]/82 sm:to-[#171614]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#171614]/55 via-transparent to-transparent"
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className={`${styles.heroBreadcrumb} mb-8 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.2em] text-accent sm:text-xs`}
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span aria-hidden="true" className="text-white/35">
              /
            </span>
            <span aria-current="page" className="text-white/75">
              Sustainability
            </span>
          </nav>

          <div className="my-auto max-w-4xl pb-6">
            <p className={`${styles.heroEyebrow} mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent sm:text-xs`}>
              <span aria-hidden="true" className="h-px w-9 bg-accent" />
              Materials · Energy · Community
            </p>
            <h1 className={`${styles.heroTitle} max-w-4xl text-[clamp(2rem,6vw,6.2rem)] font-semibold leading-[1.08] tracking-[-0.025em]`}>
              <span className={styles.heroTitleMask}>
                <span className={styles.heroTitleLine} style={{ '--hero-delay': '0.72s' } as CSSProperties}>Better choices</span>
              </span>
              <span className={styles.heroTitleMask}>
                <span className={`${styles.heroTitleLine} text-white/90`} style={{ '--hero-delay': '0.92s' } as CSSProperties}>for what comes&nbsp;next.</span>
              </span>
            </h1>
            <p className={`${styles.heroDescription} mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base`}>
              From material exploration to solar energy and local environmental
              initiatives, Fashion Knits is working across the choices that
              shape responsible apparel manufacturing.
            </p>
          </div>
          <div className={styles.scrollCue} aria-hidden="true">
            <span className={styles.scrollCueLine} />
            <span className={styles.scrollCueDot} />
          </div>
        </div>
      </section>

      <section
        data-motion-section="materials"
        aria-labelledby="material-guidance-title"
        className={`${styles.materialSection} py-20 lg:py-28`}
      >
        <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-10">
          <figure data-motion-image className={`${styles.imageReveal} w-full overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5] lg:col-span-5 lg:sticky lg:top-28`}>
            <div className="relative aspect-[4/5]">
              <Image
                src="/assets/sustainability/provided-textile-reuse.webp"
                alt="Textile offcuts beside a patchwork garment made from joined fabric panels"
                fill
                sizes="(max-width: 1023px) 90vw, 40vw"
                className="object-cover"
              />
            </div>
          </figure>
          <div className="lg:col-span-7">
            <p data-motion-reveal="left" className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#907348]" style={{ '--motion-order': 0 } as CSSProperties}>
              Material direction
            </p>
            <h2
              id="material-guidance-title"
              data-motion-reveal="left"
              style={{ '--motion-order': 1 } as CSSProperties}
              className="text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[1.08] tracking-[-0.025em]"
            >
              Beyond cotton.{' '}
              <span className="text-[#8d8980]">Into man-made fibres.</span>
            </h2>
            <p data-motion-reveal="left" style={{ '--motion-order': 2 } as CSSProperties} className="mt-4 text-sm leading-6 text-[#201f1c]/65">
              Exploring polyester, nylon, viscose and blended knitwear solutions
              to meet evolving apparel requirements.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {MATERIAL_GUIDANCE.map(({ icon: Icon, label, title, detail }, index) => (
                <li
                  key={title}
                  data-motion-reveal="rise"
                  style={{ '--motion-order': 3 + index } as CSSProperties}
                  className="rounded-[0.9rem] border border-[#201f1c]/10 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#907348]">
                      {label}
                    </span>
                    <Icon
                      aria-hidden="true"
                      className="h-5 w-5 text-[#907348]"
                    />
                  </div>
                  <h3 className="mt-5 text-xl font-medium leading-tight tracking-[-0.04em]">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#201f1c]/65">
                    {detail}
                  </p>
                </li>
              ))}
            </ul>
            <p data-motion-reveal="rise" style={{ '--motion-order': 5 } as CSSProperties} className="mt-4 text-xs leading-5 text-[#201f1c]/55">
              Performance-related requirements remain subject to buyer
              specifications and supporting evidence.
            </p>
          </div>
        </div>
      </section>

      <section
        data-motion-section="energy"
        aria-labelledby="energy-title"
        className={`${styles.energySection} border-y border-white/10 bg-[#171614] py-20 text-white lg:py-28`}
      >
        <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
          <div className="mb-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p data-motion-reveal="left" style={{ '--motion-order': 0 } as CSSProperties} className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d1b373]">
                <Sun aria-hidden="true" className="h-4 w-4" />
                Energy &amp; infrastructure
              </p>
              <h2
                id="energy-title"
                data-motion-reveal="left"
                style={{ '--motion-order': 1 } as CSSProperties}
                className="text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[1.08] tracking-[-0.025em]"
              >
                Solar at Fashion Knits{' '}
                <span className="text-white/45">and Netaji Apparel Park.</span>
              </h2>
            </div>
            <p data-motion-reveal="right" style={{ '--motion-order': 2 } as CSSProperties} className="text-sm leading-6 text-white/65 lg:col-span-5">
              The Fashion Knits factory at Netaji Apparel Park has a rooftop
              solar power system, alongside shared park infrastructure.
            </p>
          </div>
          <div className="grid items-stretch gap-4 lg:grid-cols-2">
            <article data-motion-reveal="rise" style={{ '--motion-order': 0 } as CSSProperties} className="flex h-full flex-col overflow-hidden rounded-[1rem] border border-white/10 bg-white/[0.035]">
              <div data-motion-image className={`${styles.imageReveal} relative aspect-[16/10]`}>
                <Image
                  src="/assets/environment/fashion-knits-rooftop-solar.webp"
                  alt="Rooftop solar panels at the Netaji Apparel Park factory"
                  fill
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 p-5 sm:p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#d1b373]">
                  Fashion Knits factory
                </p>
                <h3 className="mt-2 text-2xl font-medium tracking-[-0.04em]">
                  200 kWp rooftop solar
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  A 200 kWp rooftop solar power system is installed at the
                  Netaji Apparel Park factory.
                </p>
              </div>
            </article>
            <article data-motion-reveal="rise" style={{ '--motion-order': 1 } as CSSProperties} className="flex h-full flex-col overflow-hidden rounded-[1rem] border border-white/10 bg-white/[0.035]">
              <div data-motion-image className={`${styles.imageReveal} relative aspect-[16/10]`}>
                <Image
                  src="/assets/environment/netaji-apparel-park-aerial.webp"
                  alt="Solar and shared infrastructure at Netaji Apparel Park"
                  fill
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 p-5 sm:p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#d1b373]">
                  Shared park infrastructure
                </p>
                <h3 className="mt-2 text-2xl font-medium tracking-[-0.04em]">
                  3.4 MW solar plant
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  The Netaji Apparel Park solar plant generates approximately
                  3.4 MW for factories across the park. The shared electrical
                  infrastructure also includes a TNEB 110/11 kV substation
                  serving surrounding consumers and supporting wind generation
                  transmission.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section
        data-motion-section="water"
        aria-labelledby="water-title"
        className={`${styles.waterSection} py-20 lg:py-28`}
      >
        <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-10">
          <div className="lg:col-span-5">
            <p data-motion-reveal="left" style={{ '--motion-order': 0 } as CSSProperties} className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#907348]">
              <Droplets aria-hidden="true" className="h-4 w-4" />
              Water treatment
            </p>
            <h2
              id="water-title"
              data-motion-reveal="left"
              style={{ '--motion-order': 1 } as CSSProperties}
              className="text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[1.08] tracking-[-0.025em]"
            >
              Treat water for{' '}
              <span className="text-[#8d8980]">landscape reuse.</span>
            </h2>
            <p data-motion-reveal="left" style={{ '--motion-order': 2 } as CSSProperties} className="mt-5 text-sm leading-7 text-[#201f1c]/65">
              The sewage treatment process uses Fluidized Attached Growth
              Process. Treated water is reused for gardening, landscaping and
              maintaining green spaces.
            </p>
          </div>
          <figure data-motion-image className={`${styles.imageReveal} relative mx-auto aspect-[4/3] w-full max-w-[357px] overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5] lg:col-span-7 lg:mx-0 lg:justify-self-end`}>
            <Image
              src="/assets/environment/wastewater-treatment.webp"
              alt="Sewage treatment plant and water treatment tanks"
              fill
              quality={90}
              sizes="(max-width: 399px) calc(100vw - 3rem), 357px"
              className="object-cover"
            />
          </figure>
        </div>
      </section>

      <section
        data-motion-section="community"
        aria-labelledby="community-title"
        className={`${styles.communitySection} border-y border-charcoal/10 bg-white py-20 lg:py-28`}
      >
        <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
          <div className="mb-8 grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p data-motion-reveal="left" style={{ '--motion-order': 0 } as CSSProperties} className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#907348]">
                <Leaf aria-hidden="true" className="h-4 w-4" />
                Afforestation &amp; community
              </p>
              <h2
                id="community-title"
                data-motion-reveal="left"
                style={{ '--motion-order': 1 } as CSSProperties}
                className="text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[1.08] tracking-[-0.025em]"
              >
                Growing a greener{' '}
                <span className="text-[#8d8980]">Tiruppur.</span>
              </h2>
              <p data-motion-reveal="left" style={{ '--motion-order': 2 } as CSSProperties} className="mt-5 text-sm leading-6 text-[#201f1c]/65">
                Fashion Knits took part in regional tree-planting work and
                supports a community shaped by long-running environmental
                projects.
              </p>
            </div>
            <div className="grid w-full max-w-[39rem] grid-cols-[1fr_1fr_1.4fr] gap-2 sm:gap-4 lg:col-span-7 lg:justify-self-end">
              <figure data-motion-image className={`${styles.imageReveal} relative h-[clamp(15rem,45vw,22rem)] overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5]`}>
                <Image
                  src="/assets/sustainability/provided-seedling.webp"
                  alt="Hands holding rich soil around a young green seedling"
                  fill
                  sizes="(max-width: 639px) 28vw, (max-width: 1023px) 28vw, 18vw"
                  className="object-cover"
                />
              </figure>
              <figure data-motion-image className={`${styles.imageReveal} relative h-[clamp(15rem,45vw,22rem)] overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5]`}>
                <Image
                  src="/assets/sustainability/provided-foliage-cycle.webp"
                  alt="Dense green foliage arranged in the shape of a circular recycling symbol"
                  fill
                  sizes="(max-width: 639px) 28vw, (max-width: 1023px) 28vw, 18vw"
                  className="object-cover"
                />
              </figure>
              <figure data-motion-image className={`${styles.imageReveal} relative h-[clamp(15rem,45vw,22rem)] overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5]`}>
                <Image
                  src="/assets/sustainability/community-tree-planting-event.webp"
                  alt="Participants gather around a newly planted sapling at an outdoor tree-planting event in Tiruppur"
                  fill
                  sizes="(max-width: 639px) 36vw, (max-width: 1023px) 36vw, 24vw"
                  className="object-cover object-[50%_52%]"
                />
              </figure>
            </div>
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <figure data-motion-reveal="rise" style={{ '--motion-order': 0 } as CSSProperties} className="flex h-full flex-col overflow-hidden rounded-[1rem] border border-charcoal/10 bg-[#e3ded5]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/assets/environment/tree-planting-campaign.webp"
                  alt="Community participants in a tree-planting campaign in Tiruppur"
                  fill
                  sizes="(max-width: 1023px) 100vw, 40vw"
                  className={`${styles.communityPhoto} object-cover`}
                />
              </div>
              <figcaption className="flex-1 p-5 sm:p-6">
                <h3 className="text-xl font-medium">Vanathukkul Tiruppur</h3>
                <p className="mt-2 text-sm leading-6 text-charcoal/65">
                  Fashion Knits initiated and took part in the campaign,
                  planting nearly 125,000 trees over a two-year period.
                </p>
              </figcaption>
            </figure>
            <article data-motion-reveal="right" style={{ '--motion-order': 1 } as CSSProperties} className="flex h-full flex-col rounded-[1rem] border border-charcoal/10 bg-[#f7f5f1] p-5 sm:p-7">
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#907348]">
                VETRY · Tiruppur community work
              </p>
              <h3 className="mt-3 text-2xl font-medium tracking-[-0.04em]">
                Environmental projects with a long local history.
              </h3>
              <p className="mt-3 text-sm leading-6 text-charcoal/65">
                VETRY is a Tiruppur NGO formed by local business leaders in
                2004. Its work includes constructing a check dam across the
                Noyyal River in 2006, reviving the Andipalayam PWD Tank after 30
                years, and developing the Iduvampalayam Government Higher
                Secondary School campus in 2008, which serves 3,000 students.
              </p>
              <dl className="mt-auto grid gap-3 border-t border-charcoal/10 pt-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#907348]">
                    Trees planted
                  </dt>
                  <dd className="mt-2 text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
                    1,585,000
                  </dd>
                  <dd className="text-xs text-charcoal/60">
                    Across Tiruppur District, 2015–2024
                  </dd>
                </div>
                <div>
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#907348]">
                    Ongoing program
                  </dt>
                  <dd className="mt-2 text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
                    200,000 trees
                  </dd>
                  <dd className="text-xs text-charcoal/60">
                    Annual planting target
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-[10px] leading-4 text-charcoal/50">
                District-wide figures. Fashion Knits&apos; own contribution is shown at left (Vanathukkul Tiruppur).
              </p>
            </article>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-5 rounded-2xl bg-neutral-900 px-6 py-8 text-white sm:px-8 lg:flex-row lg:items-center lg:px-10 lg:py-9">
            <h2 className="max-w-3xl text-3xl font-medium leading-[1.08] tracking-[-0.025em]">
              Have a material or responsibility brief to discuss?
            </h2>
            <Link
              href="/#contact"
              className={`${styles.ctaLink} inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-accent px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-charcoal transition-colors hover:bg-[#e0c38d]`}
            >
              Talk with our team{' '}
              <ArrowRight aria-hidden="true" className={`${styles.ctaArrow} h-4 w-4`} />
            </Link>
          </div>
        </div>
      </section>
      <SustainabilityPageMotion />
    </div>
  );
}
