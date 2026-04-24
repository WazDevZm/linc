import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Linc Admin',
  description: 'Admin dashboard for Linc campus services',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
