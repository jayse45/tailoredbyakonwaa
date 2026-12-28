import type { Metadata } from 'next';
import { TailoringPageClient } from '@/components/pages/TailoringPageClient';

export const metadata: Metadata = {
  title: 'Bespoke Tailoring — Tailored by Akonwaa',
  description:
    'Explore all 9 signature made-to-measure silhouettes crafted in Accra—occasionwear, corsets, executive suiting, His & Hers sets, and menswear.'
};

export default function TailoringPage() {
  return <TailoringPageClient />;
}
