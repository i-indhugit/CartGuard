import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ToastProvider from '@/components/ui/ToastProvider';

export const metadata: Metadata = {
  title: 'CartGuard AI — Prevent Wrong Purchases Before They Happen',
  description:
    'Intelligent e-commerce pre-purchase verification platform that analyzes customer requirements, detects product incompatibilities, identifies missing accessories, and recommends verified alternatives before checkout.',
  keywords: [
    'CartGuard',
    'AI e-commerce',
    'Return prevention',
    'Compatibility checker',
    'Gemini AI',
    'Pre-purchase verification',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ToastProvider />
      </body>
    </html>
  );
}
