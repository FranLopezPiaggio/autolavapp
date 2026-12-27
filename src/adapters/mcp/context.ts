import { createDrizzleCmsRepo } from '../../modules/cms/repo.drizzle';
import { createDrizzleCatalogRepo } from '../../modules/catalog/repo.drizzle';
import { createDrizzleBookingRepo } from '../../modules/booking/repo.drizzle';
import { createDrizzleCrmRepo } from '../../modules/crm/repo.drizzle';
import { createDrizzleMessagingRepo } from '../../modules/messaging/repo.drizzle';
import { createDrizzleSceneRepo } from '../../modules/scene/repo.drizzle';
import { createDrizzleAnalyticsRepo } from '../../modules/analytics/repo.drizzle';
import { MockNotificationProvider } from '../../modules/messaging/provider';
import type { McpContext, McpScope } from './scopes';

export function createMcpContext(scope: McpScope = 'read_only'): McpContext {
  const cmsRepo = createDrizzleCmsRepo();
  return {
    scope,
    actor: `mcp:${scope}`,
    cmsRepo,
    catalogRepo: createDrizzleCatalogRepo(),
    bookingRepo: createDrizzleBookingRepo(),
    crmRepo: createDrizzleCrmRepo(),
    messagingRepo: createDrizzleMessagingRepo(),
    notificationProvider: new MockNotificationProvider(),
    sceneRepo: createDrizzleSceneRepo(),
    analyticsRepo: createDrizzleAnalyticsRepo(),
    audit: (entry) =>
      cmsRepo.audit({
        ...entry,
        actorType: 'mcp_agent',
        actorId: scope,
      }),
  };
}
