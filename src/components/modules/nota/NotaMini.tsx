'use client';

import { useEffect, useState } from 'react';
import { NOTA_OPEN_EVENT, useNotaReserva } from './useNotaReserva';

export function NotaMini() {
  const { state, estado } = useNotaReserva();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(NOTA_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(NOTA_OPEN_EVENT, onOpen);
  }, []);

  if (estado === 'vacia' || estado === 'confirmada') return null;

  return (
    <button
      type="button"
      onClick={() => {
        setOpen(true);
        window.dispatchEvent(new Event(NOTA_OPEN_EVENT));
      }}
      aria-expanded={open}
      aria-label={`Abrir mi nota (${state.items.length} ${state.items.length === 1 ? 'servicio' : 'servicios'})`}
      className="t-press t-focus-ring relative flex min-h-11 items-center gap-2 rounded border border-[#EE1C25]/70 bg-[#FFFDF5] px-2.5 text-[#0A0A0A] shadow-md"
    >
      <span className="note-hand text-lg leading-none">Nota</span>
      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#EE1C25] px-1 font-[family-name:var(--site-font-condensed)] text-xs font-bold text-white">
        {state.items.length}
      </span>
    </button>
  );
}
