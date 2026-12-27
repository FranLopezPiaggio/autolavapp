import Link from 'next/link';

const NAV = [
  { href: '/', label: 'Inicio' },
  { href: '/servicios', label: 'Servicios' },
  { href: '/reservar', label: 'Reservar' },
  { href: '/mi-garaje', label: 'Mi garaje' },
  { href: '/mi-vehiculo', label: 'Mi vehículo' },
  { href: '/admin', label: 'Admin' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#303030] bg-[var(--site-background)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 font-[family-name:var(--site-font-condensed)] font-bold uppercase tracking-wider">
          <span className="bg-[var(--site-primary)] px-1.5 py-0.5 text-white">01</span>
          <span className="racing-title text-lg">Autolavapp</span>
        </Link>
        <nav aria-label="Navegación principal" className="flex items-center gap-1 overflow-x-auto">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="t-press t-focus-ring inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-xs font-bold uppercase tracking-wider text-[var(--site-text)] hover:text-[var(--site-accent)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="motorsport-stripe h-1 w-full" />
    </header>
  );
}
