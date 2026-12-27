export type AuditActorType = 'user' | 'admin' | 'mcp_agent';

export interface AuditEntry {
  actor: string;
  actorType?: AuditActorType | undefined;
  actorId?: string | undefined;
  scope: string;
  action: string;
  entityType: string;
  entityId: string | null;
  payload?: unknown;
  before?: unknown;
  after?: unknown;
}

export interface AuditWriter {
  audit(entry: AuditEntry): Promise<void>;
}
