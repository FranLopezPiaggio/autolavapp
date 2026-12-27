import type { AuditEntry } from '../../core/audit';

export interface TemplateRow {
  id: string;
  key: string;
  name: string;
  body: string;
  variables: string[];
}

export interface MessageRow {
  id: string;
  clientId: string | null;
  appointmentId: string | null;
  channel: 'whatsapp' | 'email' | 'sms';
  recipient: string;
  body: string;
  status: 'pendiente' | 'enviado' | 'fallido';
}

export interface MessagingRepo {
  getTemplateByKey(key: string): Promise<TemplateRow | null>;
  listTemplates(): Promise<TemplateRow[]>;
  upsertTemplate(input: { key: string; name: string; body: string; variables: string[] }): Promise<TemplateRow>;
  createMessage(input: {
    clientId?: string | undefined;
    appointmentId?: string | undefined;
    channel: 'whatsapp' | 'email' | 'sms';
    recipient: string;
    body: string;
    status: 'pendiente' | 'enviado' | 'fallido';
  }): Promise<MessageRow>;
  listMessagesByClient(clientId: string): Promise<MessageRow[]>;
  audit(entry: AuditEntry): Promise<void>;
}
