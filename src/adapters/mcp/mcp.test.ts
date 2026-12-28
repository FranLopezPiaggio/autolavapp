import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import type { CmsRepo, CmsSectionRow } from '../../modules/cms/types';
import type { CatalogRepo, ServiceRow, WorkBayRow } from '../../modules/catalog/types';
import type { BookingRepo } from '../../modules/booking/repo';
import type { CrmRepo } from '../../modules/crm/types';
import type { MessagingRepo, MessageRow, TemplateRow } from '../../modules/messaging/types';
import { MockNotificationProvider } from '../../modules/messaging/provider';
import { executeMcpTool, MCP_RESOURCES, MCP_TOOLS, readMcpResource } from './catalog';
import { hasScope, type McpContext, type McpScope } from './scopes';

const PAGE_ID = '00000000-0000-4000-8000-000000000001';
const SERVICE_ID = '00000000-0000-4000-8000-000000000002';
const BAY_ID = '00000000-0000-4000-8000-000000000003';
const CLIENT_ID = '00000000-0000-4000-8000-000000000004';
const VEHICLE_ID = '00000000-0000-4000-8000-000000000005';

function createTestContext(scope: McpScope = 'ops_admin'): { ctx: McpContext; auditLog: AuditEntry[]; services: ServiceRow[]; messages: MessageRow[] } {
  const auditLog: AuditEntry[] = [];
  const services: ServiceRow[] = [];
  const bays: WorkBayRow[] = [{ id: BAY_ID, name: 'Baya Q1', category: 'quick_wash', isActive: true, sortOrder: 0, blocked: false }];
  const sections: CmsSectionRow[] = [];
  const messages: MessageRow[] = [];
  const templates: TemplateRow[] = [
    { id: '00000000-0000-4000-8000-000000000006', key: 'booking_confirmed', name: 'Confirmado', body: 'Hola {nombre}', variables: ['{nombre}'] },
  ];
  const page = { id: PAGE_ID, slug: 'home', title: 'Home', publishedRevisionId: null };
  const audit = (entry: AuditEntry) => { auditLog.push(entry); return Promise.resolve(); };

  const cmsRepo: CmsRepo = {
    getPage: () => Promise.resolve(page),
    getPageBySlug: (slug) => Promise.resolve(slug === 'home' ? page : null),
    listSections: () => Promise.resolve(sections),
    upsertSection: (input) => {
      const row: CmsSectionRow = { id: '00000000-0000-4000-8000-000000000007', pageId: input.pageId, type: input.type, position: input.position, isVisible: input.isVisible ?? true, data: input.data };
      sections.push(row);
      return Promise.resolve(row);
    },
    setSectionVisible: (sectionId, visible) => {
      const row = sections.find((s) => s.id === sectionId);
      if (row) row.isVisible = visible;
      return Promise.resolve(row ?? { id: sectionId, pageId: PAGE_ID, type: 'hero', position: 0, isVisible: visible, data: {} });
    },
    reorderSections: () => Promise.resolve(sections),
    updateTheme: (tokens) => Promise.resolve({ id: '00000000-0000-4000-8000-000000000008', tokens, updatedAt: new Date() }),
    getTheme: () => Promise.resolve({ id: '00000000-0000-4000-8000-000000000008', tokens: { colors: { primary: '#E10600' } }, updatedAt: new Date() }),
    createRevision: () => Promise.resolve({ id: '00000000-0000-4000-8000-000000000009', pageId: PAGE_ID, sections, createdAt: new Date() }),
    getRevision: () => Promise.resolve(null),
    restoreSections: () => Promise.resolve(sections),
    setPublishedRevision: (pageId, revisionId) => Promise.resolve({ ...page, publishedRevisionId: revisionId }),
    audit,
  };

  const catalogRepo: CatalogRepo = {
    createService: (input) => {
      const row: ServiceRow = {
        id: SERVICE_ID,
        name: input.name,
        slug: input.slug ?? null,
        description: input.description ?? null,
        category: input.category,
        durationMinutes: input.durationMinutes,
        basePrice: input.basePrice,
        active: true,
      };
      services.push(row);
      return Promise.resolve(row);
    },
    updateService: (id, patch) => {
      const row = services.find((s) => s.id === id)!;
      Object.assign(row, patch);
      return Promise.resolve(row);
    },
    listServices: () => Promise.resolve(services),
    createWorkBay: (input) => {
      const row: WorkBayRow = { id: BAY_ID, name: input.name, category: input.category, isActive: true, sortOrder: input.sortOrder ?? 0, blocked: false };
      bays.push(row);
      return Promise.resolve(row);
    },
    listWorkBays: () => Promise.resolve(bays),
    setBayBlocked: (id, blocked) => {
      const row = bays.find((b) => b.id === id)!;
      row.blocked = blocked;
      return Promise.resolve(row);
    },
    setBayActive: (id, isActive) => {
      const row = bays.find((b) => b.id === id)!;
      row.isActive = isActive;
      return Promise.resolve(row);
    },
    listBayBlocks: () => Promise.resolve([]),
    createBayBlock: (input) => Promise.resolve({ id: '00000000-0000-4000-8000-000000000013', workBayId: input.workBayId, startsAt: input.startsAt, endsAt: input.endsAt, reason: input.reason ?? null }),
    deleteBayBlock: () => Promise.resolve(),
    audit,
  };

  const bookingRepo: BookingRepo = {
    getService: (id) => Promise.resolve(services.find((s) => s.id === id) ? { id: SERVICE_ID, name: 'Lavado Express', category: 'quick_wash', durationMinutes: 30, active: true } : null),
    listWorkBays: () => Promise.resolve(bays),
    listActiveAppointments: () => Promise.resolve([]),
    listBayBlocks: () => Promise.resolve([]),
    createAppointment: (input) => Promise.resolve({
      id: '00000000-0000-4000-8000-000000000010',
      clientId: input.clientId,
      vehicleId: input.vehicleId,
      serviceId: input.serviceId,
      workBayId: input.workBayId,
      status: 'pendiente',
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      notes: input.notes ?? null,
    }),
    createSequentialAppointments: (input) =>
      Promise.resolve(
        input.items.map((item) => ({
          id: '00000000-0000-4000-8000-000000000014',
          clientId: input.clientId,
          vehicleId: input.vehicleId,
          serviceId: item.serviceId,
          workBayId: input.workBayId,
          status: 'pendiente',
          startsAt: item.startsAt,
          endsAt: item.endsAt,
          notes: null,
        })),
      ),
    getAppointment: () => Promise.resolve(null),
    updateStatus: (_id, status) => Promise.resolve({
      id: '00000000-0000-4000-8000-000000000010',
      clientId: CLIENT_ID,
      vehicleId: VEHICLE_ID,
      serviceId: SERVICE_ID,
      workBayId: BAY_ID,
      status,
      startsAt: new Date(),
      endsAt: new Date(),
      notes: null,
    }),
    listFreeSlots: () => Promise.resolve([]),
    audit,
  };

  const crmRepo: CrmRepo = {
    findClientByPhone: () => Promise.resolve(null),
    createClient: (input) => Promise.resolve({ id: CLIENT_ID, fullName: input.fullName, phone: input.phone, email: input.email ?? null }),
    getClient: (id) => Promise.resolve({ id, fullName: 'Juan', phone: '+5491100000000', email: null }),
    findVehicleByPlate: () => Promise.resolve(null),
    getVehicle: (id) => Promise.resolve({ id, clientId: CLIENT_ID, plate: 'AA123BC', brand: null, model: null, year: null, colorHex: null, bodyType: null, model3dKey: null }),
    createVehicle: (input) => Promise.resolve({
      id: VEHICLE_ID,
      clientId: input.clientId,
      plate: input.plate,
      brand: input.brand ?? null,
      model: input.model ?? null,
      year: input.year ?? null,
      colorHex: input.colorHex ?? null,
      bodyType: input.bodyType ?? null,
      model3dKey: input.model3dKey ?? null,
    }),
    updateVehicle: (id, patch) => Promise.resolve({ id, clientId: CLIENT_ID, plate: 'AA123BC', brand: patch.brand ?? null, model: patch.model ?? null, year: patch.year ?? null, colorHex: patch.colorHex ?? null, bodyType: patch.bodyType ?? null, model3dKey: patch.model3dKey ?? null }),
    listVehiclesByClient: () => Promise.resolve([]),
    searchClients: (query) => Promise.resolve(query ? [] : []),
    listAppointmentsByVehicle: () => Promise.resolve([]),
    audit,
  };

  const messagingRepo: MessagingRepo = {
    getTemplateByKey: (key) => Promise.resolve(templates.find((t) => t.key === key) ?? null),
    listTemplates: () => Promise.resolve(templates),
    upsertTemplate: (input) => {
      const row: TemplateRow = { id: '00000000-0000-4000-8000-000000000011', ...input };
      templates.push(row);
      return Promise.resolve(row);
    },
    createMessage: (input) => {
      const row: MessageRow = {
        id: '00000000-0000-4000-8000-000000000012',
        clientId: input.clientId ?? null,
        appointmentId: input.appointmentId ?? null,
        channel: input.channel,
        recipient: input.recipient,
        body: input.body,
        status: input.status,
      };
      messages.push(row);
      return Promise.resolve(row);
    },
    listMessagesByClient: (clientId) => Promise.resolve(messages.filter((m) => m.clientId === clientId)),
    audit,
  };

  return {
    auditLog,
    services,
    messages,
    ctx: {
      scope,
      actor: `mcp:${scope}`,
      cmsRepo,
      catalogRepo,
      bookingRepo,
      crmRepo,
      messagingRepo,
      notificationProvider: new MockNotificationProvider(),
      analyticsRepo: {
        loadAdminDayData: () => Promise.resolve({
          day: '2026-01-15',
          agenda: [],
          bays: [],
          clients: [],
          templates: [],
          messages: [],
          kpis: { total: 0, pendientes: 0, confirmados: 0, enProceso: 0, listos: 0, entregados: 0, cancelados: 0 },
        }),
      },
      audit,
    },
  };
}

