import { z } from 'zod';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import * as cms from '../../modules/cms/use-cases';
import * as catalog from '../../modules/catalog/use-cases';
import * as booking from '../../modules/booking/use-cases';
import * as crm from '../../modules/crm/use-cases';
import * as messaging from '../../modules/messaging/use-cases';
import { CLOSING_HOUR, OPENING_HOUR, SLOT_STEP_MINUTES, STATUS_FLOW } from '../../modules/booking/rules';
import { listSceneHotspots, updateSceneHotspot } from '../../modules/scene/index';
import { getAdminDayData } from '../../modules/analytics/use-cases';
import { hasScope, type McpContext, type McpScope } from './scopes';

export interface McpResourceDef {
  name: string;
  uri: string;
  scope: McpScope;
  mimeType: string;
  read(ctx: McpContext, params?: Record<string, string>): Promise<unknown>;
}

export interface McpToolDef {
  name: string;
  description: string;
  scope: McpScope;
  mutating: boolean;
  inputSchema: z.ZodType;
  run(ctx: McpContext, args: Record<string, unknown>): Promise<unknown>;
}

const uuid = z.uuid();
const isoDate = z.iso.datetime({ offset: true });

export const MCP_RESOURCES: readonly McpResourceDef[] = [
  {
    name: 'site_theme',
    uri: 'site://theme',
    scope: 'read_only',
    mimeType: 'application/json',
    read: (ctx) => ctx.cmsRepo.getTheme(),
  },
  {
    name: 'site_page',
    uri: 'site://pages/{slug}',
    scope: 'read_only',
    mimeType: 'application/json',
    read: async (ctx, params) => {
      const slug = params?.slug;
      if (!slug) throw new ValidationError('Falta el parámetro slug');
      const page = await ctx.cmsRepo.getPageBySlug(slug);
      if (!page) throw new ValidationError(`Página ${slug} no encontrada`);
      const sections = await ctx.cmsRepo.listSections(page.id);
      return { ...page, sections };
    },
  },
  {
    name: 'catalog_services',
    uri: 'catalog://services',
    scope: 'read_only',
    mimeType: 'application/json',
    read: (ctx) => ctx.catalogRepo.listServices(),
  },
  {
    name: 'booking_rules',
    uri: 'booking://rules',
    scope: 'read_only',
    mimeType: 'application/json',
    read: () => Promise.resolve({
      openingHour: OPENING_HOUR,
      closingHour: CLOSING_HOUR,
      slotStepMinutes: SLOT_STEP_MINUTES,
      closedDays: ['domingo'],
      statusFlow: STATUS_FLOW,
      cancellableFrom: ['pendiente', 'confirmado'],
    }),
  },
  {
    name: 'booking_work_bays',
    uri: 'booking://work_bays',
    scope: 'read_only',
    mimeType: 'application/json',
    read: (ctx) => ctx.catalogRepo.listWorkBays(),
  },
  {
    name: 'messaging_templates',
    uri: 'messaging://templates',
    scope: 'read_only',
    mimeType: 'application/json',
    read: (ctx) => ctx.messagingRepo.listTemplates(),
  },
  {
    name: 'spec_feature',
    uri: 'specs://{module}',
    scope: 'read_only',
    mimeType: 'text/plain',
    read: (_ctx, params) => {
      const module = params?.module;
      if (!module || !/^[a-z0-9-]+$/.test(module)) throw new ValidationError('Módulo de spec inválido');
      return Promise.resolve(readFileSync(resolve(process.cwd(), 'specs', `${module}.feature`), 'utf8'));
    },
  },
  {
    name: 'scene_hotspots',
    uri: 'scene://hotspots',
    scope: 'read_only',
    mimeType: 'application/json',
    read: (ctx) => {
      if (!ctx.sceneRepo) throw new ValidationError('SceneRepo no configurado');
      return listSceneHotspots(ctx.sceneRepo);
    },
  },
  {
    name: 'appointments_today',
    uri: 'booking://appointments/today',
    scope: 'read_only',
    mimeType: 'application/json',
    read: async (ctx) => {
      if (!ctx.analyticsRepo) throw new ValidationError('AnalyticsRepo no configurado');
      const today = new Date().toISOString().slice(0, 10);
      const data = await getAdminDayData(ctx.analyticsRepo, { day: today });
      return data.agenda;
    },
  },
];

const auditMeta = (ctx: McpContext) => ({ actor: `mcp:${ctx.scope}`, scope: ctx.scope });

