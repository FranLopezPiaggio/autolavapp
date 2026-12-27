import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { WorkshopScene } from '@/components/modules/scene/WorkshopScene';
import { createDrizzleCmsRepo } from '@/modules/cms/repo.drizzle';
import { parseSectionData } from '@/modules/cms/schemas';
import { getPublicSceneData } from '@/modules/scene/index';

export default async function HomePage() {
  const cmsRepo = createDrizzleCmsRepo();
  const [page, hotspots] = await Promise.all([
    cmsRepo.getPageBySlug('home'),
    getPublicSceneData(),
  ]);
  const sections = page ? await cmsRepo.listSections(page.id) : [];
  const heroSection = sections.find((section) => section.type === 'hero');
  const hero = heroSection
    ? (parseSectionData('hero', heroSection.data) as
        | { title: string; subtitle?: string; ctaLabel?: string; ctaHref?: string }
        | null)
    : null;
  const [keyword, ...rest] = (hero?.title ?? page?.title ?? 'Autolavapp').split(' ');
  const imagePath = join(process.cwd(), 'public/images/workshop-topdown-dark.webp');
  const imageUrl = existsSync(imagePath) ? '/images/workshop-topdown-dark.webp' : undefined;

  return (
    <div className="scroll-smooth">
      <section className="motorsport-checker relative flex min-h-[90svh] flex-col justify-center overflow-hidden border-b border-[#303030]">
        <div className="prime-banner absolute inset-x-0 top-0">Chapa · Pintura · Estética vehicular</div>
        <span className="prime-watermark absolute right-4 top-16 z-10">Autolavapp · Prime</span>
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-[var(--site-primary)]/20 blur-3xl" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-16">
          <div className="t-stagger is-shown max-w-5xl">
            <h1 className="racing-title t-stagger-line t-stagger-line--1 text-5xl sm:text-7xl lg:text-8xl">
              <span className="impact-red">{keyword}</span> {rest.join(' ')}
            </h1>
            {hero?.subtitle && (
              <p className="t-stagger-line t-stagger-line--2 mt-6 max-w-xl text-base text-[var(--site-text-muted)] sm:text-lg">
                {hero.subtitle}
              </p>
            )}
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#taller" className="btn-racing btn-racing--primary t-press">
              Explorar servicios
            </a>
            <a href="/reservar" className="btn-racing btn-racing--ghost t-press">
              Reservar turno
            </a>
          </div>
          <div className="mt-14 flex items-center gap-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-[0.2em] text-[var(--site-text-muted)]">
            <span className="bay-number">0{hotspots.length}</span> Bahías en planta
            <span className="h-1 w-8 bg-[var(--site-primary)]" />
            <span>Disponibilidad en tiempo real</span>
          </div>
        </div>
        <div className="motorsport-stripe absolute inset-x-0 bottom-0 h-1" />
      </section>

      <WorkshopScene hotspots={hotspots} imageUrl={imageUrl} />
    </div>
  );
}
