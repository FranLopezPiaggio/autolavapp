import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';
import { NotaPanel } from '@/components/modules/nota/NotaPanel';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const repo = createDrizzleCatalogRepo();
  const [services, bays] = await Promise.all([repo.listServices(), repo.listWorkBays()]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[#2A2A2E] py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-40 pt-6 text-xs text-[#A1A1AA] md:flex-row md:items-center md:justify-between md:pb-20">
          <span className="font-bold uppercase tracking-widest text-[var(--site-text)]">Autolavapp</span>
          <div className="flex gap-4">
            <Link href="/reservar" className="hover:text-[var(--site-accent)]">Reservar turno</Link>
            <Link href="/mi-vehiculo" className="hover:text-[var(--site-accent)]">Mi vehículo</Link>
          </div>
        </div>
      </footer>
      <WhatsAppFloat />
      <NotaPanel services={services} bays={bays} />
    </div>
  );
}
