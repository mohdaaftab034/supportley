import type { ReactNode } from 'react';
import { Navbar } from './_components/Navbar';
import { Footer } from './_components/Footer';
import { ScrollRestoration } from './_components/ScrollRestoration';
import Image from 'next/image';
import Link from 'next/link';

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen" style={{ backgroundColor: '#F5F5F5' }}>
      <ScrollRestoration />
      <div className="absolute top-6 left-6 lg:left-8 z-50 hidden md:block">
        <Link href="/">
          <Image src="/logo.png" alt="SupportLey" width={160} height={36} className="h-9 w-auto object-contain" />
        </Link>
      </div>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
