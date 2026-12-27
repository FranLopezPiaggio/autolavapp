'use client';

import { useCallback, useEffect, useState } from 'react';

export type NotaEstado = 'vacia' | 'conItems' | 'conHorario' | 'confirmada';

export interface NotaItem {
  serviceId: string;
  name: string;
  category: 'quick_wash' | 'detailing';
  durationMinutes: number;
  price: string;
}

export interface NotaState {
  workBayId: string | null;
  bayName: string | null;
  items: NotaItem[];
  day: string | null;
  startsAt: string | null;
  confirmed: boolean;
}

const STORAGE_KEY = 'reserva-nota-v1';
export const NOTA_OPEN_EVENT = 'nota:open';

const EMPTY: NotaState = {
  workBayId: null,
  bayName: null,
  items: [],
  day: null,
  startsAt: null,
  confirmed: false,
};

function readStorage(): NotaState {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return EMPTY;
    const candidate = parsed as Partial<NotaState>;
    return {
      workBayId: typeof candidate.workBayId === 'string' ? candidate.workBayId : null,
      bayName: typeof candidate.bayName === 'string' ? candidate.bayName : null,
      items: Array.isArray(candidate.items) ? candidate.items : [],
      day: typeof candidate.day === 'string' ? candidate.day : null,
      startsAt: typeof candidate.startsAt === 'string' ? candidate.startsAt : null,
      confirmed: candidate.confirmed === true,
    };
  } catch {
    return EMPTY;
  }
}

export function notaEstado(state: NotaState): NotaEstado {
  if (state.confirmed) return 'confirmada';
  if (state.items.length === 0) return 'vacia';
  return state.startsAt ? 'conHorario' : 'conItems';
}

export function openNotaModal(): void {
  window.dispatchEvent(new Event(NOTA_OPEN_EVENT));
}

export function useNotaReserva() {
  const [state, setState] = useState<NotaState>(EMPTY);

  useEffect(() => {
    setState(readStorage());
    const onStorage = () => setState(readStorage());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((next: NotaState) => {
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('nota:changed'));
  }, []);

  useEffect(() => {
    const onChanged = () => setState(readStorage());
    window.addEventListener('nota:changed', onChanged);
    return () => window.removeEventListener('nota:changed', onChanged);
  }, []);

  const addItem = useCallback(
    (item: NotaItem, workBayId: string, bayName: string) => {
      const current = readStorage();
      const sameBay = current.workBayId === workBayId;
      const base = sameBay ? current : { ...EMPTY, workBayId, bayName };
      const exists = base.items.some((entry) => entry.serviceId === item.serviceId);
      const items = exists
        ? base.items.filter((entry) => entry.serviceId !== item.serviceId)
        : [...base.items, item];
      update({ ...base, items, day: null, startsAt: null, confirmed: false });
    },
    [update],
  );

  const removeItem = useCallback(
    (serviceId: string) => {
      const current = readStorage();
      const items = current.items.filter((item) => item.serviceId !== serviceId);
      update({ ...current, items, day: null, startsAt: null });
    },
    [update],
  );

  const setHorario = useCallback(
    (day: string, startsAt: string) => update({ ...readStorage(), day, startsAt }),
    [update],
  );

  const clear = useCallback(() => update(EMPTY), [update]);

  return {
    state,
    estado: notaEstado(state),
    addItem,
    removeItem,
    setHorario,
    clear,
  };
}
