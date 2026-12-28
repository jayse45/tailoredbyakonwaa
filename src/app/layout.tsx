import type { Metadata, Viewport } from 'next';
import { DM_Serif_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { MetaPixel } from '@/components/site/MetaPixel';
import { AtelierProvider } from '@/context/AtelierContext';
import './globals.css';

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif'
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans'
});

const SITE_URL = 'https://tailoredbyakonwaa.vercel.app';
const SITE_TITLE = 'Tailored by Akonwaa — Bespoke Tailoring & Couture Atelier, Accra';
const SITE_DESCRIPTION =
  'Architectural made-to-measure tailoring, curated African textiles by the yard, His & Hers bespoke sets, and 3D Accra Atelier Gallery. Roman Hills, Sowutuom — Accra & Worldwide DHL.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1A1A1A'
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/assets/logos/logo-icon-dark.png',
    apple: '/assets/logos/logo-icon-dark.png'
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Tailored by Akonwaa',
    type: 'website',
    locale: 'en_GH',
    images: [
      {
        url: '/assets/og-tailored-by-akonwaa.jpg',
        width: 1200,
        height: 630,
        alt: SITE_TITLE
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/assets/og-tailored-by-akonwaa.jpg']
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${jakarta.variable}`}>
      <body>
        <MetaPixel />
        <AtelierProvider>{children}</AtelierProvider>
      </body>
    </html>
  );
}
