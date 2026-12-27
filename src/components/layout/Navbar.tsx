'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { NotaMini } from '@/components/modules/nota/NotaMini';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 transition-colors duration-300 ${
        scrolled ? 'bg-[#06080B]/70 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2" aria-label="Tibu's Prime — Inicio">
          <Image src="/logo-tibusprime.jpg" alt="" width={34} height={34} className="rounded-full object-cover" />
          <span className="font-[family-name:var(--site-font-condensed)] text-sm font-bold uppercase tracking-[0.18em]">
            Tibu&apos;s Prime
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Navegación">
          <Link
            href="/servicios"
            className="t-press t-focus-ring hidden min-h-11 items-center rounded px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider md:inline-flex"
          >
            Servicios
          </Link>
          <Link
            href="/mi-garaje"
            className="t-press t-focus-ring hidden min-h-11 items-center rounded px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider md:inline-flex"
          >
            Mi garaje
          </Link>
          <NotaMini />
          <Link
            href="/reservar"
            className={`btn-racing btn-racing--primary t-press min-h-11 px-4 text-xs transition-all duration-300 ${
              scrolled ? 'scale-100 opacity-100' : 'scale-95 opacity-90'
            }`}
          >
            Reservar
          </Link>
        </nav>
      </div>
    </header>
  );
}
