'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button-clean';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { Badge } from '@/components/ui/badge';
import { isDayOpen } from '@/modules/booking/rules';
import type { ServiceRow } from '@/modules/catalog/types';
import { createBookingAction, getAvailabilityAction, type AvailabilitySlot } from '@/adapters/web/booking/actions';

type Category = 'quick_wash' | 'detailing';

function upcomingDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < count) {
    if (isDayOpen(cursor)) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function slotLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

const STEPS = ['Servicio', 'Día y horario', 'Tus datos', 'Confirmar'];

export function BookingWizard({
  services,
  initialServiceId,
}: {
  services: ServiceRow[];
  initialServiceId?: string | undefined;
}) {
  const days = upcomingDays(6);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [category, setCategory] = useState<Category>(
    services.find((s) => s.id === initialServiceId)?.category ?? 'quick_wash',
  );
  const [serviceId, setServiceId] = useState<string>(
    initialServiceId && services.some((s) => s.id === initialServiceId)
      ? initialServiceId
      : (services.find((s) => s.category === 'quick_wash')?.id ?? ''),
  );
  const [day, setDay] = useState<string>(dayKey(days[0]!));
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slot, setSlot] = useState<AvailabilitySlot | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    appointmentId: string;
    status: string;
    startsAt: string;
    plate: string;
    noticeBody: string;
    noticeLink?: string;
  } | null>(null);

  const selectedService = services.find((s) => s.id === serviceId);
  const visibleServices = services.filter((s) => s.active && s.category === category);

  useEffect(() => {
    if (step !== 2 || !serviceId) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSlot(null);
    getAvailabilityAction({ serviceId, day: new Date(`${day}T12:00:00`).toISOString() })
      .then((result) => {
        if (!cancelled) {
          if (result.success) setSlots(result.data);
          else setError(result.error);
        }
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo consultar disponibilidad');
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, serviceId, day]);

  async function handleConfirm() {
    if (!slot || !selectedService) return;
    setPending(true);
    setError(null);
    const result = await createBookingAction({
      serviceId,
      startsAt: slot.startsAt,
      fullName: fullName.trim(),
      phone: phone.trim(),
      plate: plate.trim(),
      ...(brand.trim() ? { brand: brand.trim() } : {}),
      ...(model.trim() ? { model: model.trim() } : {}),
    });
    setPending(false);
    if (result.success) {
      setConfirmation(result.data);
      setStep(4);
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Badge tone="warning" dot>Reserva en 3 pasos</Badge>
      <h1 className="racing-title mt-4 text-3xl sm:text-5xl">Reservar turno</h1>

      <div className="t-progress mt-6 h-2 w-full overflow-hidden rounded-full bg-[#2A2A2E]">
        <div
          className="t-progress-fill h-full bg-[var(--site-primary)]"
          style={{ width: `${confirmation ? 100 : step * 25}%` }}
        />
      </div>
      <ol className="mt-3 flex justify-between text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA]">
        {STEPS.map((label, index) => (
          <li key={label} className={step >= index + 1 ? 'text-[var(--site-accent)]' : ''}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      {error && (
        <div className="t-input is-error is-shaking mt-6 rounded-lg border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm">
          <p className="t-error-msg">{error}</p>
        </div>
      )}

      {confirmation ? (
        <div className="racing-card mt-8 flex flex-col items-center p-8 text-center">
          <div className="t-success-check" data-state="in" aria-hidden="true">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="30" stroke="var(--site-success)" strokeWidth="3" />
              <path d="M18 33l9 9 19-21" stroke="var(--site-success)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="racing-title mt-5 text-2xl">Turno registrado</h2>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {selectedService?.name} · {new Date(confirmation.startsAt).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })} · Patente {confirmation.plate}
          </p>
          <p className="mt-4 max-w-md rounded-lg border border-[#2A2A2E] bg-[#0B0B0C] p-3 text-sm text-[#D4D4D8]">
            {confirmation.noticeBody}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {confirmation.noticeLink && (
              <a href={confirmation.noticeLink} target="_blank" rel="noreferrer" className="btn-racing btn-racing--signal t-press">
                Enviar aviso por WhatsApp
              </a>
            )}
            <Link href={`/mi-vehiculo?patente=${encodeURIComponent(confirmation.plate)}`} className="btn-racing btn-racing--ghost t-press">
              Ver mi vehículo
            </Link>
          </div>
        </div>
      ) : (
        <div className="racing-card mt-8 p-5 sm:p-8">
          {step === 1 && (
            <div>
              <SegmentedControl
                aria-label="Categoría de servicio"
                kind="tabs"
                value={category}
                onChange={(value) => setCategory(value as Category)}
                options={[
                  { value: 'quick_wash', label: 'Quick Wash' },
                  { value: 'detailing', label: 'Detailing' },
                ]}
              />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {visibleServices.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setServiceId(service.id)}
                    aria-pressed={serviceId === service.id}
                    className={`t-press t-focus-ring min-h-11 rounded-xl border p-4 text-left ${
                      serviceId === service.id
                        ? 'border-[var(--site-primary)] bg-[var(--site-primary)]/10'
                        : 'border-[#2A2A2E] bg-[var(--site-surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{service.name}</span>
                      <span className="bay-number">${Number(service.basePrice).toLocaleString('es-AR')}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#A1A1AA]">{service.durationMinutes} min</p>
                  </button>
                ))}
              </div>
              <div className="mt-7 flex justify-end">
                <Button size="lg" disabled={!serviceId} onClick={() => setStep(2)}>
                  Elegir día y horario
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-lg font-bold">Elegí día y horario · {selectedService?.name}</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {days.map((date) => {
                  const key = dayKey(date);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDay(key)}
                      aria-pressed={day === key}
                      className={`t-press t-focus-ring min-h-11 rounded-lg border px-4 text-sm font-bold uppercase ${
                        day === key
                          ? 'border-[var(--site-accent)] bg-[var(--site-accent)] text-[#0B0B0C]'
                          : 'border-[#2A2A2E]'
                      }`}
                    >
                      {date.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </button>
                  );
                })}
              </div>

              {loadingSlots && (
                <div className="t-progress mt-6 h-1 w-full overflow-hidden bg-[#2A2A2E]">
                  <div className="t-progress-sweep h-full w-1/3 bg-[var(--site-accent)]" />
                </div>
              )}

              <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.map((candidate) => (
                  <button
                    key={candidate.startsAt}
                    type="button"
                    onClick={() => setSlot(candidate)}
                    aria-pressed={slot?.startsAt === candidate.startsAt}
                    className={`t-press t-focus-ring min-h-11 rounded-lg border text-sm font-bold ${
                      slot?.startsAt === candidate.startsAt
                        ? 'border-[var(--site-primary)] bg-[var(--site-primary)] text-white'
                        : 'border-[#2A2A2E] text-[var(--site-accent)] hover:border-[var(--site-accent)]'
                    }`}
                  >
                    {slotLabel(candidate.startsAt)}
                  </button>
                ))}
              </div>
              {!loadingSlots && slots.length === 0 && (
                <p className="mt-6 text-sm text-[#A1A1AA]">No hay cupos para ese día. Probá con otra fecha.</p>
              )}
              {slot && <p className="mt-4 text-xs uppercase tracking-wider text-[#A1A1AA]">Asignación automática: {slot.bayName}</p>}

              <div className="mt-7 flex justify-between">
                <Button variant="ghost" size="lg" onClick={() => setStep(1)}>Volver</Button>
                <Button size="lg" disabled={!slot} onClick={() => setStep(3)}>Ingresar datos</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-lg font-bold">Datos del cliente y vehículo</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <TextField label="Nombre y apellido" value={fullName} onChange={(e) => setFullName(e.target.value)} required size="lg" />
                <TextField label="Teléfono / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} required size="lg" />
                <TextField label="Patente" value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} required size="lg" maxLength={10} />
                <TextField label="Marca" value={brand} onChange={(e) => setBrand(e.target.value)} optional size="lg" />
                <TextField label="Modelo" value={model} onChange={(e) => setModel(e.target.value)} optional size="lg" />
              </div>
              <div className="mt-7 flex justify-between">
                <Button variant="ghost" size="lg" onClick={() => setStep(2)}>Volver</Button>
                <Button
                  size="lg"
                  loading={pending}
                  disabled={!fullName.trim() || !phone.trim() || !plate.trim()}
                  onClick={handleConfirm}
                >
                  Confirmar reserva
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
