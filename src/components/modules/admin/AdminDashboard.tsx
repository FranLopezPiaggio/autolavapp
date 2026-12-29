'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button-clean';
import { Badge } from '@/components/ui/badge';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import { TextField } from '@/components/ui/text-field';
import { EmptyState } from '@/components/ui/empty-state';
import type { AppointmentStatus } from '@/modules/booking/types';
import type { ServiceCategory } from '@/modules/catalog/types';
import {
  sendNoticeAction,
  setBayBlockedAction,
  transitionStatusAction,
  updateTemplateAction,
} from '@/adapters/web/admin/actions';

export interface AdminAppointmentDto {
  id: string;
  status: AppointmentStatus;
  startsAt: string;
  endsAt: string;
  clientId: string;
  clientName: string;
  phone: string;
  plate: string;
  vehicleLabel: string;
  serviceName: string;
  category: ServiceCategory;
  bayId: string;
  bayName: string;
}

export interface AdminDashboardData {
  day: string;
  agenda: AdminAppointmentDto[];
  bays: Array<{ id: string; name: string; category: ServiceCategory; blocked: boolean }>;
  clients: Array<{ id: string; fullName: string; phone: string; vehicles: Array<{ id: string; plate: string; brand: string | null; model: string | null }> }>;
  templates: Array<{ id: string; key: string; name: string; body: string; variables: string[] }>;
  messages: Array<{ id: string; recipient: string; channel: string; body: string; status: string; createdAt: string }>;
  kpis: { total: number; pendientes: number; confirmados: number; enProceso: number; listos: number; entregados: number; cancelados: number };
}

const STATUS_TONE: Record<AppointmentStatus, 'warning' | 'info' | 'success' | 'danger' | 'neutral'> = {
  pendiente: 'warning',
  confirmado: 'info',
  en_proceso: 'info',
  listo_para_retirar: 'success',
  entregado: 'neutral',
  cancelado: 'danger',
};

const NEXT_ACTION: Partial<Record<AppointmentStatus, { label: string; to: AppointmentStatus }>> = {
  pendiente: { label: 'Confirmar', to: 'confirmado' },
  confirmado: { label: 'Iniciar', to: 'en_proceso' },
  en_proceso: { label: 'Listo para retirar', to: 'listo_para_retirar' },
  listo_para_retirar: { label: 'Entregado', to: 'entregado' },
};

const HOURS = Array.from({ length: 22 }, (_, index) => 8 + index * 0.5);

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

