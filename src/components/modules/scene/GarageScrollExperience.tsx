'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { NOTA_OPEN_EVENT } from '@/components/modules/nota/useNotaReserva';
import { BayOverlayLayer } from './BayOverlayLayer';
import type { SceneHotspot } from '@/modules/scene/schema';
import type { ServiceRow } from '@/modules/catalog/types';

const FRAME_COUNT = 240;
const NAVBAR_OFFSET = 64;

function frameSrc(index: number): string {
  return `/images/scroll/frame-${String(index + 1).padStart(3, '0')}.webp`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function range(progress: number, from: number, to: number): number {
  return clamp01((progress - from) / (to - from));
}

export function GarageScrollExperience({
  title,
  ctaLabel,
  hotspots,
  services,
}: {
  title: string;
  ctaLabel: string;
  hotspots: SceneHotspot[];
  services?: ServiceRow[] | undefined;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const layerA = useRef<HTMLImageElement>(null);
  const layerB = useRef<HTMLImageElement>(null);
  const activeLayer = useRef<0 | 1>(0);
  const shownFrame = useRef(-1);
  const pendingFrame = useRef(-1);
  const desiredFrame = useRef(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chipsReady, setChipsReady] = useState(false);
  const sentences = title.split('. ');
  const lead = sentences.length > 1 ? `${sentences.slice(0, -1).join('. ')}. ` : '';
  const impact = sentences.length > 1 ? sentences[sentences.length - 1]! : title;

  const close = useCallback(() => setActiveId(null), []);

  const showFrame = useCallback((target: number) => {
    if (target === shownFrame.current || target === pendingFrame.current) return;
    pendingFrame.current = target;
    const nextLayer: 0 | 1 = activeLayer.current === 0 ? 1 : 0;
    const nextElement = nextLayer === 0 ? layerA.current : layerB.current;
    if (!nextElement) return;

    nextElement.src = frameSrc(target);
    nextElement
      .decode()
      .then(() => {
        if (pendingFrame.current !== target) return;
        if (layerA.current && layerB.current) {
          layerA.current.style.opacity = nextLayer === 0 ? '1' : '0';
          layerB.current.style.opacity = nextLayer === 1 ? '1' : '0';
        }
        activeLayer.current = nextLayer;
        shownFrame.current = target;
        pendingFrame.current = -1;
        if (desiredFrame.current !== target) showFrame(desiredFrame.current);
      })
      .catch(() => {
        if (pendingFrame.current === target) pendingFrame.current = -1;
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let cursor = 0;
    const loadNext = () => {
      if (cancelled || cursor >= FRAME_COUNT) return;
      const index = cursor++;
      const preload = new window.Image();
      preload.src = frameSrc(index);
      preload
        .decode()
        .then(() => {
          if (!cancelled) loadNext();
        })
        .catch(() => {
          if (!cancelled) loadNext();
        });
    };
    for (let worker = 0; worker < 8; worker += 1) loadNext();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const p = clamp01(-rect.top / travel);

      const titleOut = range(p, 0.05, 0.25);
      const scrub = range(p, 0, 0.7);
      const dron = range(p, 0.7, 0.85);
      const frameIndex = Math.min(FRAME_COUNT - 1, Math.floor(scrub * FRAME_COUNT));
      desiredFrame.current = frameIndex;
      showFrame(frameIndex);

      const style = root.style;
      style.setProperty('--p', String(p));
      style.setProperty('--title-o', String(1 - titleOut));
      style.setProperty('--title-y', `${-36 * titleOut}px`);
      style.setProperty('--hint-o', String(1 - range(p, 0, 0.05)));
      style.setProperty('--hint-pe', p < 0.05 ? 'auto' : 'none');
      style.setProperty('--facade-scale', String(1 + 0.06 * range(p, 0.45, 0.7) + 0.12 * dron));
      style.setProperty('--facade-o', String(1 - dron));
      style.setProperty('--plan-o', String(dron));
      style.setProperty('--plan-scale', String(1.28 - 0.28 * dron));
      style.setProperty('--navbar-o', String(range(p, 0.25, 0.45)));

      if (planRef.current) {
        planRef.current.style.pointerEvents = p >= 0.85 ? 'auto' : 'none';
      }
      const ready = p >= 0.85;
      setChipsReady((previous) => (previous === ready ? previous : ready));
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [showFrame]);

  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, close]);

  return (
    <div ref={rootRef} className="garage-scroll relative h-[280svh] md:h-[320svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#06080B]">
        <div className="garage-scroll__facade absolute inset-0">
          <img
            ref={layerA}
            src={frameSrc(0)}
            alt="Fachada del taller con la persiana abriéndose"
            className="garage-scroll__frame"
            decoding="async"
            fetchPriority="high"
          />
          <img
            ref={layerB}
            src={frameSrc(0)}
            alt=""
            aria-hidden="true"
            className="garage-scroll__frame opacity-0"
            decoding="async"
          />
        </div>

        <div className="garage-scroll__hero absolute inset-x-0 top-0 z-10 flex h-full flex-col justify-center px-4">
          <div className="mx-auto w-full max-w-6xl" style={{ paddingTop: `${NAVBAR_OFFSET}px` }}>
            <h1 className="racing-title max-w-5xl text-5xl sm:text-7xl lg:text-8xl">
              {lead && <span>{lead}</span>}
              <span className="impact-red">{impact}</span>
            </h1>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(NOTA_OPEN_EVENT))}
                className="btn-racing btn-racing--primary t-press min-h-11"
              >
                {ctaLabel}
              </button>
            </div>
          </div>
        </div>

        <div ref={planRef} className="garage-scroll__plan absolute inset-0 z-20">
          <BayOverlayLayer hotspots={hotspots} services={services} activeId={activeId} onSelect={setActiveId} />
        </div>

        <button
          type="button"
          aria-label="Ir al plano del taller"
          onClick={() => {
            const root = rootRef.current;
            if (!root) return;
            const travel = root.offsetHeight - window.innerHeight;
            window.scrollTo({ top: root.offsetTop + travel * 0.9, behavior: 'smooth' });
          }}
          className="garage-scroll__arrow t-focus-ring absolute bottom-24 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#06080B]/70 text-white backdrop-blur"
        >
          <ArrowDown size={20} aria-hidden="true" />
        </button>

        {chipsReady && (
          <div
            className="absolute inset-x-0 bottom-5 z-40 flex gap-2 overflow-x-auto px-4 pr-24 lg:hidden"
            aria-label="Accesos rápidos a bahías"
          >
            {hotspots
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((hotspot, index) => (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => setActiveId(activeId === hotspot.id ? null : hotspot.id)}
                  aria-pressed={activeId === hotspot.id}
                  className={`t-press inline-flex shrink-0 min-h-11 items-center gap-2 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider ${
                    activeId === hotspot.id
                      ? 'border-white text-white'
                      : 'border-white/30 bg-[#06080B]/85 text-white'
                  }`}
                  style={activeId === hotspot.id ? { backgroundColor: hotspot.lightColor } : undefined}
                >
                  <span className="bay-number">0{index + 1}</span>
                  {hotspot.title}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
