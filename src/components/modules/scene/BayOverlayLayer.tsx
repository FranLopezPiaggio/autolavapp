'use client';

import Image from 'next/image';
import { ServiceDetailCard } from './ServiceDetailCard';
import type { SceneHotspot } from '@/modules/scene/schema';
import type { ServiceRow } from '@/modules/catalog/types';

export function BayOverlayLayer({
  hotspots,
  services,
  activeId,
  onSelect,
}: {
  hotspots: SceneHotspot[];
  services?: ServiceRow[] | undefined;
  activeId: string | null;
  onSelect(id: string | null): void;
}) {
  const active = hotspots.find((hotspot) => hotspot.id === activeId) ?? null;
  const ordered = hotspots.slice().sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#06080B]">
      <div
        className="relative aspect-video w-full"
        style={{ width: 'min(100%, calc(100svh * 16 / 9))' }}
      >
        <Image
          src="/all-slot-off.webp"
          alt="Plano cenital del taller con las bahías apagadas"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {ordered.map((hotspot) =>
          hotspot.photoLayer ? (
            <Image
              key={`${hotspot.id}-light`}
              src={`/${hotspot.photoLayer}.webp`}
              alt=""
              fill
              loading="eager"
              sizes="100vw"
              className={`object-cover transition-opacity duration-300 ease-out ${
                activeId === hotspot.id ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : null,
        )}

        {ordered.map((hotspot, index) => {
          const cx = hotspot.rect.x + hotspot.rect.width / 2;
          const cy = hotspot.rect.y + hotspot.rect.height / 2;
          const isActive = activeId === hotspot.id;
          return (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => onSelect(isActive ? null : hotspot.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect(hotspot.id);
                }
              }}
              aria-label={`${hotspot.title} · ${hotspot.bayName ?? 'taller'}`}
              aria-pressed={isActive}
              className="t-press t-focus-ring absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${cx}%`, top: `${cy}%` }}
            >
              <span
                className={`flex min-h-11 items-center gap-2 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider ${
                  isActive ? 'border-white text-white' : 'border-white/30 bg-[#06080B]/75 text-white'
                }`}
                style={isActive ? { backgroundColor: hotspot.lightColor } : undefined}
              >
                <span className="h-2 w-2 rounded-full bg-white" />
                {hotspot.title}
              </span>
              <span className="sr-only">Slot {index + 1}</span>
            </button>
          );
        })}

        {active && <ServiceDetailCard hotspot={active} services={services} onClose={() => onSelect(null)} />}
      </div>
    </div>
  );
}