export function AdminDashboard({ data }: { data: AdminDashboardData }) {
  const [tab, setTab] = useState('agenda');
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [noticeLink, setNoticeLink] = useState<string | null>(null);
  const [templateKey, setTemplateKey] = useState(data.templates[0]?.key ?? 'booking_confirmed');
  const [templateBody, setTemplateBody] = useState(data.templates[0]?.body ?? '');
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ success: boolean; error?: string }>, okText: string) {
    startTransition(async () => {
      const result = await action();
      setToast(result.success ? { kind: 'ok', text: okText } : { kind: 'error', text: result.error ?? 'Error' });
    });
  }

  function handleNotice(item: AdminAppointmentDto) {
    run(async () => {
      const result = await sendNoticeAction({
        templateKey: item.status === 'listo_para_retirar' ? 'appointment_ready' : 'booking_confirmed',
        recipient: item.phone,
        channel: 'whatsapp',
        clientId: item.clientId,
        appointmentId: item.id,
        variables: {
          '{nombre}': item.clientName,
          '{vehiculo}': item.vehicleLabel || 'Vehículo',
          '{patente}': item.plate,
          '{servicio}': item.serviceName,
          '{hora}': timeLabel(item.startsAt),
        },
      });
      if (result.success) setNoticeLink(result.data.link ?? null);
      else setNoticeLink(null);
      return result;
    }, `Aviso registrado en messages para ${item.plate}`);
  }

  return (
    <div className="min-h-screen bg-[#06080B]">
      <div className="prime-banner w-full">Panel del taller · Operación {data.day}</div>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="danger" dot>Operación · {data.day}</Badge>
            <h1 className="racing-title mt-3 text-3xl sm:text-5xl">Agenda del día</h1>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Turnos', value: data.kpis.total },
              { label: 'Confirmados', value: data.kpis.confirmados },
              { label: 'En proceso', value: data.kpis.enProceso },
              { label: 'Listos', value: data.kpis.listos },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded border border-[#2A2A2E] bg-[#141416] px-4 py-3">
                <span className="font-[family-name:var(--site-font-condensed)] text-[11px] font-bold uppercase tracking-wider text-[var(--site-text-muted)]">
                  {kpi.label}
                </span>
                <p className="bay-number text-3xl leading-none">{kpi.value}</p>
              </div>
            ))}
          </div>
        </div>

      <div className="mt-8">
        <SegmentedControl
          aria-label="Secciones del dashboard"
          kind="tabs"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'agenda', label: 'Agenda', controls: 'panel-agenda' },
            { value: 'bahias', label: 'Bahías', controls: 'panel-bahias' },
            { value: 'crm', label: 'CRM', controls: 'panel-crm' },
            { value: 'avisos', label: 'Avisos', controls: 'panel-avisos' },
          ]}
        />
      </div>

      {tab === 'agenda' && (
        <section id="panel-agenda" className="mt-6 space-y-3">
          {data.agenda.length === 0 ? (
            <EmptyState title="Agenda vacía" text="No hay turnos para este día." action={<Link href="/reservar" className="btn-racing btn-racing--primary">Crear reserva</Link>} />
          ) : (
            data.agenda.map((item, index) => {
              const next = NEXT_ACTION[item.status];
              return (
                <article key={item.id} className="racing-card flex flex-col gap-4 border-l-4 border-l-[var(--site-primary)] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="bay-number font-[family-name:var(--site-font-condensed)] text-xs">0{index + 1}</span>
                    <span className="bay-number text-2xl">{timeLabel(item.startsAt)}</span>
                    <div>
                      <p className="font-bold">{item.serviceName} · {item.plate}</p>
                      <p className="text-xs text-[#A1A1AA]">
                        {item.clientName} · {item.bayName} · {item.vehicleLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATUS_TONE[item.status]} live={item.status === 'en_proceso'} dot>
                      {item.status.replaceAll('_', ' ')}
                    </Badge>
                    {next && (
                      <Button
                        size="lg"
                        loading={pending}
                        onClick={() =>
                          run(
                            () => transitionStatusAction({ appointmentId: item.id, to: next.to }),
                            `Turno ${item.plate} → ${next.label}`,
                          )
                        }
                      >
                        {next.label}
                      </Button>
                    )}
                    <Button variant="ghost" size="lg" loading={pending} onClick={() => handleNotice(item)}>
                      Avisar
                    </Button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {tab === 'bahias' && (
        <section id="panel-bahias" className="mt-6 grid gap-4 md:grid-cols-3">
          {data.bays.map((bay, index) => {
            const occupied = data.agenda.filter((a) => a.bayId === bay.id);
            return (
              <div key={bay.id} className="racing-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="bay-number text-xs">BAHÍA 0{index + 1}</span>
                    <h2 className="racing-title text-xl">{bay.name}</h2>
                    <p className="text-xs uppercase tracking-wider text-[#A1A1AA]">{bay.category.replaceAll('_', ' ')}</p>
                  </div>
                  <Switch
                    aria-label={`Bloquear ${bay.name}`}
                    checked={!bay.blocked}
                    onChange={(event) =>
                      run(
                        () => setBayBlockedAction({ bayId: bay.id, blocked: !event.target.checked }),
                        `${bay.name} ${event.target.checked ? 'liberada' : 'bloqueada'}`,
                      )
                    }
                  />
                </div>
                <Badge tone={bay.blocked ? 'danger' : 'success'} dot className="mt-3">
                  {bay.blocked ? 'Bloqueada' : 'Disponible'}
                </Badge>
                <div className="mt-4 grid grid-cols-4 gap-1" aria-label={`Disponibilidad de ${bay.name}`}>
                  {HOURS.map((hour) => {
                    const busy = occupied.some((item) => {
                      const start = new Date(item.startsAt);
                      const end = new Date(item.endsAt);
                      const slotHour = start.getHours() + start.getMinutes() / 60;
                      return slotHour <= hour && hour < end.getHours() + end.getMinutes() / 60;
                    });
                    return (
                      <span
                        key={hour}
                        title={`${String(Math.floor(hour)).padStart(2, '0')}:${hour % 1 ? '30' : '00'}`}
                        className={`h-4 rounded-sm ${busy ? 'bg-[var(--site-primary)]' : bay.blocked ? 'bg-[#2A2A2E]' : 'bg-[var(--site-accent)]/30'}`}
                      />
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-[#A1A1AA]">{occupied.length} turnos en el día</p>
              </div>
            );
          })}
        </section>
      )}

      {tab === 'crm' && (
        <section id="panel-crm" className="mt-6 space-y-3">
          <div className="note-sheet note-tilt inline-block"><span className="note-hand text-2xl text-[#0A0A0A]">Base de clientes y vehículos</span></div>
          {data.clients.map((client) => (
            <div key={client.id} className="racing-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{client.fullName}</p>
                <span className="text-xs text-[#A1A1AA]">{client.phone}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {client.vehicles.map((vehicle) => (
                  <Badge key={vehicle.id} tone="neutral">
                    {vehicle.plate} {vehicle.brand ?? ''} {vehicle.model ?? ''}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === 'avisos' && (
        <>
          <div className="note-sheet note-tilt mb-4 inline-block"><span className="note-hand text-2xl text-[#0A0A0A]">Avisos y plantillas</span></div>
          <section id="panel-avisos" className="grid gap-4 lg:grid-cols-2">
          <div className="racing-card p-5">
            <h2 className="racing-title text-xl">Plantillas editables</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.templates.map((template) => (
                <button
                  key={template.key}
                  type="button"
                  onClick={() => {
                    setTemplateKey(template.key);
                    setTemplateBody(template.body);
                  }}
                  className={`t-press min-h-11 rounded-lg border px-3 text-xs font-bold ${templateKey === template.key ? 'border-[var(--site-primary)] bg-[var(--site-primary)]/10' : 'border-[#2A2A2E]'}`}
                >
                  {template.name}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <TextField label={`Cuerpo · ${templateKey}`} value={templateBody} onChange={(e) => setTemplateBody(e.target.value)} size="lg" />
            </div>
            <Button
              className="mt-4"
              size="lg"
              loading={pending}
              onClick={() => {
                const selected = data.templates.find((t) => t.key === templateKey);
                run(
                  () => updateTemplateAction({ key: templateKey, name: selected?.name ?? templateKey, body: templateBody }),
                  'Plantilla guardada',
                );
              }}
            >
              Guardar plantilla
            </Button>
            {noticeLink && (
              <a href={noticeLink} target="_blank" rel="noreferrer" className="btn-racing btn-racing--signal mt-4">
                Abrir último aviso en WhatsApp
              </a>
            )}
          </div>
          <div className="racing-card p-5">
            <h2 className="racing-title text-xl">Avisos registrados (messages)</h2>
            <div className="mt-4 max-h-96 space-y-2 overflow-y-auto">
              {data.messages.length === 0 ? (
                <p className="text-sm text-[#A1A1AA]">Todavía no se registraron avisos hoy.</p>
              ) : (
                data.messages.map((message) => (
                  <div key={message.id} className="rounded-lg border border-[#2A2A2E] p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={message.status === 'enviado' ? 'success' : 'warning'}>{message.status}</Badge>
                      <span className="text-xs text-[#A1A1AA]">{message.channel} · {message.recipient}</span>
                    </div>
                    <p className="mt-2 text-[#D4D4D8]">{message.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          </section>
        </>
      )}

      {toast && (
        <div className={`t-toast is-open fixed bottom-20 right-5 z-50 max-w-sm rounded-lg border p-4 text-sm shadow-xl ${toast.kind === 'ok' ? 'border-[var(--site-success)] bg-[#141416]' : 'border-[var(--site-primary)] bg-[#141416]'}`}>
          {toast.text}
        </div>
      )}
      </div>
    </div>
  );
}
