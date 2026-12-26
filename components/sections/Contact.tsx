'use client';

import { COMPANY_EMAIL, COMPANY_PHONE } from '@/src/data/company-contact';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, MapPin, Loader2, Mail, Phone } from 'lucide-react';

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

interface SelectedGarmentContext {
  id: string;
  name: string;
  category: string;
  fabric?: string;
  color?: string;
  customizations?: string;
}

function formatSelectedGarmentDetails(garment?: SelectedGarmentContext) {
  if (!garment) return '';
  return [
    `Selected showroom style: ${garment.name}`,
    `Style reference ID: ${garment.id}`,
    `Product category: ${garment.category}`,
    garment.fabric ? `Proposed fabric direction: ${garment.fabric}` : '',
    garment.color ? `Proposed colorway: ${garment.color}` : '',
    garment.customizations ? `Customisation topics: ${garment.customizations}` : '',
  ].filter(Boolean).join('\n');
}

const INITIAL_FORM = {
  name: '',
  company: '',
  email: '',
  phone: '',
  country: '',
  freightMode: '',
  productInterest: '',
  targetQuantity: '',
  message: '',
};

const PRODUCT_INTEREST_OPTIONS = [
  "Men's apparel",
  "Women's apparel",
  "Kids' apparel",
  'Babies & toddler',
  'T-Shirts',
  'Polos',
  'Sweatshirts',
  'Hoodies',
  'Sportswear & active',
  'Casualwear / loungewear',
  'Kidswear & babywear',
  'Custom programs / OEM',
];

const PRODUCT_INTEREST_ALIASES: Record<string, string> = {
  'casualwear & lounge': 'Casualwear / loungewear',
  'custom programs & oem': 'Custom programs / OEM',
};

function normalizeProductInterest(value: string | null | undefined) {
  if (!value) return null;
  const normalized = value.trim().toLocaleLowerCase();
  return PRODUCT_INTEREST_OPTIONS.find((option) => option.toLocaleLowerCase() === normalized)
    ?? PRODUCT_INTEREST_ALIASES[normalized]
    ?? null;
}

