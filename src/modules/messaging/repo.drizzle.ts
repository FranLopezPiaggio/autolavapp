import { eq } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { messageTemplates } from '../../db/schema/message-templates';
import { messages } from '../../db/schema/messages';
import type { MessagingRepo } from './types';

export function createDrizzleMessagingRepo(drizzle: Database = db): MessagingRepo {
  async function audit(entry: AuditEntry): Promise<void> {
    await drizzle.insert(auditLog).values({
      actor: entry.actor,
      actorType: entry.actorType ?? 'admin',
      actorId: entry.actorId ?? null,
      scope: entry.scope,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      payload: entry.payload ?? null,
      beforeJson: entry.before ?? null,
      afterJson: entry.after ?? null,
    });
  }

  return {
    async getTemplateByKey(key) {
      const [row] = await drizzle.select().from(messageTemplates).where(eq(messageTemplates.key, key));
      return row ? { id: row.id, key: row.key, name: row.name, body: row.body, variables: row.variables } : null;
    },

    async listTemplates() {
      const rows = await drizzle.select().from(messageTemplates);
      return rows.map((row) => ({ id: row.id, key: row.key, name: row.name, body: row.body, variables: row.variables }));
    },

    async upsertTemplate(input) {
      const [existing] = await drizzle.select().from(messageTemplates).where(eq(messageTemplates.key, input.key));
      if (existing) {
        const [updated] = await drizzle
          .update(messageTemplates)
          .set({ name: input.name, body: input.body, variables: input.variables })
          .where(eq(messageTemplates.id, existing.id))
          .returning();
        return { id: updated!.id, key: updated!.key, name: updated!.name, body: updated!.body, variables: updated!.variables };
      }
      const [inserted] = await drizzle.insert(messageTemplates).values(input).returning();
      return { id: inserted!.id, key: inserted!.key, name: inserted!.name, body: inserted!.body, variables: inserted!.variables };
    },

    async createMessage(input) {
      const [inserted] = await drizzle
        .insert(messages)
        .values({
          clientId: input.clientId ?? null,
          appointmentId: input.appointmentId ?? null,
          channel: input.channel,
          recipient: input.recipient,
          body: input.body,
          status: input.status,
        })
        .returning();
      return {
        id: inserted!.id,
        clientId: inserted!.clientId,
        appointmentId: inserted!.appointmentId,
        channel: inserted!.channel,
        recipient: inserted!.recipient,
        body: inserted!.body,
        status: inserted!.status,
      };
    },

    async listMessagesByClient(clientId) {
      const rows = await drizzle.select().from(messages).where(eq(messages.clientId, clientId));
      return rows.map((row) => ({
        id: row.id,
        clientId: row.clientId,
        appointmentId: row.appointmentId,
        channel: row.channel,
        recipient: row.recipient,
        body: row.body,
        status: row.status,
      }));
    },

    audit,
  };
}
