import './globals.css';
import { Fraunces, DM_Sans } from 'next/font/google';

const serif = Fraunces({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com';

export const metadata = {
  metadataBase: new URL(site),
  title: 'DALOU IMBISS Pizza & Döner in Tegernheim | Speisekarte',
  description: 'Döner, Dürüm, Pizza, Burger und mehr in Tegernheim bei Regensburg. Speisekarte ansehen, anrufen oder online bestellen.',
  openGraph: { title: 'DALOU IMBISS Pizza & Döner', description: 'Döner, Dürüm und Pizza in Tegernheim.', type: 'website', locale: 'de_DE' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0a' };

export default function RootLayout({ children }) {
  const ld = {
    '@context': 'https://schema.org', '@type': 'FastFoodRestaurant', name: 'Dalou Pizza & Döner',
    address: { '@type': 'PostalAddress', streetAddress: 'Gewerbegebiet Nord 3', postalCode: '93105', addressLocality: 'Tegernheim', addressCountry: 'DE' },
    telephone: '+49 176 63494919', servesCuisine: ['Döner', 'Pizza', 'Burger'],
    openingHours: ['Mo-Fr 11:00-20:00'],
  };
  return (
    <html lang="de" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        {children}
      </body>
    </html>
  );
}
