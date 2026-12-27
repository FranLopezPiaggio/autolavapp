import { z } from 'zod';
import { ValidationError } from '../../core/errors';
import type { AgendaItem, AdminDayData, AnalyticsRepo, DailyKpis } from './types';

export const adminDaySchema = z.object({
  day: z.iso.date(),
});

export function computeDailyKpis(agenda: AgendaItem[]): DailyKpis {
  return agenda.reduce<DailyKpis>(
    (acc, item) => {
      acc.total += 1;
      switch (item.status) {
        case 'pendiente': acc.pendientes += 1; break;
        case 'confirmado': acc.confirmados += 1; break;
        case 'en_proceso': acc.enProceso += 1; break;
        case 'listo_para_retirar': acc.listos += 1; break;
        case 'entregado': acc.entregados += 1; break;
        case 'cancelado': acc.cancelados += 1; break;
      }
      return acc;
    },
    { total: 0, pendientes: 0, confirmados: 0, enProceso: 0, listos: 0, entregados: 0, cancelados: 0 },
  );
}

export async function getAdminDayData(repo: AnalyticsRepo, input: unknown): Promise<AdminDayData> {
  const parsed = adminDaySchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(z.prettifyError(parsed.error));
  const data = await repo.loadAdminDayData(new Date(`${parsed.data.day}T12:00:00`));
  return { ...data, kpis: computeDailyKpis(data.agenda) };
}
