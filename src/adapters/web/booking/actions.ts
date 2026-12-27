'use server';

import { AppError } from '@/core/errors';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';
import { createDrizzleBookingRepo } from '@/modules/booking/repo.drizzle';
import { createDrizzleCrmRepo } from '@/modules/crm/repo.drizzle';
import { createDrizzleMessagingRepo } from '@/modules/messaging/repo.drizzle';
import { WhatsAppLinkProvider } from '@/modules/messaging/provider';
import { listFreeSlots, createAppointment, createNoteBooking } from '@/modules/booking/use-cases';
import { calculateFreeSlots } from '@/modules/booking/rules';
import { upsertClient, upsertVehicle, getVehicleHistory } from '@/modules/crm/use-cases';
import { sendNotice } from '@/modules/messaging/use-cases';

export type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

export interface AvailabilitySlot {
  startsAt: string;
  endsAt: string;
  workBayId: string;
  bayName: string;
}

export async function getAvailabilityAction(input: {
  serviceId: string;
  day: string;
}): Promise<ActionResult<AvailabilitySlot[]>> {
  try {
    const bookingRepo = createDrizzleBookingRepo();
    const catalogRepo = createDrizzleCatalogRepo();
    const [slots, bays] = await Promise.all([
      listFreeSlots(bookingRepo, input.serviceId, new Date(input.day)),
      catalogRepo.listWorkBays(),
    ]);
    const bayNames = new Map(bays.map((bay) => [bay.id, bay.name]));
    return {
      success: true,
      data: slots.map((slot) => ({
        startsAt: slot.startsAt.toISOString(),
        endsAt: slot.endsAt.toISOString(),
        workBayId: slot.workBayId,
        bayName: bayNames.get(slot.workBayId) ?? 'Bahía',
      })),
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo consultar disponibilidad' };
  }
}

export async function createBookingAction(input: {
  serviceId: string;
  startsAt: string;
  fullName: string;
  phone: string;
  plate: string;
  brand?: string;
  model?: string;
}): Promise<ActionResult<{
  appointmentId: string;
  status: string;
  startsAt: string;
  endsAt: string;
  plate: string;
  noticeBody: string;
  noticeLink?: string;
}>> {
  try {
    const crmRepo = createDrizzleCrmRepo();
    const bookingRepo = createDrizzleBookingRepo();
    const messagingRepo = createDrizzleMessagingRepo();

    const client = await upsertClient(crmRepo, {
      fullName: input.fullName?.trim() || `Cliente ${input.phone.slice(-4)}`,
      phone: input.phone,
    });
    const vehicle = await upsertVehicle(crmRepo, {
      clientId: client.id,
      plate: input.plate,
      ...(input.brand !== undefined ? { brand: input.brand } : {}),
      ...(input.model !== undefined ? { model: input.model } : {}),
    });
    const startsAt = new Date(input.startsAt);
    const appointment = await createAppointment(bookingRepo, {
      clientId: client.id,
      vehicleId: vehicle.id,
      serviceId: input.serviceId,
      startsAt,
    });
    const service = await bookingRepo.getService(input.serviceId);
    const notice = await sendNotice(messagingRepo, new WhatsAppLinkProvider(), {
      templateKey: 'booking_confirmed',
      recipient: input.phone,
      channel: 'whatsapp',
      clientId: client.id,
      appointmentId: appointment.id,
      variables: {
        '{nombre}': client.fullName,
        '{vehiculo}': `${vehicle.brand ?? ''} ${vehicle.model ?? ''}`.trim() || 'Vehículo',
        '{patente}': vehicle.plate,
        '{servicio}': service?.name ?? 'Servicio',
        '{hora}': startsAt.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }),
      },
    });

    return {
      success: true,
      data: {
        appointmentId: appointment.id,
        status: appointment.status,
        startsAt: appointment.startsAt.toISOString(),
        endsAt: appointment.endsAt.toISOString(),
        plate: vehicle.plate,
        noticeBody: notice.message.body,
        ...(notice.link !== undefined ? { noticeLink: notice.link } : {}),
      },
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo crear la reserva' };
  }
}

