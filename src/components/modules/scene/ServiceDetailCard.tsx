import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { SceneHotspot } from '@/modules/scene/schema';
import type { ServiceRow } from '@/modules/catalog/types';
import { openNotaModal, useNotaReserva } from '@/components/modules/nota/useNotaReserva';

function formatPrice(value: number | null, currency: string): string | null {
  if (value === null) return null;
  return `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(value)} ${currency}`;
}

function variantOf(hotspot: SceneHotspot): 'service' | 'quote' | 'info' {
  if (hotspot.category === 'bodywork' || hotspot.category === 'paint') return 'quote';
  if (hotspot.category === 'quick_wash' || hotspot.category === 'detailing') return 'service';
  return 'info';
}

function DetailBody({
  hotspot,
  services,
  onClose,
  onReserve,
}: {
  hotspot: SceneHotspot;
  services?: ServiceRow[] | undefined;
  onClose: () => void;
  onReserve?: ((hotspot: SceneHotspot) => void) | undefined;
}) {
  const variant = variantOf(hotspot);
  const price = formatPrice(hotspot.priceFrom, hotspot.currency);
  const reserveHref = `/reservar?service=${hotspot.serviceId ?? ''}&bay=${hotspot.workBayId ?? ''}`;
  const quoteHref = `https://wa.me/?text=${encodeURIComponent(`Hola, quiero un presupuesto de ${hotspot.title.toLowerCase()}`)}`;
  const { state, addItem } = useNotaReserva();
  const bayServices = (services ?? []).filter(
    (service) => service.active && service.category === hotspot.category,
  );
  const mainService =
    bayServices.find((service) => service.id === hotspot.serviceId) ?? bayServices[0];
  const extras = bayServices
    .filter((service) => service.id !== mainService?.id)
    .slice(0, 2);

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-2">
        <Badge tone={variant === 'service' ? (hotspot.category === 'detailing' ? 'danger' : 'warning') : 'neutral'} dot>
          {variant === 'quote' ? 'Presupuesto' : variant === 'info' ? 'Información' : hotspot.category.replaceAll('_', ' ')}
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
      {variant === 'service' && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          {hotspot.durationMin && <span className="bay-number">~{hotspot.durationMin} min</span>}
          {price && <span className="font-bold">Desde ${price}</span>}
        </div>
      )}
      {variant === 'service' && mainService && hotspot.workBayId ? (
        <>
          <button
            type="button"
            onClick={() =>
              addItem(
                {
                  serviceId: mainService.id,
                  name: mainService.name,
                  category: mainService.category,
                  durationMinutes: mainService.durationMinutes,
                  price: mainService.basePrice,
                },
                hotspot.workBayId!,
                hotspot.bayName ?? 'Bahía',
              )
            }
            aria-pressed={state.items.some((item) => item.serviceId === mainService.id)}
            className={`btn-racing t-press mt-5 w-full ${
              state.items.some((item) => item.serviceId === mainService.id)
                ? 'btn-racing--signal'
                : 'btn-racing--primary'
            }`}
          >
            {state.items.some((item) => item.serviceId === mainService.id)
              ? '✓ Servicio guardado'
              : 'Guardar servicio'}
          </button>
          {extras.length > 0 && (
            <>
              <p className="mt-4 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">
                Extras
              </p>
              <div className="mt-2 space-y-1">
                {extras.map((service) => {
                  const added = state.items.some((item) => item.serviceId === service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() =>
                        addItem(
                          {
                            serviceId: service.id,
                            name: service.name,
                            category: service.category,
                            durationMinutes: service.durationMinutes,
                            price: service.basePrice,
                          },
                          hotspot.workBayId!,
                          hotspot.bayName ?? 'Bahía',
                        )
                      }
                      aria-pressed={added}
                      className={`t-press flex min-h-11 w-full items-center justify-between rounded border px-3 text-left font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase ${
                        added ? 'border-[var(--site-success)] text-[var(--site-success)]' : 'border-white/25 text-white'
                      }`}
                    >
                      <span>{service.name}</span>
                      <span>{added ? '✓' : `+ $${Number(service.basePrice).toLocaleString('es-AR')}`}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <button type="button" onClick={openNotaModal} className="btn-racing btn-racing--ghost t-press mt-4 w-full text-xs">
            Abrir mi nota
          </button>
        </>
      ) : variant === 'service' && onReserve ? (
        <button type="button" onClick={() => onReserve(hotspot)} className="btn-racing btn-racing--primary t-press mt-5 w-full">
          Reservar este servicio
        </button>
      ) : variant === 'service' ? (
        <Link href={reserveHref} className="btn-racing btn-racing--primary t-press mt-5 w-full">
          Reservar este servicio
        </Link>
      ) : variant === 'quote' ? (
        <a href={quoteHref} target="_blank" rel="noreferrer" className="btn-racing btn-racing--signal t-press mt-5 w-full">
          Pedir presupuesto
        </a>
      ) : (
        <Link href="/reservar" className="btn-racing btn-racing--ghost t-press mt-5 w-full">
          Reservar turno
        </Link>
      )}
    </div>
  );
}

export function ServiceDetailCard({
  hotspot,
  services,
  onClose,
  onReserve,
}: {
  hotspot: SceneHotspot;
  services?: ServiceRow[] | undefined;
  onClose: () => void;
  onReserve?: ((hotspot: SceneHotspot) => void) | undefined;
}) {
  const openLeft = hotspot.rect.x > 60;
  const left = openLeft
    ? Math.max(2, hotspot.rect.x - 34)
    : Math.min(78, hotspot.rect.x + hotspot.rect.width + 2);
  const top = Math.max(6, Math.min(66, hotspot.rect.y + hotspot.rect.height / 2 - 14));

  return (
    <>
      <aside
        className="absolute z-20 hidden w-72 rounded border border-white/10 bg-[#0E131B]/90 shadow-2xl backdrop-blur-md lg:block"
        style={{ left: `${left}%`, top: `${top}%`, borderLeftColor: hotspot.lightColor, borderLeftWidth: '3px' }}
        role="dialog"
        aria-label={`Detalle de ${hotspot.title}`}
      >
        <DetailBody hotspot={hotspot} services={services} onClose={onClose} onReserve={onReserve} />
      </aside>
      <div
        className="fixed inset-x-0 bottom-0 z-40 rounded-t-lg border-t-2 bg-[#0E131B]/95 shadow-2xl backdrop-blur-md lg:hidden"
        style={{ borderTopColor: hotspot.lightColor }}
        role="dialog"
        aria-label={`Detalle de ${hotspot.title}`}
      >
        <DetailBody hotspot={hotspot} services={services} onClose={onClose} onReserve={onReserve} />
      </div>
    </>
  );
}
