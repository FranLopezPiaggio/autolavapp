'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TextField } from '@/components/ui/text-field';
import {
  createNoteBookingAction,
  getNoteAvailabilityAction,
  type AvailabilitySlot,
} from '@/adapters/web/booking/actions';
import { isDayOpen } from '@/modules/booking/rules';
import { NOTA_OPEN_EVENT, useNotaReserva } from './useNotaReserva';

function upcomingDays(count: number): string[] {
  const days: string[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < count) {
    if (isDayOpen(cursor)) {
      days.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`);
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function dayLabel(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function slotLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

export function NotaModal() {
  const { state, estado, setHorario, removeItem, clear } = useNotaReserva();
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [plate, setPlate] = useState('');
  const [phone, setPhone] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ plate: string; appointmentIds: string[] } | null>(null);
  const days = upcomingDays(6);

  useEffect(() => {
    const onOpen = () => {
      setDone(null);
      setError(null);
      setOpen(true);
    };
    window.addEventListener(NOTA_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(NOTA_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open || !state.workBayId || !state.day || state.items.length === 0) return;
    const totalMinutes = state.items.reduce((sum, item) => sum + item.durationMinutes, 0) + (state.items.length - 1) * 15;
    let cancelled = false;
    getNoteAvailabilityAction({
      workBayId: state.workBayId,
      totalMinutes,
      day: state.day,
    }).then((result) => {
      if (!cancelled) setSlots(result.success ? result.data : []);
    });
    return () => {
      cancelled = true;
    };
  }, [open, state.workBayId, state.day, state.items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  async function handleConfirm() {
    if (!state.workBayId || !state.startsAt || !plate.trim() || !phone.trim()) return;
    setPending(true);
    setError(null);
    const result = await createNoteBookingAction({
      workBayId: state.workBayId,
      startsAt: state.startsAt,
      plate: plate.trim(),
      phone: phone.trim(),
      items: state.items.map((item) => item.serviceId),
    });
    setPending(false);
    if (result.success) {
      setDone({ plate: result.data.plate, appointmentIds: result.data.appointmentIds });
      clear();
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Firmar reserva">
      <div className="note-sheet note-tilt--alt relative max-h-[88vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <h2 className="note-hand text-3xl text-[#0A0A0A]">
            {done ? '¡Reserva firmada!' : 'Mi nota de reserva'}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            className="min-h-11 rounded border border-[#38BDF8] px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase text-[#0A0A0A]"
          >
            Cerrar
          </button>
        </div>

        {done ? (
          <div className="py-6">
            <p className="note-hand text-2xl text-[#0A0A0A]">
              Patente {done.plate} · {done.appointmentIds.length} {done.appointmentIds.length === 1 ? 'turno' : 'turnos'} en estado pendiente
            </p>
            <Link href={`/mi-vehiculo?patente=${encodeURIComponent(done.plate)}`} className="btn-racing btn-racing--primary t-press mt-5">
              Ver mi vehículo
            </Link>
          </div>
        ) : (
          <>
            <ul className="note-hand mt-3 space-y-1 text-xl text-[#1A1A1A]">
              {state.items.map((item) => (
                <li key={item.serviceId} className="flex items-center justify-between gap-2">
                  <span>{item.name}</span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.serviceId)}
                    aria-label={`Quitar ${item.name}`}
                    className="min-h-11 min-w-11 text-[#EE1C25]"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <p className="mt-4 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
              Elegí día
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {days.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setHorario(day, '')}
                  aria-pressed={state.day === day}
                  className={`t-press min-h-11 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase ${
                    state.day === day ? 'border-[#EE1C25] bg-[#EE1C25] text-white' : 'border-[#38BDF8] text-[#0A0A0A]'
                  }`}
                >
                  {dayLabel(day)}
                </button>
              ))}
            </div>

            {state.day && (
              <>
                <p className="mt-4 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
                  Elegí horario
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.startsAt}
                      type="button"
                      onClick={() => setHorario(state.day!, slot.startsAt)}
                      aria-pressed={state.startsAt === slot.startsAt}
                      className={`t-press min-h-11 rounded border font-[family-name:var(--site-font-condensed)] text-sm font-bold ${
                        state.startsAt === slot.startsAt
                          ? 'border-[#EE1C25] bg-[#EE1C25] text-white'
                          : 'border-[#38BDF8] text-[#0A0A0A]'
                      }`}
                    >
                      {slotLabel(slot.startsAt)}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextField label="Patente" value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} required size="lg" maxLength={10} />
              <TextField label="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} required size="lg" />
            </div>

            {error && <p className="mt-3 text-sm font-bold text-[#EE1C25]">{error}</p>}

            <button
              type="button"
              onClick={handleConfirm}
              disabled={!state.startsAt || !plate.trim() || !phone.trim() || estado === 'vacia'}
              className="btn-racing btn-racing--primary t-press mt-5 w-full"
            >
              {pending ? 'Guardando…' : 'Firmar y reservar'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
