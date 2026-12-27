import { BookingWizard } from '@/components/modules/booking/BookingWizard';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';

export default async function ReservarPage({
  searchParams,
}: {
  searchParams: Promise<{ servicio?: string }>;
}) {
  const { servicio } = await searchParams;
  const services = await createDrizzleCatalogRepo().listServices();

  return <BookingWizard services={services} initialServiceId={servicio} />;
}
