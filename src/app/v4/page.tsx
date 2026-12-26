import type { Metadata } from 'next';
import { V4LookWall } from '@/components/v4/V4LookWall';

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — V4 Infinite Lookbook Wall',
  description:
    'Endless swipeable couture archive wall with fly-open bespoke product stage, custom measurement configurator, and direct WhatsApp ordering.'
};

export default function V4Page() {
  return <V4LookWall />;
}
