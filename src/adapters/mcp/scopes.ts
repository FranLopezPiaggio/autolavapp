import type { AuditEntry } from '../../core/audit';
import type { CmsRepo } from '../../modules/cms/types';
import type { CatalogRepo } from '../../modules/catalog/types';
import type { BookingRepo } from '../../modules/booking/repo';
import type { CrmRepo } from '../../modules/crm/types';
import type { MessagingRepo } from '../../modules/messaging/types';
import type { NotificationProvider } from '../../modules/messaging/provider';
import type { SceneRepo } from '../../modules/scene/types';
import type { AnalyticsRepo } from '../../modules/analytics/types';

export const MCP_SCOPES = ['read_only', 'cms_editor', 'ops_admin'] as const;
export type McpScope = (typeof MCP_SCOPES)[number];

const SCOPE_RANK: Record<McpScope, number> = { read_only: 0, cms_editor: 1, ops_admin: 2 };

export function hasScope(actor: McpScope, required: McpScope): boolean {
  return SCOPE_RANK[actor] >= SCOPE_RANK[required];
}

export interface McpContext {
  scope: McpScope;
  actor: string;
  cmsRepo: CmsRepo;
  catalogRepo: CatalogRepo;
  bookingRepo: BookingRepo;
  crmRepo: CrmRepo;
  messagingRepo: MessagingRepo;
  notificationProvider: NotificationProvider;
  sceneRepo?: SceneRepo;
  analyticsRepo?: AnalyticsRepo;
  audit(entry: AuditEntry): Promise<void>;
}
