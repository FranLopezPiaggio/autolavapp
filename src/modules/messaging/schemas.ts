import { z } from 'zod';

export const MESSAGE_VARIABLES = ['{nombre}', '{vehiculo}', '{patente}', '{servicio}', '{hora}'] as const;
export type MessageVariable = (typeof MESSAGE_VARIABLES)[number];

const PLACEHOLDER_REGEX = /\{[a-zA-Z_]+\}/g;

export const templateBodySchema = z
  .string()
  .min(1)
  .max(1000)
  .refine(
    (body) => {
      const tokens = body.match(PLACEHOLDER_REGEX) ?? [];
      return tokens.every((token) => (MESSAGE_VARIABLES as readonly string[]).includes(token));
    },
    `Solo se permiten las variables: ${MESSAGE_VARIABLES.join(', ')}`,
  );

export const upsertTemplateSchema = z.object({
  key: z.string().min(1).max(60),
  name: z.string().min(1).max(80),
  body: templateBodySchema,
  variables: z.array(z.enum(MESSAGE_VARIABLES)).optional(),
});

export const sendNoticeSchema = z.object({
  templateKey: z.string().min(1).max(60),
  recipient: z.string().min(6).max(40),
  channel: z.enum(['whatsapp', 'email', 'sms']),
  clientId: z.uuid().optional(),
  appointmentId: z.uuid().optional(),
  variables: z.record(z.string(), z.string()),
});

export function extractPlaceholders(body: string): MessageVariable[] {
  const found = body.match(PLACEHOLDER_REGEX) ?? [];
  return Array.from(new Set(found)) as MessageVariable[];
}