export function Contact({
  context = 'general',
  initialProductInterest,
  initialGarment,
  initialCountry,
  initialFreightMode,
}: {
  context?: 'general' | 'export';
  initialProductInterest?: string;
  initialGarment?: SelectedGarmentContext;
  initialCountry?: string;
  initialFreightMode?: string;
}) {
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_FORM,
    country: initialCountry ?? '',
    freightMode: initialFreightMode === 'sea' || initialFreightMode === 'air' ? initialFreightMode : '',
    productInterest: normalizeProductInterest(initialProductInterest) ?? INITIAL_FORM.productInterest,
    message: formatSelectedGarmentDetails(initialGarment),
  }));
  const [status, setStatus] = useState<FormStatus>('idle');
  const [responseMessage, setResponseMessage] = useState('');
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleProductInterest = (event: Event) => {
      const productInterest = normalizeProductInterest((event as CustomEvent<string>).detail);
      if (productInterest) setFormData((previous) => ({ ...previous, productInterest }));
    };
    window.addEventListener('fashion-knits:product-interest', handleProductInterest);
    return () => {
      window.removeEventListener('fashion-knits:product-interest', handleProductInterest);
    };
  }, []);

  useEffect(() => {
    if (status === 'success' || status === 'error') feedbackRef.current?.focus();
  }, [status]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setResponseMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data: { success?: boolean; error?: string; message?: string } = await response.json();
      if (!response.ok || data.success !== true) {
        setStatus('error');
        setResponseMessage(data.error || 'Your enquiry could not be sent. Please try again.');
        return;
      }
      setStatus('success');
      setResponseMessage(data.message || 'Your enquiry was sent for delivery.');
    } catch {
      setStatus('error');
      setResponseMessage('We couldn’t confirm that your enquiry was sent. Check your connection and try again.');
    }
  };

  const inputClassName = 'h-12 w-full rounded-lg border border-[#d8d5cd] bg-[#faf9f6] px-4 text-base text-[#25231f] outline-none transition placeholder:text-[#77736c] focus:border-[#987642] focus:bg-white focus:ring-2 focus:ring-[#aa8953]/20';
  const labelClassName = 'mb-2 block text-sm font-semibold text-[#302d27]';

  return (
    <section id="contact" className="bg-[#eeece6] px-4 py-8 text-[#25231f] sm:px-8 sm:py-12 lg:px-12 lg:py-16">
      <div className="mx-auto grid max-w-[88rem] overflow-hidden rounded-[1.5rem] border border-[#d9d5ca] bg-white shadow-[0_22px_65px_rgba(40,34,24,0.09)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        <aside className="flex flex-col bg-[#24231f] text-[#f8f5ed]">
          <div className="relative aspect-[16/9] overflow-hidden bg-[#343128] lg:aspect-[1.55]">
            <Image
              src="/assets/enquiry/knitwear-studio.webp"
              alt="Original studio render of folded knitwear and material swatches"
              fill priority sizes="(max-width: 1023px) 100vw, 42vw"
              className="object-cover object-center"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#24231f]/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#24231f]/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm sm:bottom-6 sm:left-8">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#e0bd7b]" /> Tiruppur, India
            </div>
          </div>
          <div className="flex flex-1 flex-col px-6 pb-7 pt-7 sm:px-9 sm:pb-9 sm:pt-8 lg:px-10">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.17em] text-[#d9b77a]">
              <span aria-hidden="true" className="h-px w-8 bg-[#d9b77a]" /> Buyer enquiries
            </p>
            <h1 className="mt-4 max-w-md text-[clamp(2.25rem,4vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.055em]">
              Let’s discuss your next collection.
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-[#f8f5ed]/70">
              {context === 'export' ? 'Share your export requirements and destination with our team.' : 'Share your garment brief with our team to discuss sampling and production.'}
            </p>
            <div className="mt-7 border-t border-white/15 pt-5 lg:mt-auto">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#d9b77a]">Contact Fashion Knits</p>
              <div className="flex flex-col items-start gap-3">
                <a href={COMPANY_PHONE.href} className="inline-flex items-center gap-3 text-sm font-medium transition-colors hover:text-[#e6c184] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9b77a]">
                  <Phone aria-hidden="true" className="h-4 w-4 text-[#d9b77a]" /> {COMPANY_PHONE.display}
                </a>
                <a href={`mailto:${COMPANY_EMAIL}`} className="inline-flex items-center gap-3 break-all text-sm font-medium transition-colors hover:text-[#e6c184] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9b77a]">
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-[#d9b77a]" /> {COMPANY_EMAIL}
                </a>
              </div>
            </div>
          </div>
        </aside>

        <div className="px-6 py-7 sm:px-10 sm:py-10 lg:px-[clamp(2rem,4vw,4.5rem)] lg:py-11">
          <header className="mb-7 border-b border-[#e3dfd5] pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80643b]">Fashion Knits</p>
            <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">Enquiry form</h2>
            <p className="mt-2 text-sm leading-6 text-[#5e5a51]">A few details will help us understand your requirements.</p>
          </header>
          {status === 'success' ? (
            <div ref={feedbackRef} tabIndex={-1} role="status" className="rounded-xl bg-[#f1eee5] p-5 outline-none">
              <div className="flex items-center gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="h-5 w-5 text-[#80643b]" /> Enquiry sent</div>
              <p className="mt-2 text-sm leading-6 text-[#25231f]/70">{responseMessage}</p>
              <button type="button" onClick={() => { setStatus('idle'); setFormData({ ...INITIAL_FORM }); }} className="mt-4 text-sm font-semibold underline underline-offset-4">Send another enquiry</button>
            </div>
          ) : (
            <form id="contact-form" onSubmit={handleSubmit} aria-label="Buyer enquiry" aria-busy={status === 'loading'} className="space-y-5">
              {initialGarment && <p className="rounded-lg bg-[#f4f0e7] px-4 py-3 text-sm">Selected style <strong>{initialGarment.name}</strong></p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="contact-name" className={labelClassName}>Your name</label><input id="contact-name" name="name" required autoComplete="name" maxLength={120} value={formData.name} onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))} className={inputClassName} placeholder="Full name" /></div>
                <div><label htmlFor="contact-company" className={labelClassName}>Company</label><input id="contact-company" name="company" required autoComplete="organization" maxLength={160} value={formData.company} onChange={(event) => setFormData((prev) => ({ ...prev, company: event.target.value }))} className={inputClassName} placeholder="Company or brand" /></div>
                <div><label htmlFor="contact-email" className={labelClassName}>Work email</label><input id="contact-email" name="email" required type="email" autoComplete="email" maxLength={254} value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} className={inputClassName} placeholder="you@company.com" /></div>
                <div><label htmlFor="contact-country" className={labelClassName}>Country</label><input id="contact-country" name="country" required autoComplete="country-name" maxLength={100} value={formData.country} onChange={(event) => setFormData((prev) => ({ ...prev, country: event.target.value }))} className={inputClassName} placeholder="Your country" /></div>
              </div>
              <div><label htmlFor="contact-message" className={labelClassName}>Your requirements</label><textarea id="contact-message" name="message" required rows={4} maxLength={3000} value={formData.message} onChange={(event) => setFormData((prev) => ({ ...prev, message: event.target.value }))} placeholder="Product, quantity and timeline, if known" className="w-full resize-y rounded-lg border border-[#d8d5cd] bg-[#faf9f6] px-4 py-3 text-base leading-6 outline-none placeholder:text-[#77736c] focus:border-[#987642] focus:bg-white focus:ring-2 focus:ring-[#aa8953]/20" /></div>
              <details className="text-sm">
                <summary className="w-fit cursor-pointer font-medium text-[#695633]">Add a phone number (optional)</summary>
                <div className="mt-3"><label htmlFor="contact-phone" className={labelClassName}>Phone</label><input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={50} value={formData.phone} onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))} className={inputClassName} placeholder="Include country code" /></div>
              </details>
              {status === 'error' && <div ref={feedbackRef} tabIndex={-1} role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800 outline-none"><strong className="mb-1 block">Enquiry not confirmed</strong>{responseMessage}</div>}
              <div className="border-t border-[#e3dfd5] pt-5">
                <button type="submit" disabled={status === 'loading'} className="inline-flex min-h-12 items-center justify-center gap-4 rounded-full bg-[#d3b476] px-6 text-sm font-semibold text-[#25231f] transition hover:bg-[#e2c58b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80643b] disabled:opacity-60">
                  {status === 'loading' ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="h-4 w-4" />}
                  {status === 'loading' ? 'Sending…' : 'Send enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
