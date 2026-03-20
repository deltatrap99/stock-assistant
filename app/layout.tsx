import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Nav } from '@/components/shared/top-nav-with-mobile-bottom-bar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VN Stock Assistant',
  description: 'Vietnam Stock Investment Assistant',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 dark:bg-gray-950 min-h-screen`}>
        <Nav />
        <main className="pb-20 md:pb-0">{children}</main>
      </body>
    </html>
  );
}
