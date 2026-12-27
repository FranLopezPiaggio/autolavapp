'use client';

import { openNotaModal, useNotaReserva } from './useNotaReserva';
import type { ServiceRow, WorkBayRow } from '@/modules/catalog/types';

export function ServiciosCuadernillo({
  services,
  bays,
}: {
  services: ServiceRow[];
  bays: WorkBayRow[];
}) {
  const { state, addItem } = useNotaReserva();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="prime-banner -mx-4 mb-8 w-[calc(100%+2rem)]">Catálogo · Tibu&apos;s Prime</div>
      <div className="note-sheet note-tilt relative mx-auto max-w-4xl px-4 py-10">
        <h1 className="note-hand text-4xl text-[#0A0A0A]">Servicios del taller</h1>
        <p className="mt-1 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#EE1C25]">
          Tocá los que querés sumar a tu nota
        </p>
        <ul className="mt-5 space-y-2">
          {services
            .filter((service) => service.active)
            .map((service) => {
              const bay = bays.find((candidate) => candidate.category === service.category && candidate.isActive && !candidate.blocked);
              const added = state.items.some((item) => item.serviceId === service.id);
              return (
                <li key={service.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#38BDF8]/35 pb-2">
                  <div className="min-w-0 flex-1">
                    <p className="note-hand text-2xl text-[#1A1A1A]">{service.name}</p>
                    <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase text-[#0A0A0A]/70">
                      {service.category.replaceAll('_', ' ')} · {service.durationMinutes} min · ${Number(service.basePrice).toLocaleString('es-AR')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!bay}
                    onClick={() => {
                      if (!bay) return;
                      addItem(
                        {
                          serviceId: service.id,
                          name: service.name,
                          category: service.category,
                          durationMinutes: service.durationMinutes,
                          price: service.basePrice,
                        },
                        bay.id,
                        bay.name,
                      );
                    }}
                    aria-pressed={added}
                    className={`t-press min-h-11 shrink-0 rounded border px-4 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase ${
                      added ? 'border-[#00A844] bg-[#00A844] text-white' : 'border-[#EE1C25] bg-[#EE1C25] text-white'
                    }`}
                  >
                    {added ? '✓ Agregado' : '+ Agregar'}
                  </button>
                </li>
              );
            })}
        </ul>
        <button type="button" onClick={openNotaModal} className="btn-racing btn-racing--primary t-press mt-6 w-full">
          Firmar reserva
        </button>
      </div>
    </div>
  );
}
