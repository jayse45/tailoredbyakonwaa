'use client';

import dynamic from 'next/dynamic';

const V2GalleryClient = dynamic(() => import('./V2GalleryClient'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#1A1A1A',
        color: '#F5F5F5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        fontFamily: 'var(--font-sans), system-ui, sans-serif', fontWeight: 600,
        fontSize: 11,
        letterSpacing: '0.16em',
        textTransform: 'uppercase'
      }}
    >
      <span style={{ color: '#C9B295' }}>Entering</span>
      <span>Akonwaa Atelier…</span>
    </div>
  )
});

export function V2Loader() {
  return <V2GalleryClient />;
}
