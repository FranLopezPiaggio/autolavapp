import { VehiclePortal } from '@/components/modules/booking/VehiclePortal';

export default async function MiVehiculoPage({
  searchParams,
}: {
  searchParams: Promise<{ patente?: string }>;
}) {
  const { patente } = await searchParams;
  return <VehiclePortal initialPlate={patente ?? ''} />;
}
