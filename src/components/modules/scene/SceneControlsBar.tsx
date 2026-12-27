import type { SceneHotspot } from '@/modules/scene/schema';

export function SceneControlsBar({
  hotspots,
  activeId,
  onSelect,
}: {
  hotspots: SceneHotspot[];
  activeId: string | null;
  onSelect(id: string): void;
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-2" aria-label="Accesos rápidos a bahías">
      {hotspots.map((hotspot, index) => (
        <button
          key={hotspot.id}
          type="button"
          onClick={() => onSelect(hotspot.id)}
          aria-pressed={activeId === hotspot.id}
          className={`t-press t-focus-ring inline-flex min-h-11 items-center gap-2 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider ${
            activeId === hotspot.id
              ? 'border-[var(--site-primary)] bg-[var(--site-primary)] text-white'
              : 'border-[#303030] bg-[var(--site-surface)] text-[var(--site-text)] hover:border-[var(--site-primary)]'
          }`}
        >
          <span className="bay-number">0{index + 1}</span>
          {hotspot.title.split('—').pop()?.trim() ?? hotspot.title}
        </button>
      ))}
    </div>
  );
}
