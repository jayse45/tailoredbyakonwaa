import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BookPageClient } from '@/components/pages/BookPageClient';

export const metadata: Metadata = {
  title: 'Book Custom Tailoring — Tailored by Akonwaa',
  description:
    'Send your silhouette, fabric choice, event date, and UK size or custom inches directly to Hannabel on WhatsApp.'
};

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100svh',
            background: '#F5F5F5',
            color: '#1A1A1A',
            display: 'grid',
            placeItems: 'center',
            fontSize: 13,
            fontWeight: 600
          }}
        >
          Loading booking form…
        </div>
      }
    >
      <BookPageClient />
    </Suspense>
  );
}
