'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { SceneHotspotRow } from '@/modules/scene/types';

function formatPrice(value: string | null): string | null {
  if (!value) return null;
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `$${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(amount)}`
    : value;
}

function SceneLayer2D({ hotspots, activeId }: { hotspots: SceneHotspotRow[]; activeId: string | null }) {
  return (
    <svg viewBox="0 0 1000 560" className="h-full w-full" role="img" aria-label="Plano 2D del taller con bahías de trabajo">
      <rect width="1000" height="560" fill="#0A0A0A" />
      {[0, 1, 2].map((index) => (
        <g key={index}>
          <rect x={40 + index * 315} y="60" width="285" height="440" fill="#1A1A1A" stroke="#303030" strokeWidth="2" />
          <rect x={70 + index * 315} y="110" width="225" height="340" fill="#0A0A0A" stroke="#EE1C25" strokeWidth="2" />
          {[0, 1, 2, 3].map((light) => (
            <rect
              key={light}
              x={90 + index * 315}
              y={140 + light * 78}
              width="185"
              height="8"
              fill="var(--site-primary)"
              opacity="0.65"
            />
          ))}
          <text
            x={182 + index * 315}
            y="492"
            textAnchor="middle"
            fill={activeId === hotspots[index]?.id ? '#EE1C25' : '#A8A8A8'}
            fontFamily="var(--site-font-condensed)"
            fontSize="18"
            fontWeight="700"
            letterSpacing="3"
          >
            {hotspots[index]?.bayName ?? `BAHÍA 0${index + 1}`}
          </text>
        </g>
      ))}
      <rect x="0" y="0" width="1000" height="8" fill="var(--site-primary)" />
    </svg>
  );
}

export function WorkshopScene({ hotspots }: { hotspots: SceneHotspotRow[] }) {
  const [activeId, setActiveId] = useState<string | null>(hotspots[0]?.id ?? null);
  const active = hotspots.find((hotspot) => hotspot.id === activeId) ?? null;
  const zoom = active?.zoomScale ?? 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="prime-banner -mx-4 mb-8 w-[calc(100%+2rem)]">Recorré el taller tocá la bahía y reservá</div>
      <Badge tone="danger" dot>Escena interactiva · Nivel 1 (2D)</Badge>
      <h1 className="racing-title mt-3 text-3xl sm:text-5xl">Conocé nuestro box</h1>
      <p className="mt-3 text-sm text-[var(--site-text-muted)]">
        Tocá un punto para acercar la bahía, ver el servicio y reservar en un toque.
      </p>

      <div className="mt-8 overflow-hidden border border-[#303030]">
        <div
          className="relative aspect-[16/9] w-full origin-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `scale(${zoom})` }}
        >
          <SceneLayer2D hotspots={hotspots} activeId={activeId} />
          {hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => setActiveId(hotspot.id)}
              aria-pressed={activeId === hotspot.id}
              aria-label={`${hotspot.label} · ${hotspot.bayName ?? ''}`}
              className="t-press t-focus-ring absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${hotspot.xPct}%`, top: `${hotspot.yPct}%` }}
            >
              <span
                className={`flex min-h-11 items-center gap-2 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider ${
                  activeId === hotspot.id
                    ? 'border-white bg-[var(--site-primary)] text-white'
                    : 'border-[var(--site-primary)] bg-[#0A0A0A]/90 text-white'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white" />
                {hotspot.bayName ?? hotspot.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <aside className="racing-card mt-6 flex flex-col gap-4 border-l-4 border-l-[var(--site-primary)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone={active.bayCategory === 'detailing' ? 'danger' : 'warning'} dot>
              {active.bayCategory === 'detailing' ? 'Detailing' : 'Quick Wash'}
            </Badge>
            <h2 className="racing-title mt-2 text-2xl">{active.label}</h2>
            <p className="mt-1 text-sm text-[var(--site-text-muted)]">
              {active.serviceName ?? 'Servicio'} · {active.serviceDurationMin ?? '—'} min
              {active.servicePrice ? ` · ${formatPrice(active.servicePrice)}` : ''}
            </p>
          </div>
          {active.serviceId && (
            <Link href={`/reservar?servicio=${active.serviceId}`} className="btn-racing btn-racing--primary t-press shrink-0">
              Reservar este box
            </Link>
          )}
        </aside>
      )}
    </div>
  );
}
