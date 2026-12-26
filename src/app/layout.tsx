import type { Metadata, Viewport } from 'next';
import { DM_Serif_Display, Plus_Jakarta_Sans } from 'next/font/google';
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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1A1A1A'
};

export const metadata: Metadata = {
  title: 'Tailored by Akonwaa — Bespoke Tailoring & Couture Atelier, Accra',
  description:
    'Mobile-first bespoke tailoring storefront and 3D Accra Atelier Gallery by Hannabel Akonwaa Mensah. Roman Hills, Sowutuom — Accra & Worldwide DHL.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${jakarta.variable}`}>
      <body>
        <AtelierProvider>{children}</AtelierProvider>
      </body>
    </html>
  );
}
