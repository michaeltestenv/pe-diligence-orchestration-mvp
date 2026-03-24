import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PE Diligence Orchestration MVP',
  description: 'A lightweight diligence coordination app for private equity teams',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
