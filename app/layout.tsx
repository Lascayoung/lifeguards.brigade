import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LifeGuardsBrigade',
  description: 'Share and track the video — LifeGuardsBrigade',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white antialiased">{children}</body>
    </html>
  );
}
