import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { SceneHotspot } from '@/modules/scene/schema';

function formatPrice(value: number | null, currency: string): string | null {
  if (value === null) return null;
  return `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(value)} ${currency}`;
}

function DetailBody({
  hotspot,
  onClose,
  onReserve,
}: {
  hotspot: SceneHotspot;
  onClose: () => void;
  onReserve?: ((hotspot: SceneHotspot) => void) | undefined;
}) {
  const price = formatPrice(hotspot.priceFrom, hotspot.currency);
  const reserveHref = `/reservar?service=${hotspot.serviceId ?? ''}&bay=${hotspot.workBayId ?? ''}`;

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-2">
        <Badge tone={hotspot.category === 'detailing' ? 'danger' : 'warning'} dot>
          {hotspot.category.replaceAll('_', ' ')}
        </Badge>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle de bahía"
          className="t-press t-focus-ring min-h-11 rounded border border-white/20 px-3 text-xs font-bold uppercase tracking-wider"
        >
          Cerrar
        </button>
      </div>
      <h3 className="racing-title mt-3 text-xl">{hotspot.title}</h3>
      {hotspot.subtitle && <p className="mt-2 text-sm text-[var(--site-text-muted)]">{hotspot.subtitle}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {hotspot.durationMin && <span className="bay-number">~{hotspot.durationMin} min</span>}
        {price && <span className="font-bold">Desde ${price}</span>}
      </div>
      {onReserve ? (
        <button
          type="button"
          onClick={() => onReserve(hotspot)}
          className="btn-racing btn-racing--primary t-press mt-5 w-full"
        >
          Reservar este servicio
        </button>
      ) : (
        <Link href={reserveHref} className="btn-racing btn-racing--primary t-press mt-5 w-full">
          Reservar este servicio
        </Link>
      )}
    </div>
  );
}

export function ServiceDetailCard({
  hotspot,
  onClose,
  onReserve,
}: {
  hotspot: SceneHotspot;
  onClose: () => void;
  onReserve?: ((hotspot: SceneHotspot) => void) | undefined;
}) {
  const openLeft = hotspot.rect.x > 60;
  const left = openLeft
    ? Math.max(2, hotspot.rect.x - 34)
    : Math.min(64, hotspot.rect.x + hotspot.rect.width + 2);
  const top = Math.max(6, Math.min(66, hotspot.rect.y + hotspot.rect.height / 2 - 14));

  return (
    <>
      <aside
        className="absolute z-20 hidden w-72 rounded border border-white/10 bg-[#0E131B]/90 shadow-2xl backdrop-blur-md lg:block"
        style={{ left: `${left}%`, top: `${top}%`, borderLeftColor: hotspot.lightColor, borderLeftWidth: '3px' }}
        role="dialog"
        aria-label={`Detalle de ${hotspot.title}`}
      >
        <DetailBody hotspot={hotspot} onClose={onClose} onReserve={onReserve} />
      </aside>
      <div
        className="fixed inset-x-0 bottom-0 z-40 rounded-t-lg border-t-2 bg-[#0E131B]/95 shadow-2xl backdrop-blur-md lg:hidden"
        style={{ borderTopColor: hotspot.lightColor }}
        role="dialog"
        aria-label={`Detalle de ${hotspot.title}`}
      >
        <DetailBody hotspot={hotspot} onClose={onClose} onReserve={onReserve} />
      </div>
    </>
  );
}
