import { z } from 'zod';
import { ValidationError, NotFoundError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { extractPlaceholders, sendNoticeSchema, upsertTemplateSchema } from './schemas';
import { renderTemplate, type NotificationProvider } from './provider';
import type { MessagingRepo, MessageRow, TemplateRow } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

function auditEntry(meta: AuditMeta | undefined, action: string, entityType: string, entityId: string | null, payload?: unknown): AuditEntry {
  return {
    actor: meta?.actor ?? 'messaging',
    scope: meta?.scope ?? 'ops_admin',
    action,
    entityType,
    entityId,
    payload,
  };
}

function fail(error: z.ZodError): never {
  throw new ValidationError(z.prettifyError(error));
}

export async function upsertTemplate(repo: MessagingRepo, input: unknown, auditMeta?: AuditMeta): Promise<TemplateRow> {
  const parsed = upsertTemplateSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const variables = extractPlaceholders(parsed.data.body);
  const template = await repo.upsertTemplate({
    key: parsed.data.key,
    name: parsed.data.name,
    body: parsed.data.body,
    variables,
  });
  await repo.audit(auditEntry(auditMeta, 'template.upsert', 'message_template', template.id, { key: template.key, variables }));
  return template;
}

export async function sendNotice(
  repo: MessagingRepo,
  provider: NotificationProvider,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<{ message: MessageRow; link?: string }> {
  const parsed = sendNoticeSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);

  const template = await repo.getTemplateByKey(parsed.data.templateKey);
  if (!template) {
    throw new NotFoundError(`Plantilla ${parsed.data.templateKey} no encontrada`);
  }

  const body = renderTemplate(template.body, parsed.data.variables);
  const result = await provider.send({ recipient: parsed.data.recipient, body });

  const message = await repo.createMessage({
    ...(parsed.data.clientId !== undefined ? { clientId: parsed.data.clientId } : {}),
    ...(parsed.data.appointmentId !== undefined ? { appointmentId: parsed.data.appointmentId } : {}),
    channel: parsed.data.channel,
    recipient: parsed.data.recipient,
    body,
    status: result.status,
  });
  await repo.audit(
    auditEntry(auditMeta, 'message.send', 'message', message.id, {
      templateKey: template.key,
      channel: message.channel,
      provider: provider.name,
    }),
  );
  return { message, ...(result.link !== undefined ? { link: result.link } : {}) };
}
