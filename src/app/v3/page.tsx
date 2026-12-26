import type { Metadata } from 'next';
import { V3Loader } from '@/components/v3/V3Loader';

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — V3 Liquid-Silk Editorial Atelier',
  description:
    'Interactive liquid-silk WebGL2 couture portrait experience by Hannabel Akonwaa Mensah. Touch or glide across garments, explore the 9-look archive, and book directly on WhatsApp.'
};

export default function V3Page() {
  return <V3Loader />;
}
