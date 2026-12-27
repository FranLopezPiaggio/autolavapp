import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../core/errors';
import { computeDailyKpis, getAdminDayData } from './use-cases';
import type { AgendaItem, AdminDayData, AnalyticsRepo } from './types';

const item = (status: AgendaItem['status']): AgendaItem => ({
  id: '00000000-0000-4000-8000-000000000001',
  status,
  startsAt: new Date(2026, 0, 15, 10, 0),
  endsAt: new Date(2026, 0, 15, 10, 30),
  clientId: '00000000-0000-4000-8000-000000000002',
  clientName: 'Juan',
  phone: '+5491100000000',
  plate: 'AA123BC',
  vehicleLabel: 'Toyota Corolla',
  serviceName: 'Lavado Express',
  category: 'quick_wash',
  bayId: '00000000-0000-4000-8000-000000000003',
  bayName: 'Baya Q1',
});

const emptyDay: AdminDayData = {
  day: '2026-01-15',
  agenda: [],
  bays: [],
  clients: [],
  templates: [],
  messages: [],
  kpis: { total: 0, pendientes: 0, confirmados: 0, enProceso: 0, listos: 0, entregados: 0, cancelados: 0 },
};

describe('analytics: KPIs diarios', () => {
  it('cuenta cada estado del día', () => {
    const kpis = computeDailyKpis([
      item('pendiente'),
      item('confirmado'),
      item('en_proceso'),
      item('listo_para_retirar'),
      item('entregado'),
      item('cancelado'),
    ]);
    expect(kpis).toEqual({
      total: 6,
      pendientes: 1,
      confirmados: 1,
      enProceso: 1,
      listos: 1,
      entregados: 1,
      cancelados: 1,
    });
  });

  it('getAdminDayData valida el formato de fecha y recalcula KPIs', async () => {
    const repo: AnalyticsRepo = {
      loadAdminDayData: () => Promise.resolve({ ...emptyDay, agenda: [item('confirmado')] }),
    };
    const data = await getAdminDayData(repo, { day: '2026-01-15' });
    expect(data.kpis.confirmados).toBe(1);
    expect(data.kpis.total).toBe(1);

    await expect(getAdminDayData(repo, { day: 'no-fecha' })).rejects.toThrow(ValidationError);
  });
});
