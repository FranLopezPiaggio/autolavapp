import type { Metadata } from 'next';
import './globals.css';
import { createDrizzleCmsRepo } from '@/modules/cms/repo.drizzle';
import { getValidatedTheme, themeToCssVars } from '@/modules/cms/theme';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Autolavapp',
  description: 'Turnero y portal del vehículo',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tokens = await getValidatedTheme(createDrizzleCmsRepo());

  return (
    <html lang="es" data-theme="dark" className="dark">
      <head>
        <style dangerouslySetInnerHTML={{ __html: `:root {\n${themeToCssVars(tokens)}\n}` }} />
      </head>
      <body className="min-h-screen bg-[var(--site-background)] text-[var(--site-text)]">
        {children}
      </body>
    </html>
  );
}
