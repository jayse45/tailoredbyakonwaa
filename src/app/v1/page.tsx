import type { Metadata } from 'next';
import { V1Storefront } from '@/components/v1/V1Storefront';

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — Runway Depth Lookbook & Storefront (V1)',
  description:
    'Mobile-first bespoke tailoring lookbook by Tailored by Akonwaa. Swipe the runway, configure custom measurements, explore fabrics by the yard, and order directly on WhatsApp.'
};

export default function V1Page() {
  return <V1Storefront />;
}