describe('mcp: catálogo de resources y tools', () => {
  it('expone los 9 resources requeridos', () => {
    expect(MCP_RESOURCES.map((r) => r.uri)).toEqual([
      'site://theme',
      'site://pages/{slug}',
      'catalog://services',
      'booking://rules',
      'booking://work_bays',
      'messaging://templates',
      'specs://{module}',
      'scene://hotspots',
      'booking://appointments/today',
    ]);
  });

  it('mapea las tools 1:1 a los módulos y respeta la jerarquía de scopes', () => {
    expect(MCP_TOOLS.length).toBeGreaterThanOrEqual(26);
    expect(MCP_TOOLS.map((t) => t.name)).toContain('scene.listHotspots');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('scene.updateHotspot');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('catalog.toggleServiceActive');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('catalog.toggleWorkBayActive');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('catalog.blockBaySlot');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('booking.listAppointments');
    expect(MCP_TOOLS.map((t) => t.name)).toContain('crm.searchClients');
    expect(hasScope('read_only', 'cms_editor')).toBe(false);
    expect(hasScope('cms_editor', 'ops_admin')).toBe(false);
    expect(hasScope('ops_admin', 'read_only')).toBe(true);
  });

  it('lee resources de todos los módulos', async () => {
    const { ctx } = createTestContext('read_only');
    expect((await readMcpResource(ctx, 'site://theme')).data).toMatchObject({ tokens: { colors: { primary: '#E10600' } } });
    expect((await readMcpResource(ctx, 'site://pages/home')).data).toMatchObject({ slug: 'home' });
    expect((await readMcpResource(ctx, 'catalog://services')).data).toEqual([]);
    expect((await readMcpResource(ctx, 'booking://rules')).data).toMatchObject({ openingHour: 8, closingHour: 19, slotStepMinutes: 30 });
    expect((await readMcpResource(ctx, 'booking://work_bays')).data).toHaveLength(1);
    expect((await readMcpResource(ctx, 'messaging://templates')).data).toHaveLength(1);
    const spec = await readMcpResource(ctx, 'specs://booking');
    expect(spec.mimeType).toBe('text/plain');
    expect(String(spec.data)).toContain('Característica: Reservas por bahía');
  });
});

