import { ServiciosCuadernillo } from '@/components/modules/nota/ServiciosCuadernillo';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';

export default async function ServiciosPage() {
  const repo = createDrizzleCatalogRepo();
  const [services, bays] = await Promise.all([
    repo.listServices(),
    repo.listWorkBays(),
  ]);

  return <ServiciosCuadernillo services={services} bays={bays} />;
}
