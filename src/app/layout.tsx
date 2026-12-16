import { SITE } from '@/lib/site';
import type { Metadata, Viewport } from 'next';
import { Anek_Devanagari, Anek_Latin } from 'next/font/google';
import './globals.css';

const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--f-anek' });
const deva = Anek_Devanagari({ subsets: ['devanagari'], variable: '--f-deva', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'AXIOM Institute, Kalyan East: Boards and MHT-CET coaching', template: '%s | AXIOM Institute' },
  description: 'Science, Commerce and language coaching for Classes 9 to 12, Maharashtra Board exams and MHT-CET in Nandivali, Kalyan East. Hindi and English medium. Watch free lectures and check your result online.',
  openGraph: { siteName: 'AXIOM Institute', type: 'website', locale: 'en_IN', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};
export const viewport: Viewport = { themeColor: '#0b3a9e' };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${anek.variable} ${deva.variable}`}><body>{children}</body></html>;
}
