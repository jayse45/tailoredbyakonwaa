import type { Metadata } from 'next';
import { FabricsPageClient } from '@/components/pages/FabricsPageClient';

export const metadata: Metadata = {
  title: 'Luxury Fabrics by the Yard — Tailored by Akonwaa',
  description:
    'Curated African wax prints, duchess satin, suiting twill, and woven Kente accents. Order by the yard or commission custom tailoring.'
};

export default function FabricsPage() {
  return <FabricsPageClient />;
}
