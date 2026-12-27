import type { SceneHotspot } from '@/modules/scene/schema';

export function BaySpotlightLayer({
  hotspots,
  activeId,
}: {
  hotspots: SceneHotspot[];
  activeId: string | null;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        {hotspots.map((hotspot) => (
          <radialGradient key={hotspot.id} id={`spot-${hotspot.id}`} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={hotspot.lightColor} stopOpacity="0.42" />
            <stop offset="65%" stopColor={hotspot.lightColor} stopOpacity="0.16" />
            <stop offset="100%" stopColor={hotspot.lightColor} stopOpacity="0.04" />
          </radialGradient>
        ))}
      </defs>
      {hotspots.map((hotspot) => {
        const isActive = activeId === hotspot.id;
        const dimmed = activeId !== null && !isActive;
        const cx = hotspot.rect.x + hotspot.rect.width / 2;
        const cy = hotspot.rect.y + hotspot.rect.height / 2;
        return (
          <g key={hotspot.id} className="transition-opacity duration-300 ease-out">
            <rect
              x={hotspot.rect.x}
              y={hotspot.rect.y}
              width={hotspot.rect.width}
              height={hotspot.rect.height}
              rx={hotspot.rect.radius}
              fill={isActive ? `url(#spot-${hotspot.id})` : 'transparent'}
              stroke={isActive ? hotspot.lightColor : '#FFFFFF'}
              strokeWidth={isActive ? 0.45 : 0.2}
              strokeDasharray={isActive ? undefined : '1 1'}
              opacity={dimmed ? 0.25 : 1}
              className="transition-all duration-300 ease-out"
            />
            {!isActive && (
              <circle
                cx={cx}
                cy={cy}
                r="0.8"
                fill={hotspot.lightColor}
                opacity={dimmed ? 0.25 : 0.7}
                className="animate-pulse"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
