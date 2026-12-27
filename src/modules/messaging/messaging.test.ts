import { describe, expect, it } from 'vitest';
import { NotFoundError, ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { generateWhatsAppLink, MockNotificationProvider, renderTemplate } from './provider';
import type { MessagingRepo, MessageRow, TemplateRow } from './types';
import { sendNotice, upsertTemplate } from './use-cases';

function fakeRepo(): { repo: MessagingRepo; auditLog: AuditEntry[]; messageRows: MessageRow[]; templateRows: TemplateRow[] } {
  const auditLog: AuditEntry[] = [];
  const messageRows: MessageRow[] = [];
  const templateRows: TemplateRow[] = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      key: 'booking_confirmed',
      name: 'Turno confirmado',
      body: 'Hola {nombre}! Tu turno para {servicio} de {vehiculo} ({patente}) quedó confirmado para el {hora}.',
      variables: ['{nombre}', '{vehiculo}', '{patente}', '{servicio}', '{hora}'],
    },
  ];
  let seq = 2;
  const nextId = () => `00000000-0000-4000-8000-${String(seq++).padStart(12, '0')}`;

  const repo: MessagingRepo = {
    getTemplateByKey: (key) => Promise.resolve(templateRows.find((t) => t.key === key) ?? null),
    listTemplates: () => Promise.resolve(templateRows),
    upsertTemplate: (input) => {
      const existing = templateRows.find((t) => t.key === input.key);
      if (existing) {
        Object.assign(existing, input);
        return Promise.resolve(existing);
      }
      const row: TemplateRow = { id: nextId(), ...input };
      templateRows.push(row);
      return Promise.resolve(row);
    },
    createMessage: (input) => {
      const row: MessageRow = {
        id: nextId(),
        clientId: input.clientId ?? null,
        appointmentId: input.appointmentId ?? null,
        channel: input.channel,
        recipient: input.recipient,
        body: input.body,
        status: input.status,
      };
      messageRows.push(row);
      return Promise.resolve(row);
    },
    listMessagesByClient: (clientId) => Promise.resolve(messageRows.filter((m) => m.clientId === clientId)),
    audit: (entry) => {
      auditLog.push(entry);
      return Promise.resolve();
    },
  };
  return { repo, auditLog, messageRows, templateRows };
}

describe('messaging: interpolación y enlace wa.me', () => {
  it('interpola todas las variables del seed', () => {
    const body = renderTemplate('Hola {nombre}! {vehiculo} ({patente}) {servicio} a las {hora}.', {
      '{nombre}': 'Juan',
      '{vehiculo}': 'Toyota Corolla',
      '{patente}': 'AA123BC',
      '{servicio}': 'Lavado Completo',
      '{hora}': '10:00',
    });
    expect(body).toBe('Hola Juan! Toyota Corolla (AA123BC) Lavado Completo a las 10:00.');
  });

  it('falla si falta una variable o si la plantilla usa una no permitida', () => {
    expect(() => renderTemplate('Hola {nombre}', {})).toThrow(ValidationError);
    expect(() => renderTemplate('Hola {desconocida}', { '{desconocida}': 'x' })).toThrow(ValidationError);
  });

  it('genera un enlace wa.me con el teléfono limpio y el mensaje codificado', () => {
    expect(generateWhatsAppLink('+54 9 11 5555-1234', 'Hola Juan!'))
      .toBe('https://wa.me/5491155551234?text=Hola%20Juan!');
    expect(() => generateWhatsAppLink('abc', 'hola')).toThrow(ValidationError);
  });
});

describe('messaging: plantillas editables', () => {
  it('crea/actualiza una plantilla y deriva sus variables del cuerpo', async () => {
    const { repo, auditLog } = fakeRepo();
    const template = await upsertTemplate(repo, {
      key: 'custom_ready',
      name: 'Aviso listo',
      body: '{nombre}, tu {vehiculo} está listo.',
    });
    expect(template.variables).toEqual(['{nombre}', '{vehiculo}']);
    expect(auditLog.some((entry) => entry.action === 'template.upsert')).toBe(true);
  });

  it('rechaza variables no permitidas', async () => {
    const { repo } = fakeRepo();
    await expect(
      upsertTemplate(repo, { key: 'bad', name: 'Bad', body: 'Hola {pin}' }),
    ).rejects.toThrow(ValidationError);
  });
});

describe('messaging: envío y persistencia', () => {
  it('interpola, genera enlace wa.me y persiste el aviso en messages', async () => {
    const { repo, messageRows } = fakeRepo();
    const { message, link } = await sendNotice(repo, new MockNotificationProvider(), {
      templateKey: 'booking_confirmed',
      recipient: '+5491100000000',
      channel: 'whatsapp',
      variables: {
        '{nombre}': 'Juan',
        '{servicio}': 'Detailing Completo',
        '{vehiculo}': 'Toyota Corolla',
        '{patente}': 'AA123BC',
        '{hora}': '10:00',
      },
    });

    expect(message.status).toBe('pendiente');
    expect(message.body).toContain('Juan');
    expect(message.body).toContain('AA123BC');
    expect(messageRows).toHaveLength(1);
    expect(link).toContain('https://wa.me/5491100000000?text=');
    expect(link).toContain('AA123BC');
  });

  it('rechaza plantillas inexistentes', async () => {
    const { repo } = fakeRepo();
    await expect(
      sendNotice(repo, new MockNotificationProvider(), {
        templateKey: 'no_existe',
        recipient: '+5491100000000',
        channel: 'whatsapp',
        variables: {},
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
