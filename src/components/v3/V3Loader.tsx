'use client';

import dynamic from 'next/dynamic';

const V3LiquidAtelier = dynamic(
  () => import('./V3LiquidAtelier').then((m) => m.V3LiquidAtelier),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          minHeight: '100svh',
          background: '#1A1A1A',
          color: '#F5F5F5',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600,
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase'
        }}
      >
        Preparing Liquid-Silk Atelier…
      </div>
    )
  }
);

export function V3Loader() {
  return <V3LiquidAtelier />;
}
