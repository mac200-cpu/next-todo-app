import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Daylist — a little more focus',
  description: 'A calm, simple space to organize your day and make room for what matters.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
