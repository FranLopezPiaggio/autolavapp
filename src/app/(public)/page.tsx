import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CloudIntro } from '@/components/modules/scene/CloudIntro';
import { CloudLayers } from '@/components/modules/scene/CloudLayers';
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
    <CloudIntro>
      <div className="cloud-intro__sticky">
        <CloudLayers />
        <div className="cloud-intro__hero mx-auto w-full max-w-6xl px-4 pt-24">
          <div className="t-stagger is-shown max-w-5xl">
            <h1 className="racing-title t-stagger-line t-stagger-line--1 text-5xl sm:text-7xl lg:text-8xl">
              <span className="impact-red">{keyword}</span> {rest.join(' ')}
            </h1>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <a href="/reservar" className="btn-racing btn-racing--primary t-press">
              Reservar turno
            </a>
            <span className="font-[family-name:var(--site-font-condensed)] text-xs uppercase tracking-[0.2em] text-[#D4D4D8]">
              Deslizá para abrir ↓
            </span>
          </div>
        </div>
      </div>

      <div className="cloud-scene-frame">
        <div className="cloud-scene-descent">
          <WorkshopScene hotspots={hotspots} imageUrl={imageUrl} />
        </div>
      </div>
    </CloudIntro>
  );
}
