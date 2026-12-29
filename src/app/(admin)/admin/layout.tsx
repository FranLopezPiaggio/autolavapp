import Image from 'next/image';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { signOutAction } from '@/adapters/web/auth/actions';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = await auth.getSession();
  const email = session?.user?.email;
  const allowed = process.env.ADMIN_EMAIL;

  if (!email || (allowed && email !== allowed)) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-[#06080B] text-[var(--site-text)]">
      <header className="fixed inset-x-0 top-0 z-50 h-16 bg-[#06080B]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
          <div className="flex min-h-11 items-center gap-2">
            <Image src="/logo-tibusprime.jpg" alt="" width={34} height={34} className="rounded-full object-cover" />
            <span className="font-[family-name:var(--site-font-condensed)] text-sm font-bold uppercase tracking-[0.18em]">
              Panel del taller
            </span>
          </div>
          <form action={signOutAction}>
            <button type="submit" className="btn-racing btn-racing--ghost t-press min-h-11 px-4 text-xs">
              Salir
            </button>
          </form>
        </div>
        <div className="motorsport-stripe h-1 w-full" />
      </header>
      <main className="pt-20">{children}</main>
    </div>
  );
}