describe('mcp: dryRun, ejecución real y scopes', () => {
  const serviceArgs = { name: 'Lavado Express', category: 'quick_wash', durationMinutes: 30, basePrice: 8500 };

  it('dryRun valida argumentos, no muta y registra mcp.dry_run en audit_log', async () => {
    const { ctx, auditLog, services } = createTestContext('ops_admin');
    const result = await executeMcpTool(ctx, 'catalog.createService', { ...serviceArgs, dryRun: true });
    expect(result.dryRun).toBe(true);
    expect(services).toHaveLength(0);
    expect(auditLog.some((e) => e.action === 'mcp.dry_run' && e.payload && (e.payload as { tool: string }).tool === 'catalog.createService')).toBe(true);
  });

  it('dryRun rechaza argumentos inválidos antes de simular', async () => {
    const { ctx, auditLog } = createTestContext('ops_admin');
    await expect(executeMcpTool(ctx, 'catalog.createService', { ...serviceArgs, basePrice: -10, dryRun: true })).rejects.toThrow(ValidationError);
    expect(auditLog).toHaveLength(0);
  });

  it('ejecución real muta y escribe trazabilidad en audit_log', async () => {
    const { ctx, auditLog, services } = createTestContext('ops_admin');
    const result = await executeMcpTool(ctx, 'catalog.createService', serviceArgs);
    expect(result.dryRun).toBe(false);
    expect(services).toHaveLength(1);
    expect(auditLog.some((e) => e.action === 'service.create')).toBe(true);
  });

  it('rechaza tools fuera del scope y resources fuera del scope', async () => {
    const { ctx, services } = createTestContext('read_only');
    await expect(executeMcpTool(ctx, 'catalog.createService', serviceArgs)).rejects.toThrow(ValidationError);
    await expect(executeMcpTool(ctx, 'cms.upsertSection', { pageId: PAGE_ID, type: 'hero', position: 0, data: {} })).rejects.toThrow(ValidationError);
    expect(services).toHaveLength(0);
  });

  it('cms_editor puede editar CMS pero no operar reservas', async () => {
    const { ctx } = createTestContext('cms_editor');
    await expect(
      executeMcpTool(ctx, 'cms.upsertSection', {
        pageId: PAGE_ID,
        type: 'hero',
        position: 0,
        data: { title: 'Pista', ctaLabel: 'Reservar', ctaHref: '/reservar' },
      }),
    ).resolves.toMatchObject({ dryRun: false });
    await expect(executeMcpTool(ctx, 'booking.transitionAppointment', { appointmentId: '00000000-0000-4000-8000-000000000010', to: 'cancelado' })).rejects.toThrow(ValidationError);
  });

  it('mensajería por MCP persiste el aviso', async () => {
    const { ctx, messages } = createTestContext('ops_admin');
    await executeMcpTool(ctx, 'messaging.sendNotice', {
      templateKey: 'booking_confirmed',
      recipient: '+5491100000000',
      channel: 'whatsapp',
      variables: { '{nombre}': 'Juan' },
    });
    expect(messages).toHaveLength(1);
    expect(messages[0]!.body).toBe('Hola Juan');
  });
});

describe('mcp: tools de cms y analytics', () => {
  it('toggleSectionVisibility requiere cms_editor y registra dryRun', async () => {
    const editor = createTestContext('cms_editor');
    const result = await executeMcpTool(editor.ctx, 'cms.toggleSectionVisibility', {
      sectionId: '00000000-0000-4000-8000-000000000007',
      visible: false,
      dryRun: true,
    });
    expect(result.dryRun).toBe(true);
    expect(editor.auditLog.some((e) => e.action === 'mcp.dry_run')).toBe(true);

    const reader = createTestContext('read_only');
    await expect(
      executeMcpTool(reader.ctx, 'cms.toggleSectionVisibility', {
        sectionId: '00000000-0000-4000-8000-000000000007',
        visible: false,
      }),
    ).rejects.toThrow(ValidationError);
  });

  it('analytics.getDailyKpis devuelve KPIs para read_only', async () => {
    const { ctx } = createTestContext('read_only');
    const result = await executeMcpTool(ctx, 'analytics.getDailyKpis', { day: '2026-01-15T12:00:00.000Z' });
    expect(result.data).toMatchObject({ total: 0, pendientes: 0, confirmados: 0 });
  });
});
