'use client';

import { useNotaReserva, openNotaModal } from './useNotaReserva';

export function NotaReserva() {
  const { state, estado, removeItem } = useNotaReserva();
  if (estado === 'vacia' || estado === 'confirmada') return null;

  const totalMin = state.items.reduce((sum, item) => sum + item.durationMinutes, 0);
  const totalPrice = state.items.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <aside
      className="note-sheet note-tilt fixed bottom-20 right-4 z-40 w-64 md:right-6"
      aria-label="Mi nota de reserva"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="note-hand text-2xl text-[#0A0A0A]">Mi nota</span>
        <span className="font-[family-name:var(--site-font-condensed)] text-[11px] font-bold uppercase tracking-wider text-[#EE1C25]">
          {state.bayName ?? 'Taller'}
        </span>
      </div>
      <ul className="note-hand mt-2 space-y-0.5 text-lg text-[#1A1A1A]">
        {state.items.map((item) => (
          <li key={item.serviceId} className="flex items-center justify-between gap-2">
            <span className="truncate">{item.name}</span>
            <button
              type="button"
              onClick={() => removeItem(item.serviceId)}
              aria-label={`Quitar ${item.name}`}
              className="min-h-11 min-w-11 shrink-0 text-base text-[#EE1C25]"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between border-t border-[#38BDF8]/40 pt-2 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase text-[#1A1A1A]">
        <span>~{totalMin} min</span>
        <span>${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(totalPrice)}</span>
      </div>
      <button
        type="button"
        onClick={openNotaModal}
        className="btn-racing btn-racing--primary t-press mt-3 w-full text-xs"
      >
        Firmar reserva
      </button>
    </aside>
  );
}
