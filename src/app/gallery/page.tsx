import type { Metadata } from 'next';
import { V2Loader } from '@/components/v2/V2Loader';

export const metadata: Metadata = {
  title: '3D Accra Atelier Gallery — Tailored by Akonwaa',
  description:
    'Interactive Three.js curved couture hall with warm bronze frames, dynamic currency plaques, tap-to-focus portrait glides, and direct WhatsApp ordering.'
};

export default function GalleryPage() {
  return <V2Loader />;
}
