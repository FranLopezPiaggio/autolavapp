'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ReservarRedirect() {
  const router = useRouter();

  useEffect(() => {
    sessionStorage.setItem('nota-open-on-mount', '1');
    router.replace('/');
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#06080B]">
      <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-[0.2em] text-[var(--site-text-muted)]">
        Abriendo tu nota de reserva…
      </p>
    </div>
  );
}
