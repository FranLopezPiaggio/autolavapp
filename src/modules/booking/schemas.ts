import { z } from 'zod';

export const createAppointmentSchema = z.object({
  clientId: z.uuid(),
  vehicleId: z.uuid(),
  serviceId: z.uuid(),
  workBayId: z.uuid().optional(),
  startsAt: z.date(),
  notes: z.string().max(300).optional(),
});

export const transitionSchema = z.object({
  appointmentId: z.uuid(),
  to: z.enum(['pendiente', 'confirmado', 'en_proceso', 'listo_para_retirar', 'entregado', 'cancelado']),
});