export const MCP_TOOLS: readonly McpToolDef[] = [
  // CMS (cms_editor)
  {
    name: 'cms.upsertSection',
    description: 'Crea o actualiza un bloque de la landing con validación Zod',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ pageId: uuid, sectionId: uuid.optional(), type: z.string(), position: z.number().int().min(0), data: z.record(z.string(), z.unknown()) }),
    run: (ctx, args) => cms.upsertSection(ctx.cmsRepo, args as unknown as Parameters<typeof cms.upsertSection>[1], auditMeta(ctx)),
  },
  {
    name: 'cms.reorderSections',
    description: 'Reordena los bloques de una página',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ pageId: uuid, orderedIds: z.array(uuid).min(1) }),
    run: (ctx, args) => cms.reorderSections(ctx.cmsRepo, args, auditMeta(ctx)),
  },
  {
    name: 'cms.updateThemeTokens',
    description: 'Actualiza los tokens de site_theme',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ tokens: z.record(z.string(), z.unknown()) }),
    run: (ctx, args) => cms.updateThemeTokens(ctx.cmsRepo, args.tokens, auditMeta(ctx)),
  },
  {
    name: 'cms.publishPage',
    description: 'Publica una página creando un snapshot en content_revisions',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ pageId: uuid }),
    run: (ctx, args) => cms.publishPage(ctx.cmsRepo, args.pageId as string, auditMeta(ctx)),
  },
  {
    name: 'cms.rollbackRevision',
    description: 'Restaura una revisión previa y crea una nueva revisión',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ pageId: uuid, revisionId: uuid }),
    run: (ctx, args) => cms.rollbackRevision(ctx.cmsRepo, args.pageId as string, args.revisionId as string, auditMeta(ctx)),
  },
  {
    name: 'cms.toggleSectionVisibility',
    description: 'Muestra u oculta un bloque de la landing',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ sectionId: uuid, visible: z.boolean() }),
    run: (ctx, args) => cms.toggleSectionVisibility(ctx.cmsRepo, args, auditMeta(ctx)),
  },
  // Catálogo y bahías (ops_admin)
  {
    name: 'catalog.createService',
    description: 'Crea un servicio quick_wash o detailing',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ name: z.string().min(1), description: z.string().optional(), category: z.enum(['quick_wash', 'detailing']), durationMinutes: z.number().int().positive(), basePrice: z.number().positive() }),
    run: (ctx, args) => catalog.createService(ctx.catalogRepo, args, auditMeta(ctx)),
  },
  {
    name: 'catalog.updateService',
    description: 'Actualiza un servicio existente',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ id: uuid, name: z.string().min(1).optional(), description: z.string().optional(), category: z.enum(['quick_wash', 'detailing']).optional(), durationMinutes: z.number().int().positive().optional(), basePrice: z.number().positive().optional(), active: z.boolean().optional() }),
    run: (ctx, args) => catalog.updateService(ctx.catalogRepo, args, auditMeta(ctx)),
  },
  {
    name: 'catalog.createWorkBay',
    description: 'Crea una bahía de trabajo con categoría soportada',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ name: z.string().min(1), category: z.enum(['quick_wash', 'detailing']) }),
    run: (ctx, args) => catalog.createWorkBay(ctx.catalogRepo, args, auditMeta(ctx)),
  },
  {
    name: 'catalog.setBayBlocked',
    description: 'Bloquea o libera una bahía manualmente',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ bayId: uuid, blocked: z.boolean() }),
    run: (ctx, args) => catalog.setBayBlocked(ctx.catalogRepo, args.bayId as string, args.blocked as boolean, auditMeta(ctx)),
  },
  // Booking (lectura read_only / mutación ops_admin)
  {
    name: 'booking.listFreeSlots',
    description: 'Consulta los slots libres de un servicio en una fecha',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({ serviceId: uuid, day: isoDate }),
    run: (ctx, args) => booking.listFreeSlots(ctx.bookingRepo, args.serviceId as string, new Date(args.day as string)),
  },
  {
    name: 'booking.createAppointment',
    description: 'Crea un turno asignando automáticamente una bahía libre',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ clientId: uuid, vehicleId: uuid, serviceId: uuid, workBayId: uuid.optional(), startsAt: isoDate, notes: z.string().optional() }),
    run: async (ctx, args) => booking.createAppointment(ctx.bookingRepo, { ...args, startsAt: new Date(args.startsAt as string) }, auditMeta(ctx)),
  },
  {
    name: 'booking.transitionAppointment',
    description: 'Avanza o cancela un turno según la máquina de estados',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ appointmentId: uuid, to: z.enum(['pendiente', 'confirmado', 'en_proceso', 'listo_para_retirar', 'entregado', 'cancelado']) }),
    run: (ctx, args) => booking.transitionAppointment(ctx.bookingRepo, args, auditMeta(ctx)),
  },
  // CRM
  {
    name: 'crm.upsertClient',
    description: 'Crea o reutiliza un cliente por teléfono',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ fullName: z.string().min(1), phone: z.string().min(6) }),
    run: (ctx, args) => crm.upsertClient(ctx.crmRepo, args, auditMeta(ctx)),
  },
  {
    name: 'crm.upsertVehicle',
    description: 'Crea o reutiliza un vehículo por patente',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ clientId: uuid.optional(), plate: z.string().min(6), brand: z.string().optional(), model: z.string().optional() }),
    run: (ctx, args) => crm.upsertVehicle(ctx.crmRepo, args, auditMeta(ctx)),
  },
  {
    name: 'crm.getVehicleHistory',
    description: 'Consulta el historial de turnos por patente',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({ plate: z.string().min(6) }),
    run: (ctx, args) => crm.getVehicleHistory(ctx.crmRepo, args, auditMeta(ctx)),
  },
  // Messaging
  {
    name: 'messaging.upsertTemplate',
    description: 'Crea o actualiza una plantilla editable con variables',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({ key: z.string().min(1), name: z.string().min(1), body: z.string().min(1) }),
    run: (ctx, args) => messaging.upsertTemplate(ctx.messagingRepo, args, auditMeta(ctx)),
  },
  {
    name: 'messaging.sendNotice',
    description: 'Interpola una plantilla, genera enlace wa.me y registra el aviso en messages',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ templateKey: z.string().min(1), recipient: z.string().min(6), channel: z.enum(['whatsapp', 'email', 'sms']), clientId: uuid.optional(), appointmentId: uuid.optional(), variables: z.record(z.string(), z.string()) }),
    run: (ctx, args) => messaging.sendNotice(ctx.messagingRepo, ctx.notificationProvider, args, auditMeta(ctx)),
  },
  {
    name: 'scene.listHotspots',
    description: 'Lista los hotspots 2D/3D del taller con servicio y bahía asociados',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({}),
    run: (ctx) => {
      if (!ctx.sceneRepo) throw new ValidationError('SceneRepo no configurado');
      return listSceneHotspots(ctx.sceneRepo);
    },
  },
  {
    name: 'analytics.getDailyKpis',
    description: 'Obtiene los KPIs de la agenda de un día',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({ day: isoDate }),
    run: async (ctx, args) => {
      if (!ctx.analyticsRepo) throw new ValidationError('AnalyticsRepo no configurado');
      const data = await getAdminDayData(ctx.analyticsRepo, { day: String(args.day).slice(0, 10) });
      return data.kpis;
    },
  },
  {
    name: 'catalog.toggleServiceActive',
    description: 'Activa o pausa un servicio (impacta la home cenital)',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ id: uuid, active: z.boolean() }),
    run: (ctx, args) => catalog.updateService(ctx.catalogRepo, args, auditMeta(ctx)),
  },
  {
    name: 'catalog.toggleWorkBayActive',
    description: 'Activa o desactiva una bahía de trabajo',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ bayId: uuid, isActive: z.boolean() }),
    run: (ctx, args) => catalog.setWorkBayActive(ctx.catalogRepo, args, auditMeta(ctx)),
  },
  {
    name: 'catalog.blockBaySlot',
    description: 'Bloquea una franja horaria de una bahía (bay_blocks)',
    scope: 'ops_admin',
    mutating: true,
    inputSchema: z.object({ workBayId: uuid, startsAt: isoDate, endsAt: isoDate, reason: z.string().optional() }),
    run: async (ctx, args) =>
      catalog.blockBaySlot(
        ctx.catalogRepo,
        { ...args, startsAt: new Date(args.startsAt as string), endsAt: new Date(args.endsAt as string) },
        auditMeta(ctx),
      ),
  },
  {
    name: 'booking.listAppointments',
    description: 'Lista los turnos de un día',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({ day: isoDate }),
    run: async (ctx, args) => {
      if (!ctx.analyticsRepo) throw new ValidationError('AnalyticsRepo no configurado');
      return getAdminDayData(ctx.analyticsRepo, { day: String(args.day).slice(0, 10) }).then((d) => d.agenda);
    },
  },
  {
    name: 'crm.searchClients',
    description: 'Busca clientes por nombre, teléfono o patente',
    scope: 'read_only',
    mutating: false,
    inputSchema: z.object({ query: z.string().min(2) }),
    run: (ctx, args) => crm.searchClients(ctx.crmRepo, args.query),
  },
  {
    name: 'scene.updateHotspot',
    description: 'Edita un hotspot de la escena cenital (título, color de luz, rect, visibilidad)',
    scope: 'cms_editor',
    mutating: true,
    inputSchema: z.object({
      id: uuid,
      title: z.string().min(1).optional(),
      subtitle: z.string().optional(),
      category: z.enum(['quick_wash', 'detailing', 'reception', 'inspection', 'bodywork', 'paint', 'checkout']).optional(),
      lightColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
      rect: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number(), radius: z.number().default(3) }).optional(),
      zoomScale: z.number().min(1).max(1.8).optional(),
      isVisible: z.boolean().optional(),
      sortOrder: z.number().int().optional(),
    }),
    run: (ctx, args) => {
      if (!ctx.sceneRepo) throw new ValidationError('SceneRepo no configurado');
      return updateSceneHotspot(ctx.sceneRepo, args, {
        actor: `mcp:${ctx.scope}`,
        actorType: 'mcp_agent',
        actorId: ctx.scope,
        scope: ctx.scope,
      });
    },
  },
];

