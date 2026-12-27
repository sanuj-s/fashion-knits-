import type { Metadata } from 'next';
import { AboutClient } from './AboutClient';
import { SmoothScroll } from '@/components/providers/SmoothScroll';
import { Footer } from '@/components/sections/Footer';

export const metadata: Metadata = {
  title: 'About Fashion Knits | Knitwear Manufacturing in Tiruppur',
  description:
    "Follow Fashion Knits' story since 1990 in Tiruppur, India: three manufacturing locations, in-house pattern cutting and decoration, leadership, and responsible production.",
  keywords: [
    'About Fashion Knits',
    'Tiruppur knitwear manufacturer',
    'knitwear production Tiruppur',
    'Netaji Apparel Park unit 1',
    'apparel manufacturing Tiruppur',
  ],
};

export default function AboutPage() {
  return (
    <>
      <SmoothScroll>
        <AboutClient />
      </SmoothScroll>
      <Footer />
    </>
  );
}
