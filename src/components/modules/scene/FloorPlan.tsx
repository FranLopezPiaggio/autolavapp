import type { SceneHotspot } from '@/modules/scene/schema';

function ZoneDetails({ hotspot }: { hotspot: SceneHotspot }) {
  const { x, y, width, height } = hotspot.rect;
  switch (hotspot.category) {
    case 'reception':
      return (
        <g opacity="0.55" stroke="#EE1C25" strokeWidth="0.2">
          <line x1={x + 1} y1={y + 6} x2={x + width - 1} y2={y + 6} strokeDasharray="0.8 0.8" />
          <path d={`M${x + width / 2} ${y + 12} l-2 3 h4 Z`} fill="#EE1C25" stroke="none" />
        </g>
      );
    case 'quick_wash':
      return (
        <g opacity="0.5" stroke="#FFFFFF" strokeWidth="0.18" fill="none">
          {[0.25, 0.5, 0.75].map((ratio) => (
            <path
              key={ratio}
              d={`M${x + 1} ${y + height * ratio} Q${x + width / 2} ${y + height * ratio - 2} ${x + width - 1} ${y + height * ratio}`}
            />
          ))}
        </g>
      );
    case 'detailing':
      return (
        <g opacity="0.45" stroke="#FFFFFF" strokeWidth="0.15">
          <line x1={x + 2} y1={y + 4} x2={x + 2} y2={y + height - 4} />
          <line x1={x + width - 2} y1={y + 4} x2={x + width - 2} y2={y + height - 4} />
        </g>
      );
    case 'bodywork':
      return (
        <g opacity="0.4" stroke="#FFFFFF" strokeWidth="0.18">
          <rect x={x + 2} y={y + height * 0.72} width={width - 4} height={height * 0.14} fill="#303030" />
          <line x1={x + 2} y1={y + 5} x2={x + width - 2} y2={y + 5} stroke="#EE1C25" />
        </g>
      );
    case 'paint':
      return (
        <g opacity="0.35" stroke="#EE1C25" strokeWidth="0.16">
          {[0.2, 0.4, 0.6].map((ratio) => (
            <line
              key={ratio}
              x1={x + 2}
              y1={y + height * ratio}
              x2={x + width - 2}
              y2={y + height * ratio + 4}
            />
          ))}
        </g>
      );
    case 'checkout':
      return (
        <g opacity="0.55" stroke="#EE1C25" strokeWidth="0.2">
          <line x1={x + 1} y1={y + height - 7} x2={x + width - 1} y2={y + height - 7} strokeDasharray="0.8 0.8" />
          <path d={`M${x + width / 2} ${y + height - 13} l-2 -3 h4 Z`} fill="#EE1C25" stroke="none" />
        </g>
      );
    default:
      return null;
  }
}

export function FloorPlan({ hotspots }: { hotspots: SceneHotspot[] }) {
  const ordered = hotspots
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const centers = ordered.map((hotspot) => ({
    x: hotspot.rect.x + hotspot.rect.width / 2,
    y: hotspot.rect.y + hotspot.rect.height / 2,
  }));
  const polyline = centers.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-full w-full"
      role="img"
      aria-label="Planta cenital del taller a 50 metros con los 6 slots del recorrido"
    >
      <rect width="100" height="100" fill="#0A0A0A" />
      <g opacity="0.06" stroke="#FFFFFF" strokeWidth="0.1">
        {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95].map((v) => (
          <g key={v}>
            <line x1={v} y1="0" x2={v} y2="100" />
            <line x1="0" y1={v} x2="100" y2={v} />
          </g>
        ))}
      </g>

      <rect x="1" y="4" width="98" height="92" fill="none" stroke="#303030" strokeWidth="0.35" />
      <rect x="1" y="6" width="98" height="8" fill="#141416" stroke="#303030" strokeWidth="0.2" />
      <line x1="3" y1="10" x2="97" y2="10" stroke="#EE1C25" strokeWidth="0.25" strokeDasharray="2 1.5" opacity="0.65" />
      <rect x="1" y="88" width="98" height="8" fill="#141416" stroke="#303030" strokeWidth="0.2" />

      {ordered.map((hotspot) => (
        <g key={hotspot.id}>
          <rect
            x={hotspot.rect.x}
            y={hotspot.rect.y}
            width={hotspot.rect.width}
            height={hotspot.rect.height}
            rx={hotspot.rect.radius}
            fill="#1A1A1A"
            stroke="#303030"
            strokeWidth="0.3"
          />
          <rect x={hotspot.rect.x + 1.5} y={hotspot.rect.y + 2} width={hotspot.rect.width - 3} height="0.9" fill="#EE1C25" opacity="0.6" />
          <rect x={hotspot.rect.x + 1.5} y={hotspot.rect.y + hotspot.rect.height - 3} width={hotspot.rect.width - 3} height="0.9" fill="#EE1C25" opacity="0.4" />
          <ZoneDetails hotspot={hotspot} />
        </g>
      ))}

      {centers.length > 1 && (
        <g>
          <polyline
            points={polyline}
            fill="none"
            stroke="#EE1C25"
            strokeWidth="0.35"
            strokeDasharray="1.2 0.9"
            opacity="0.45"
          />
          {centers.map((point, index) => (
            <circle key={`${ordered[index]!.id}-dot`} cx={point.x} cy={point.y} r="0.55" fill="#EE1C25" opacity="0.6" />
          ))}
        </g>
      )}
    </svg>
  );
}