export function getTool(name: string): McpToolDef | undefined {
  return MCP_TOOLS.find((tool) => tool.name === name);
}

export async function executeMcpTool(
  ctx: McpContext,
  name: string,
  rawArgs: unknown,
): Promise<{ data: unknown; dryRun: boolean }> {
  const tool = getTool(name);
  if (!tool) throw new ValidationError(`Tool MCP desconocida: ${name}`);
  if (!hasScope(ctx.scope, tool.scope)) {
    throw new ValidationError(`Scope '${ctx.scope}' no autorizado para '${name}' (requiere '${tool.scope}')`);
  }

  const inputSchema = tool.mutating
    ? (tool.inputSchema as z.ZodObject<z.ZodRawShape>).extend({ dryRun: z.boolean().optional() })
    : tool.inputSchema;
  const parsed = inputSchema.safeParse(rawArgs ?? {});
  if (!parsed.success) {
    throw new ValidationError(`Argumentos inválidos para '${name}': ${z.prettifyError(parsed.error)}`);
  }
  const args = (parsed.data ?? {}) as Record<string, unknown>;
  const dryRun = args.dryRun === true;

  if (dryRun) {
    const { dryRun: _ignored, ...payload } = args;
    const entry: AuditEntry = {
      actor: `mcp:${ctx.scope}`,
      scope: ctx.scope,
      action: 'mcp.dry_run',
      entityType: 'mcp_tool',
      entityId: null,
      payload: { tool: name, args: payload },
    };
    await ctx.audit(entry);
    return { data: { tool: name, dryRun: true, validatedArgs: payload }, dryRun: true };
  }

  const data = await tool.run(ctx, args);
  return { data, dryRun: false };
}

export async function readMcpResource(
  ctx: McpContext,
  uri: string,
): Promise<{ uri: string; mimeType: string; data: unknown }> {
  const path = uri.split('?')[0] ?? uri;
  const resource = MCP_RESOURCES.find((candidate) => {
    const pattern = candidate.uri.replace(/\{[^}]+\}/g, '[^/]+');
    return new RegExp(`^${pattern}$`).test(path);
  });
  if (!resource) throw new ValidationError(`Resource MCP desconocido: ${uri}`);
  if (!hasScope(ctx.scope, resource.scope)) {
    throw new ValidationError(`Scope '${ctx.scope}' no autorizado para '${uri}'`);
  }
  const paramNames = Array.from(resource.uri.matchAll(/\{([^}]+)\}/g)).map((m) => m[1]!);
  const pathSegments = path.split('/');
  const uriSegments = resource.uri.split('/');
  const params: Record<string, string> = {};
  paramNames.forEach((param) => {
    const index = uriSegments.findIndex((segment) => segment === `{${param}}`);
    if (index !== -1 && pathSegments[index]) params[param] = decodeURIComponent(pathSegments[index]);
  });
  const data = await resource.read(ctx, params);
  return { uri, mimeType: resource.mimeType, data };
}
