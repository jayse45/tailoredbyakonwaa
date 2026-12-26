import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Mono, Newsreader, Oswald, Plus_Jakarta_Sans } from 'next/font/google';
import { AtelierProvider } from '@/context/AtelierContext';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-cormorant'
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
  variable: '--font-jakarta'
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono'
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600'],
  display: 'swap',
  variable: '--font-oswald'
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-newsreader'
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
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${dmMono.variable} ${oswald.variable} ${newsreader.variable}`}
    >
      <body>
        <AtelierProvider>{children}</AtelierProvider>
      </body>
    </html>
  );
}
