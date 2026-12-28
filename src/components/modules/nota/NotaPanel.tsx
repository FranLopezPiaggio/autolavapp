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
import { HintLabel } from './HintLabel';
import { detectPlateFormat } from '@/modules/crm/plate';
import { NOTA_OPEN_EVENT, useNotaReserva } from './useNotaReserva';
import type { ServiceRow, WorkBayRow } from '@/modules/catalog/types';

const PAGE_SIZE = 3;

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

export function NotaPanel({
  services,
  bays,
}: {
  services: ServiceRow[];
  bays: WorkBayRow[];
}) {
  const { state, estado, addItem, removeItem, setHorario, clear } = useNotaReserva();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dayPage, setDayPage] = useState(0);
  const [slotPage, setSlotPage] = useState(0);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [plate, setPlate] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ plate: string; appointmentIds: string[] } | null>(null);
  const days = upcomingDays(9);

  useEffect(() => {
    const onOpen = () => {
      setDone(null);
      setError(null);
      setStep(1);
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
      if (!cancelled) {
        setSlots(result.success ? result.data : []);
        setSlotPage(0);
      }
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

  const bay = bays.find((candidate) => candidate.id === state.workBayId);
  const extras = services
    .filter(
      (service) =>
        service.active &&
        bay &&
        service.category === bay.category &&
        !state.items.some((item) => item.serviceId === service.id),
    )
    .slice(0, PAGE_SIZE);
  const visibleDays = days.slice(dayPage * PAGE_SIZE, dayPage * PAGE_SIZE + PAGE_SIZE);
  const visibleSlots = slots.slice(slotPage * PAGE_SIZE, slotPage * PAGE_SIZE + PAGE_SIZE);
  const totalMin = state.items.reduce((sum, item) => sum + item.durationMinutes, 0);
  const totalPrice = state.items.reduce((sum, item) => sum + Number(item.price || 0), 0);

  async function handleConfirm() {
    if (!state.workBayId || !state.startsAt || !plate.trim() || !phone.trim()) return;
    setPending(true);
    setError(null);
    const result = await createNoteBookingAction({
      workBayId: state.workBayId,
      startsAt: state.startsAt,
      plate: plate.trim(),
      phone: phone.trim(),
      ...(name.trim() ? { fullName: name.trim() } : {}),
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
    <div className="fixed inset-x-0 top-16 z-40 flex justify-end px-4" role="dialog" aria-modal="false" aria-label="Mi nota de reserva">
      <div className="note-sheet note-tilt--alt relative max-h-[calc(100svh-5rem)] w-full max-w-md overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="note-hand text-3xl text-[#0A0A0A]">
              {done ? '¡Reserva firmada!' : 'Mi nota'}
            </h2>
            {!done && (
              <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#EE1C25]">
                {state.bayName ?? 'Taller'} · ~{totalMin} min · ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(totalPrice)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar nota"
            className="t-press t-focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#EE1C25] text-2xl leading-none text-[#0A0A0A]"
          >
            ×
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
            <ol className="mt-3 flex gap-2 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase">
              {(['Servicios', 'Día y hora', 'Tus datos'] as const).map((label, index) => (
                <li
                  key={label}
                  className={`rounded px-2 py-1 ${step === index + 1 ? 'bg-[#EE1C25] text-white' : 'border border-[#38BDF8] text-[#0A0A0A]'}`}
                >
                  {index + 1}. {label}
                </li>
              ))}
            </ol>

            {step === 1 && (
              <div className="mt-4">
                <p className="text-sm text-[#1A1A1A]/80">
                  Estos son los servicios que guardaste al recorrer los slots. Tocá <span className="font-bold">×</span> para quitar alguno o sumá un extra.
                </p>
                <p className="mt-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
                  En tu nota
                </p>
                <ul className="note-hand mt-1 space-y-1 text-xl text-[#1A1A1A]">
                  {state.items.map((item) => (
                    <li key={item.serviceId} className="flex items-center justify-between gap-2">
                      <span>{item.name}</span>
                      <button type="button" onClick={() => removeItem(item.serviceId)} aria-label={`Quitar ${item.name}`} className="min-h-11 min-w-11 text-[#EE1C25]">
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
                {extras.length > 0 && (
                  <>
                    <p className="mt-4 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
                      Sumar extras
                    </p>
                    <div className="mt-2 space-y-1">
                      {extras.map((service) => (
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
                              bay!.id,
                              bay!.name,
                            )
                          }
                          className="t-press flex min-h-11 w-full items-center justify-between rounded border border-[#38BDF8] px-3 text-left font-[family-name:var(--site-font-condensed)] text-xs font-bold text-[#0A0A0A]"
                        >
                          <span>{service.name}</span>
                          <span className="text-[#EE1C25]">+ {service.durationMinutes} min</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={estado === 'vacia'}
                  className="btn-racing btn-racing--primary t-press mt-5 w-full"
                >
                  Elegir día y horario
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="mt-4">
                <p className="text-sm text-[#1A1A1A]/80">
                  Elegí el día y un horario disponible de la bahía. Atendemos <span className="font-bold">lunes a sábados, 8:00 a 19:00</span>.
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">Día</p>
                  {dayPage > 0 && (
                    <button type="button" onClick={() => setDayPage((p) => p - 1)} className="min-h-11 px-2 text-xs font-bold text-[#EE1C25]">← Anteriores</button>
                  )}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {visibleDays.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setHorario(day, '')}
                      aria-pressed={state.day === day}
                      className={`t-press min-h-11 rounded border font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase ${
                        state.day === day ? 'border-[#EE1C25] bg-[#EE1C25] text-white' : 'border-[#38BDF8] text-[#0A0A0A]'
                      }`}
                    >
                      {dayLabel(day)}
                    </button>
                  ))}
                </div>
                {(dayPage + 1) * PAGE_SIZE < days.length && (
                  <button type="button" onClick={() => setDayPage((p) => p + 1)} className="mt-1 min-h-11 text-xs font-bold text-[#EE1C25]">
                    Siguientes días →
                  </button>
                )}

                {state.day && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">Horario</p>
                      {slotPage > 0 && (
                        <button type="button" onClick={() => setSlotPage((p) => p - 1)} className="min-h-11 px-2 text-xs font-bold text-[#EE1C25]">← Anteriores</button>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {visibleSlots.map((slot) => (
                        <button
                          key={slot.startsAt}
                          type="button"
                          onClick={() => setHorario(state.day!, slot.startsAt)}
                          aria-pressed={state.startsAt === slot.startsAt}
                          className={`t-press min-h-11 rounded border font-[family-name:var(--site-font-condensed)] text-sm font-bold ${
                            state.startsAt === slot.startsAt ? 'border-[#EE1C25] bg-[#EE1C25] text-white' : 'border-[#38BDF8] text-[#0A0A0A]'
                          }`}
                        >
                          {slotLabel(slot.startsAt)}
                        </button>
                      ))}
                    </div>
                    {(slotPage + 1) * PAGE_SIZE < slots.length && (
                      <button type="button" onClick={() => setSlotPage((p) => p + 1)} className="mt-1 min-h-11 text-xs font-bold text-[#EE1C25]">
                        Más horarios →
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => setStep(1)} className="btn-racing btn-racing--ghost t-press px-4">←</button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!state.startsAt}
                    className="btn-racing btn-racing--primary t-press flex-1"
                  >
                    Completar datos
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="mt-4">
                <p className="text-sm text-[#1A1A1A]/80">
                  Para agendar el turno solo nos falta <span className="font-bold">identificarte</span>: tu nombre (opcional), la patente del vehículo y un teléfono para avisarte por WhatsApp.
                </p>
                <div className="mt-4 grid gap-3">
                  <TextField
                    label={
                      <HintLabel
                        label="Nombre y apellido"
                        title="Opcional"
                        body="Lo usamos para personalizar tus avisos. Si lo dejás vacío te registramos por teléfono."
                        examples={['Ej: Juan Pérez']}
                      />
                    }
                    placeholder="Ej: Juan Pérez"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    size="lg"
                  />
                  <div>
                    <HintLabel
                      label="Patente"
                      title="Identifica tu vehículo"
                      body="Escribí la patente argentina: 2 letras, 3 números y 2 letras. La ponemos en mayúsculas automáticamente."
                      examples={['AA123BB', 'AG759LH']}
                    />
                    <div className="arg-plate mt-2">
                      <div className="arg-plate__header">
                        <span className="arg-plate__mercosur">MERCOSUR</span>
                        <span className="arg-plate__country">REPÚBLICA ARGENTINA</span>
                        <span className="arg-plate__flag" aria-hidden="true" />
                      </div>
                      <div className="arg-plate__body">
                        <div className="arg-plate__cells" aria-hidden="true">
                          {Array.from({ length: 7 }, (_, index) => <span key={index} />)}
                        </div>
                        <input
                          aria-label="Patente"
                          value={plate}
                          onChange={(e) => setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7))}
                          placeholder="AA123BB"
                          required
                          autoComplete="off"
                          className="arg-plate__input"
                        />
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[#0A0A0A]/70">
                      {plate.length === 7
                        ? `Formato: ${detectPlateFormat(plate)} ✓`
                        : '2 letras · 3 números · 2 letras'}
                    </p>
                  </div>
                  <TextField
                    label={
                      <HintLabel
                        label="Teléfono / WhatsApp"
                        title="Te avisamos por WhatsApp"
                        body="Con este número te confirmamos el turno y te avisamos cuando el vehículo esté listo. Incluí el código de área."
                        examples={['+54 9 11 5555-1234']}
                      />
                    }
                    hint={phone.replace(/\D/g, '').length >= 10 ? 'Listo para avisos por WhatsApp ✓' : 'Con código de área, ej +54 9 11'}
                    placeholder="Ej: +54 9 11 5555-1234"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    size="lg"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                  />
                </div>
                {error && <p className="mt-3 text-sm font-bold text-[#EE1C25]">{error}</p>}
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => setStep(2)} className="btn-racing btn-racing--ghost t-press px-4">←</button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={!state.startsAt || !plate.trim() || !phone.trim()}
                    className="btn-racing btn-racing--primary t-press flex-1"
                  >
                    {pending ? 'Guardando…' : 'Firmar y reservar'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
