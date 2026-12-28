import { GarageScrollExperience } from '@/components/modules/scene/GarageScrollExperience';
// import { GarageChapter } from '@/components/modules/garage/GarageChapter';
import { createDrizzleCmsRepo } from '@/modules/cms/repo.drizzle';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';
import { parseSectionData } from '@/modules/cms/schemas';
import { getPublicSceneData } from '@/modules/scene/index';

export default async function HomePage() {
  const cmsRepo = createDrizzleCmsRepo();
  const [page, hotspots, services] = await Promise.all([
    cmsRepo.getPageBySlug('home'),
    getPublicSceneData(),
    createDrizzleCatalogRepo().listServices(),
  ]);
  const sections = page ? await cmsRepo.listSections(page.id) : [];
  const heroSection = sections.find((section) => section.type === 'hero');
  const hero = heroSection
    ? (parseSectionData('hero', heroSection.data) as
        | { title: string; ctaLabel?: string }
        | null)
    : null;

  return (
    <>
      <GarageScrollExperience
        title={hero?.title ?? page?.title ?? 'Autolavapp'}
        ctaLabel={hero?.ctaLabel ?? 'Reservar turno'}
        hotspots={hotspots}
        services={services}
      />
      {/* <GarageChapter /> */}
    </>
  );
}
