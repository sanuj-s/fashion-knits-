import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import heroStyles from './QualityHero.module.css';
import { QualityExperience } from './QualityExperience';

export function QualityClient() {
  return (
    <div className="overflow-hidden bg-[#f2efe9] text-[#24221e]">
        <section className={heroStyles.hero}>
          <div className={heroStyles.photoLayer}>
            <Image
              src="/assets/images/quality-modern-factory-inspection.webp"
              alt="White-gloved inspector examining navy knit fabric at a textile quality station in a modern factory"
              fill
              priority
              sizes="100vw"
              quality={85}
              className={heroStyles.photoImage}
            />
            <div aria-hidden="true" className={heroStyles.photoShade} />
          </div>

          <nav aria-label="Breadcrumb" className={heroStyles.breadcrumb}>
            <Link href="/" className="rounded-md transition-colors hover:text-[#e0c58f] focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d2b473]">Home</Link>
            <span aria-hidden="true" className="text-white/40">/</span>
            <span aria-current="page" className="text-white">Quality</span>
          </nav>

          <div className={heroStyles.contentFrame}>
            <div className={heroStyles.copyBlock}>
              <div className={heroStyles.panelContent}>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#c9a96e]/40 bg-[#c9a96e]/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[#c9a96e]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#c9a96e]" />
                  Quality &amp; product assurance
                </p>
                <h1 className="mt-6 text-[clamp(2rem,3.4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
                  <span className="block text-white">Every detail</span>
                  <span className="block text-[#cfc8bd]">starts with the standard.</span>
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 [text-wrap:balance] lg:text-lg">
                  From fabric and fit to construction and finishing, garment quality begins with a clear brief, agreed specifications and attention to the details that matter to the buyer.
                </p>
                <div className={`${heroStyles.actions} mt-8 flex flex-wrap items-center gap-x-6 gap-y-4`}>
                  <Link href="/get-a-quote" className={`${heroStyles.primaryButton} group inline-flex items-center gap-4 whitespace-nowrap rounded-full bg-[#c9a96e] py-2 pl-6 pr-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-black`}>
                    Discuss your quality requirements
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-black text-[#c9a96e]">
                      <ArrowUpRight aria-hidden="true" className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                  <a href="#quality-journey" className={`${heroStyles.secondaryLink} group inline-flex items-center gap-2 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.14em] text-white/85`}>
                    Explore our quality approach
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
                <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                  <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80"><span className="text-[#c9a96e]">01</span> Fabric</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80"><span className="text-[#c9a96e]">02</span> Fit</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80"><span className="text-[#c9a96e]">03</span> Construction</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80"><span className="text-[#c9a96e]">04</span> Finishing</span>
                </div>
              </div>
            </div>
            <div className={heroStyles.disclaimer}>
              Illustrative image · not a Fashion Knits facility photograph
            </div>
          </div>
        </section>
      <QualityExperience />
    </div>
  );
}
