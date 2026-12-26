import type { Metadata } from 'next';
import { V2Loader } from '@/components/v2/V2Loader';

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — 3D Accra Atelier Gallery (V2)',
  description:
    'Walk inside Tailored by Akonwaa’s 3D curved couture gallery. Mobile-friendly Three.js salon featuring bronze-framed bespoke looks, custom measurements, and direct WhatsApp checkout.'
};

export default function V2Page() {
  return <V2Loader />;
}
