import type { Metadata } from 'next';
import './globals.css';
import { BrandProvider } from '@/context/BrandContext';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';
import { PageViewTracker } from '@/components/PageViewTracker';
import { fetchServerBootstrap } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Maha Lakshmi Divine Fragrances | Experience the Divine Fragrance',
    template: '%s | Maha Lakshmi Divine Fragrances',
  },
  description:
    'Experience the divine fragrance with Maha Lakshmi Divine Fragrances. Pure spiritual fabric sprays, sacred sandalwood mists, and long-lasting air fresheners crafted in Sangli, Maharashtra.',
  keywords: [
    'Maha Lakshmi Divine Fragrances',
    'fabric spray',
    'air freshener',
    'spiritual fragrance',
    'pooja room spray',
    'sandalwood spray',
    'Sangli fragrances',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Maha Lakshmi Divine Fragrances',
    title: 'Maha Lakshmi Divine Fragrances | Experience the Divine Fragrance',
    description:
      'Premium spiritual fabric sprays and long-lasting air fresheners. Enquire directly on WhatsApp.',
    images: [{ url: '/images/hero-home-banner.jpg', width: 1200, height: 630 }],
  },
  icons: {
    icon: '/images/brand-logo-official.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: initialBootstrap, fromServer } = await fetchServerBootstrap();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#D9A52E]/30 selection:text-[#250303]">
        <BrandProvider initialBootstrap={initialBootstrap} initialFromServer={fromServer}>
          <PageViewTracker />
          {children}
          <FloatingWhatsApp />
        </BrandProvider>
      </body>
    </html>
  );
}
