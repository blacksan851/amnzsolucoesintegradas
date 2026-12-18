import { Poppins, Montserrat } from 'next/font/google';
import MotionProvider from '@/components/MotionProvider';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata = {
  title: 'AMN Soluções Integradas, LDA — Construímos Soluções. Criamos Oportunidades.',
  description:
    'A AMN Soluções Integradas, LDA é uma empresa multidisciplinar em Moçambique dedicada a soluções integradas em serviços, comércio e projectos.',
  openGraph: {
    title: 'AMN Soluções Integradas, LDA — Construímos Soluções. Criamos Oportunidades.',
    description:
      'A AMN Soluções Integradas, LDA é uma empresa multidisciplinar em Moçambique dedicada a soluções integradas em serviços, comércio e projectos.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AMN Soluções Integradas, LDA',
    description:
      'Soluções integradas em serviços, comércio e projectos em Moçambique.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className={`${poppins.variable} ${montserrat.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col"
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
