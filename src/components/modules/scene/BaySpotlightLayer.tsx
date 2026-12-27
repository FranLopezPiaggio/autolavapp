import type { SceneHotspot } from '@/modules/scene/schema';

function conePoints(
  corner: { x: number; y: number },
  center: { x: number; y: number },
  spread: number,
): string {
  const dx = center.x - corner.x;
  const dy = center.y - corner.y;
  const length = Math.hypot(dx, dy) || 1;
  const px = (-dy / length) * spread;
  const py = (dx / length) * spread;
  return [
    `${corner.x},${corner.y}`,
    `${center.x + px},${center.y + py}`,
    `${center.x - px},${center.y - py}`,
  ].join(' ');
}

export function BaySpotlightLayer({
  hotspots,
  activeId,
}: {
  hotspots: SceneHotspot[];
  activeId: string | null;
}) {
  const active = hotspots.find((hotspot) => hotspot.id === activeId) ?? null;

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
        {active && (
          <radialGradient id={`cones-${active.id}`} cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={active.lightColor} stopOpacity="0.06" />
            <stop offset="100%" stopColor={active.lightColor} stopOpacity="0.6" />
          </radialGradient>
        )}
      </defs>

      {hotspots.map((hotspot) => {
        if (hotspot.id === activeId) return null;
        const dimmed = activeId !== null;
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
              fill="transparent"
              stroke="#FFFFFF"
              strokeWidth="0.2"
              strokeDasharray="1 1"
              opacity={dimmed ? 0.25 : 0.3}
              className="transition-all duration-300 ease-out"
            />
            <circle
              cx={cx}
              cy={cy}
              r="0.8"
              fill={hotspot.lightColor}
              opacity={dimmed ? 0.25 : 0.7}
              className="animate-pulse"
            />
          </g>
        );
      })}

      <rect
        x="0"
        y="0"
        width="100"
        height="100"
        fill="#000000"
        opacity={active ? 0.28 : 0}
        className="transition-opacity duration-300 ease-out"
      />

      {active && (
        <g>
          <g fill={`url(#cones-${active.id})`} className="bay-cones">
            {[
              { x: active.rect.x, y: active.rect.y },
              { x: active.rect.x + active.rect.width, y: active.rect.y },
              { x: active.rect.x + active.rect.width, y: active.rect.y + active.rect.height },
              { x: active.rect.x, y: active.rect.y + active.rect.height },
            ].map((corner, index) => (
              <polygon
                key={`${active.id}-corner-${index}`}
                className="bay-cone"
                style={{ animationDelay: `${index * 40}ms` }}
                points={conePoints(
                  corner,
                  {
                    x: active.rect.x + active.rect.width / 2,
                    y: active.rect.y + active.rect.height / 2,
                  },
                  Math.min(active.rect.width, active.rect.height) * 0.28,
                )}
              />
            ))}
          </g>
          <rect
            x={active.rect.x}
            y={active.rect.y}
            width={active.rect.width}
            height={active.rect.height}
            rx={active.rect.radius}
            fill={`url(#spot-${active.id})`}
            stroke={active.lightColor}
            strokeWidth="0.45"
            className="transition-all duration-300 ease-out"
          />
        </g>
      )}
    </svg>
  );
}
