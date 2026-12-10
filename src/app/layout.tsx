import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans } from 'next/font/google';
import './globals.css';

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
});

const ibmSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-latin',
});

export const metadata: Metadata = {
  title: 'أثَرْ | ATHAR — منصة صون ورقمنة التراث',
  description: 'منظومة متكاملة لرقمنة الآثار وحمايتها تقنياً بسجل تدقيق مشفر ومراقبة ذكية',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ibmArabic.variable} ${ibmSans.variable}`}>
      <body className="font-sans antialiased bg-[#161314] text-[#FAF8F5]">{children}</body>
    </html>
  );
}
