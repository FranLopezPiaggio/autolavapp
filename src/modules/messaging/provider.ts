import { ValidationError } from '../../core/errors';
import type { MessageVariable } from './schemas';
import { MESSAGE_VARIABLES } from './schemas';

export function renderTemplate(body: string, variables: Record<string, string>): string {
  const placeholders = (body.match(/\{[a-zA-Z_]+\}/g) ?? []) as MessageVariable[];
  for (const placeholder of placeholders) {
    if (!(MESSAGE_VARIABLES as readonly string[]).includes(placeholder)) {
      throw new ValidationError(`Variable de plantilla no permitida: ${placeholder}`);
    }
    const value = variables[placeholder.slice(1, -1)] ?? variables[placeholder];
    if (value === undefined || value.length === 0) {
      throw new ValidationError(`Falta el valor de la variable ${placeholder}`);
    }
  }
  return body.replace(/\{[a-zA-Z_]+\}/g, (placeholder) =>
    variables[placeholder.slice(1, -1)] ?? variables[placeholder] ?? placeholder,
  );
}

export function generateWhatsAppLink(recipient: string, body: string): string {
  const digits = recipient.replace(/\D/g, '');
  if (digits.length < 6) {
    throw new ValidationError('El destinatario debe tener un número de teléfono válido');
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

export interface NotificationProvider {
  readonly name: string;
  send(input: { recipient: string; body: string }): Promise<{
    status: 'pendiente' | 'enviado' | 'fallido';
    link?: string;
  }>;
}

export class MockNotificationProvider implements NotificationProvider {
  readonly name = 'mock';
  send(input: { recipient: string; body: string }) {
    return Promise.resolve({
      status: 'pendiente' as const,
      link: generateWhatsAppLink(input.recipient, input.body),
    });
  }
}

export class WhatsAppLinkProvider implements NotificationProvider {
  readonly name = 'whatsapp_link';
  send(input: { recipient: string; body: string }) {
    return Promise.resolve({
      status: 'pendiente' as const,
      link: generateWhatsAppLink(input.recipient, input.body),
    });
  }
}
