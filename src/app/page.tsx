import type { Metadata } from 'next';
import { HomeExperience } from '@/components/home/HomeExperience';

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — Bespoke Tailoring, Fabrics & Accra Atelier',
  description:
    'Architectural made-to-measure tailoring, curated African textiles by the yard, His & Hers bespoke studio, and interactive 3D couture gallery in Sowutuom, Accra.'
};

export default function HomePage() {
  return <HomeExperience />;
}
