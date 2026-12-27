import type { Metadata } from 'next';
import { Anton, Caveat, Inter, Oswald } from 'next/font/google';
import './globals.css';
import { createDrizzleCmsRepo } from '@/modules/cms/repo.drizzle';
import { getValidatedTheme, themeToCssVars } from '@/modules/cms/theme';

export const dynamic = 'force-dynamic';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'swap' });
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-hand', display: 'swap' });

export const metadata: Metadata = {
  title: 'Autolavapp — Detailing & Quick Wash',
  description: 'Turnero y portal del vehículo',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tokens = await getValidatedTheme(createDrizzleCmsRepo());

  return (
    <html lang="es" data-theme="dark" className={`dark ${anton.variable} ${oswald.variable} ${inter.variable} ${caveat.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: `:root {\n${themeToCssVars(tokens)}\n}` }} />
      </head>
      <body className="min-h-screen bg-[var(--site-background)] text-[var(--site-text)]">
        {children}
      </body>
    </html>
  );
}
