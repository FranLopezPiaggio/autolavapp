'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button-clean';
import { TextField } from '@/components/ui/text-field';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { getVehiclePortalAction } from '@/adapters/web/booking/actions';

type PortalData = Awaited<ReturnType<typeof getVehiclePortalAction>>;

const STATUS_TONE: Record<string, 'warning' | 'info' | 'success' | 'danger' | 'neutral'> = {
  pendiente: 'warning',
  confirmado: 'info',
  en_proceso: 'info',
  listo_para_retirar: 'success',
  entregado: 'neutral',
  cancelado: 'danger',
};

export function VehiclePortal({ initialPlate = '' }: { initialPlate?: string }) {
  const [plate, setPlate] = useState(initialPlate);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<PortalData | null>(initialPlate ? null : null);

  async function search() {
    setPending(true);
    setResult(await getVehiclePortalAction(plate.trim()));
    setPending(false);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Badge tone="warning" dot>Portal del vehículo</Badge>
      <h1 className="racing-title mt-4 text-3xl sm:text-5xl">Mi vehículo</h1>
      <p className="mt-3 text-sm text-[#A1A1AA]">Consultá el estado actual, historial de turnos y avisos por patente.</p>

      <form
        className="racing-card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <div className="flex-1">
          <TextField
            label="Patente / Dominio"
            value={plate}
            onChange={(event) => setPlate(event.target.value.toUpperCase())}
            placeholder="AA123BC"
            maxLength={10}
            required
            size="lg"
          />
        </div>
        <Button type="submit" size="lg" loading={pending}>Consultar</Button>
      </form>

      {result && !result.success && (
        <div className="t-input is-error is-shaking mt-6 rounded-lg border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm">
          <p className="t-error-msg">{result.error}</p>
        </div>
      )}

      {result?.success && (
        <div className="mt-8 space-y-6">
          <div className="racing-card flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[var(--site-accent)] p-5">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#A1A1AA]">Vehículo</span>
              <p className="racing-title text-2xl">{result.data.plate}</p>
              <p className="text-sm text-[#A1A1AA]">{[result.data.brand, result.data.model].filter(Boolean).join(' ')}</p>
            </div>
            {result.data.appointments[0] && (
              <Badge tone={STATUS_TONE[result.data.appointments[0].status] ?? 'neutral'} live dot>
                {result.data.appointments[0].status.replaceAll('_', ' ')}
              </Badge>
            )}
          </div>

          <section>
            <h2 className="racing-title text-xl">Historial de turnos</h2>
            {result.data.appointments.length === 0 ? (
              <EmptyState className="mt-4" title="Sin turnos" text="Este vehículo todavía no tiene reservas registradas." />
            ) : (
              <div className="mt-4 space-y-2">
                {result.data.appointments.map((appointment) => (
                  <div key={appointment.id} className="racing-card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-bold">{appointment.serviceName}</p>
                      <p className="text-xs text-[#A1A1AA]">
                        {new Date(appointment.startsAt).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                    <Badge tone={STATUS_TONE[appointment.status] ?? 'neutral'}>
                      {appointment.status.replaceAll('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>

          {result.data.notices.length > 0 && (
            <section>
              <h2 className="racing-title text-xl">Avisos</h2>
              <div className="mt-4 space-y-2">
                {result.data.notices.map((notice, index) => (
                  <p key={`${index}-${notice}`} className="racing-card p-4 text-sm text-[#D4D4D8]">
                    {notice}
                  </p>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
