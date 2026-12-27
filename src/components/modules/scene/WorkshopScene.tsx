'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { BaySpotlightLayer } from './BaySpotlightLayer';
import { ServiceDetailCard } from './ServiceDetailCard';
import { SceneControlsBar } from './SceneControlsBar';
import type { SceneHotspot } from '@/modules/scene/schema';

function SceneFloor2D({ hotspots }: { hotspots: SceneHotspot[] }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-full w-full"
      role="img"
      aria-label="Planta cenital del taller con las bahías de servicio"
    >
      <rect width="100" height="100" fill="#0A0A0A" />
      {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => (
        <g key={v} opacity="0.06" stroke="#FFFFFF" strokeWidth="0.12">
          <line x1={v} y1="0" x2={v} y2="100" />
          <line x1="0" y1={v} x2="100" y2={v} />
        </g>
      ))}
      {hotspots.map((hotspot) => (
        <g key={hotspot.id}>
          <rect
            x={hotspot.rect.x}
            y={hotspot.rect.y}
            width={hotspot.rect.width}
            height={hotspot.rect.height}
            rx={hotspot.rect.radius}
            fill="#1A1A1A"
            stroke="#303030"
            strokeWidth="0.25"
          />
          <rect
            x={hotspot.rect.x + 2}
            y={hotspot.rect.y + 3}
            width={hotspot.rect.width - 4}
            height="1"
            fill="#EE1C25"
            opacity="0.55"
          />
          <rect
            x={hotspot.rect.x + 2}
            y={hotspot.rect.y + hotspot.rect.height / 2}
            width={hotspot.rect.width - 4}
            height="1"
            fill="#EE1C25"
            opacity="0.4"
          />
        </g>
      ))}
      <rect x="0" y="0" width="100" height="1.2" fill="#EE1C25" />
    </svg>
  );
}

export function WorkshopScene({
  hotspots,
  imageUrl,
  onReserve,
}: {
  hotspots: SceneHotspot[];
  imageUrl?: string | undefined;
  onReserve?: ((hotspot: SceneHotspot) => void) | undefined;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = hotspots.find((hotspot) => hotspot.id === activeId) ?? null;
  const buttonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const close = useCallback(() => setActiveId(null), []);

  useEffect(() => {
    if (!activeId) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        buttonsRef.current.get(activeId)?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeId, close]);

  const zoom = active?.zoomScale ?? 1;
  const origin = active
    ? {
        x: active.rect.x + active.rect.width / 2,
        y: active.rect.y + active.rect.height / 2,
      }
    : { x: 50, y: 50 };

  return (
    <section id="taller" className="mx-auto max-w-6xl px-4 pb-14 pt-10">
      <div className="prime-banner -mx-4 mb-8 w-[calc(100%+2rem)]">Planta del taller · tocá una bahía para encender su luz</div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="racing-title text-2xl sm:text-4xl">Explorá las bahías</h2>
          <p className="mt-2 text-sm text-[var(--site-text-muted)]">
            Hover o tap sobre una bahía para ver el servicio, duración, precio y reservar.
          </p>
        </div>
        <span className="font-[family-name:var(--site-font-condensed)] text-xs uppercase tracking-[0.2em] text-[var(--site-primary)]">
          {hotspots.length} bahías visibles
        </span>
      </div>

      <div
        className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded border border-[#303030] bg-[#0A0A0A]"
        onMouseLeave={close}
      >
        <div
          className="h-full w-full origin-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt="Vista cenital del taller"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1152px"
              className="object-cover brightness-[0.62] contrast-[1.08]"
            />
          ) : (
            <SceneFloor2D hotspots={hotspots} />
          )}
          <BaySpotlightLayer hotspots={hotspots} activeId={activeId} />
          {hotspots.map((hotspot) => {
            const isActive = activeId === hotspot.id;
            const cx = hotspot.rect.x + hotspot.rect.width / 2;
            const cy = hotspot.rect.y + hotspot.rect.height / 2;
            return (
              <button
                key={hotspot.id}
                ref={(node) => {
                  if (node) buttonsRef.current.set(hotspot.id, node);
                  else buttonsRef.current.delete(hotspot.id);
                }}
                type="button"
                onMouseEnter={() => setActiveId(hotspot.id)}
                onFocus={() => setActiveId(hotspot.id)}
                onClick={() => setActiveId(isActive ? null : hotspot.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActiveId(hotspot.id);
                  }
                }}
                aria-label={`${hotspot.title} · ${hotspot.bayName ?? 'bahía'}`}
                aria-pressed={isActive}
                className="t-press t-focus-ring absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${cx}%`, top: `${cy}%` }}
              >
                <span
                  className={`flex min-h-11 items-center gap-2 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider ${
                    isActive
                      ? 'border-white text-white'
                      : 'border-[#303030] bg-[#0A0A0A]/90 text-white'
                  }`}
                  style={isActive ? { backgroundColor: hotspot.lightColor } : undefined}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                  {hotspot.bayName ?? hotspot.title}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.72) 100%)' }}
          aria-hidden="true"
        />
        {active && <ServiceDetailCard hotspot={active} onClose={close} onReserve={onReserve} />}
      </div>

      <SceneControlsBar hotspots={hotspots} activeId={activeId} onSelect={setActiveId} />
    </section>
  );
}
