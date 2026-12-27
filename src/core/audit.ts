export interface AuditEntry {
  actor: string;
  scope: string;
  action: string;
  entityType: string;
  entityId: string | null;
  payload?: unknown;
}

export interface AuditWriter {
  audit(entry: AuditEntry): Promise<void>;
}
