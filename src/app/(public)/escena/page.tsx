import { WorkshopScene } from '@/components/modules/scene/WorkshopScene';
import { createDrizzleSceneRepo } from '@/modules/scene/repo.drizzle';
import { listSceneHotspots } from '@/modules/scene/use-cases';

export default async function EscenaPage() {
  const hotspots = await listSceneHotspots(createDrizzleSceneRepo());
  return <WorkshopScene hotspots={hotspots} />;
}
