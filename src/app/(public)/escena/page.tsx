import { WorkshopScene } from '@/components/modules/scene/WorkshopScene';
import { getPublicSceneData } from '@/modules/scene/index';

export default async function EscenaPage() {
  const hotspots = await getPublicSceneData();
  return <WorkshopScene hotspots={hotspots} />;
}
