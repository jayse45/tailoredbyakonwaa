import type { Metadata } from 'next';
import { HisHersPageClient } from '@/components/pages/HisHersPageClient';

export const metadata: Metadata = {
  title: 'His & Hers Bespoke Studio — Tailored by Akonwaa',
  description:
    'Design coordinated couple ensembles cut from one shared textile for weddings, thanksgivings, and traditional engagements.'
};

export default function HisHersPage() {
  return <HisHersPageClient />;
}
