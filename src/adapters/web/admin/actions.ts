'use server';

import { revalidatePath } from 'next/cache';
import { AppError } from '@/core/errors';
import { createDrizzleBookingRepo } from '@/modules/booking/repo.drizzle';
import { createDrizzleCatalogRepo } from '@/modules/catalog/repo.drizzle';
import { createDrizzleMessagingRepo } from '@/modules/messaging/repo.drizzle';
import { WhatsAppLinkProvider } from '@/modules/messaging/provider';
import { transitionAppointment } from '@/modules/booking/use-cases';
import { setBayBlocked } from '@/modules/catalog/use-cases';
import { sendNotice, upsertTemplate } from '@/modules/messaging/use-cases';

export type AdminActionResult<T> = { success: true; data: T } | { success: false; error: string };

function errorMessage(error: unknown): string {
  return error instanceof AppError ? error.message : 'No se pudo completar la operación';
}

export async function transitionStatusAction(input: {
  appointmentId: string;
  to: 'pendiente' | 'confirmado' | 'en_proceso' | 'listo_para_retirar' | 'entregado' | 'cancelado';
}): Promise<AdminActionResult<{ status: string }>> {
  try {
    const appointment = await transitionAppointment(createDrizzleBookingRepo(), input, {
      actor: 'admin',
      scope: 'ops_admin',
    });
    revalidatePath('/admin');
    return { success: true, data: { status: appointment.status } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function setBayBlockedAction(input: {
  bayId: string;
  blocked: boolean;
}): Promise<AdminActionResult<{ blocked: boolean }>> {
  try {
    const bay = await setBayBlocked(createDrizzleCatalogRepo(), input.bayId, input.blocked, {
      actor: 'admin',
      scope: 'ops_admin',
    });
    revalidatePath('/admin');
    return { success: true, data: { blocked: bay.blocked } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function sendNoticeAction(input: {
  templateKey: string;
  recipient: string;
  channel: 'whatsapp' | 'email' | 'sms';
  clientId?: string;
  appointmentId?: string;
  variables: Record<string, string>;
}): Promise<AdminActionResult<{ body: string; link?: string }>> {
  try {
    const result = await sendNotice(
      createDrizzleMessagingRepo(),
      new WhatsAppLinkProvider(),
      input,
      { actor: 'admin', scope: 'ops_admin' },
    );
    revalidatePath('/admin');
    return {
      success: true,
      data: { body: result.message.body, ...(result.link !== undefined ? { link: result.link } : {}) },
    };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function updateTemplateAction(input: {
  key: string;
  name: string;
  body: string;
}): Promise<AdminActionResult<{ key: string }>> {
  try {
    const template = await upsertTemplate(createDrizzleMessagingRepo(), input, {
      actor: 'admin',
      scope: 'cms_editor',
    });
    revalidatePath('/admin');
    return { success: true, data: { key: template.key } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}