export async function getVehiclePortalAction(plate: string): Promise<ActionResult<{
  plate: string;
  brand: string | null;
  model: string | null;
  appointments: Array<{
    id: string;
    serviceName: string;
    status: string;
    startsAt: string;
    endsAt: string;
  }>;
  notices: string[];
}>> {
  try {
    const crmRepo = createDrizzleCrmRepo();
    const messagingRepo = createDrizzleMessagingRepo();
    const { plate: normalizedPlate, appointments } = await getVehicleHistory(crmRepo, { plate });
    const vehicle = await crmRepo.findVehicleByPlate(normalizedPlate);
    const notices = vehicle
      ? (await messagingRepo.listMessagesByClient(vehicle.clientId)).map((message) => message.body)
      : [];

    return {
      success: true,
      data: {
        plate: normalizedPlate,
        brand: vehicle?.brand ?? null,
        model: vehicle?.model ?? null,
        appointments: appointments.map((appointment) => ({
          id: appointment.id,
          serviceName: appointment.serviceName,
          status: appointment.status,
          startsAt: appointment.startsAt.toISOString(),
          endsAt: appointment.endsAt.toISOString(),
        })),
        notices,
      },
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo consultar el vehículo' };
  }
}

export async function createNoteBookingAction(input: {
  workBayId: string;
  startsAt: string;
  fullName?: string;
  phone: string;
  plate: string;
  items: string[];
}): Promise<ActionResult<{
  appointmentIds: string[];
  startsAt: string;
  endsAt: string;
  plate: string;
}>> {
  try {
    const crmRepo = createDrizzleCrmRepo();
    const client = await upsertClient(crmRepo, {
      fullName: input.fullName?.trim() || `Cliente ${input.phone.slice(-4)}`,
      phone: input.phone,
    });
    const vehicle = await upsertVehicle(crmRepo, { clientId: client.id, plate: input.plate });

    const created = await createNoteBooking(createDrizzleBookingRepo(), {
      clientId: client.id,
      vehicleId: vehicle.id,
      workBayId: input.workBayId,
      startsAt: new Date(input.startsAt),
      items: input.items.map((serviceId) => ({ serviceId })),
    });

    return {
      success: true,
      data: {
        appointmentIds: created.map((appointment) => appointment.id),
        startsAt: created[0]!.startsAt.toISOString(),
        endsAt: created[created.length - 1]!.endsAt.toISOString(),
        plate: vehicle.plate,
      },
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo guardar la reserva' };
  }
}

export async function getNoteAvailabilityAction(input: {
  workBayId: string;
  totalMinutes: number;
  day: string;
}): Promise<ActionResult<AvailabilitySlot[]>> {
  try {
    const bookingRepo = createDrizzleBookingRepo();
    const catalogRepo = createDrizzleCatalogRepo();
    const [bays, allAppointments] = await Promise.all([
      catalogRepo.listWorkBays(),
      bookingRepo.listActiveAppointments(input.workBayId, new Date(`${input.day}T00:00:00`), new Date(`${input.day}T23:59:59`)),
    ]);
    const bay = bays.find((candidate) => candidate.id === input.workBayId);
    if (!bay) return { success: false, error: 'Bahía no encontrada' };

    const slots = calculateFreeSlots({
      service: { id: '', name: 'Nota', category: bay.category, durationMinutes: input.totalMinutes, active: true },
      workBays: bays.map((b) => ({ id: b.id, name: b.name, category: b.category, isActive: true, blocked: b.blocked })),
      appointments: allAppointments,
      day: new Date(`${input.day}T12:00:00`),
    });
    return {
      success: true,
      data: slots
        .filter((slot) => slot.workBayId === input.workBayId)
        .map((slot) => ({
          startsAt: slot.startsAt.toISOString(),
          endsAt: slot.endsAt.toISOString(),
          workBayId: slot.workBayId,
          bayName: bay.name,
        })),
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo consultar disponibilidad' };
  }
}
