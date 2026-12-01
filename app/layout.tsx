import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocuNest — Free Online PDF & Productivity Tools',
  description: 'Simple online PDF tools, document converters, image utilities and productivity calculators. No account required for basic tools.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
