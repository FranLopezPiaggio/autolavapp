import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = await auth.getSession();
  const email = session?.user?.email;
  const allowed = process.env.ADMIN_EMAIL;

  if (!email || (allowed && email !== allowed)) {
    redirect('/login');
  }

  return <>{children}</>;
}
