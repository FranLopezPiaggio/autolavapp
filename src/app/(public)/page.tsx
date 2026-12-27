import { CmsRenderer } from '@/components/modules/cms/CmsRenderer';
import { createDrizzleCmsRepo } from '@/modules/cms/repo.drizzle';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';

export default async function HomePage() {
  const cmsRepo = createDrizzleCmsRepo();
  const page = await cmsRepo.getPageBySlug('home');
  const [sections, services] = await Promise.all([
    page ? cmsRepo.listSections(page.id) : Promise.resolve([]),
    createDrizzleCatalogRepo().listServices(),
  ]);

  return <CmsRenderer sections={sections} services={services} />;
}
