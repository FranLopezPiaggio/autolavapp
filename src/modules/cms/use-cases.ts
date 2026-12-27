import { z } from 'zod';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { blockSchemas, blockTypeSchema, themeTokensSchema, type BlockType, type ThemeTokens } from './schemas';
import type { CmsRepo, CmsSectionRow, UpsertSectionInput } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

function auditEntry(
  meta: AuditMeta | undefined,
  action: string,
  entityType: string,
  entityId: string | null,
  payload?: unknown,
): AuditEntry {
  return {
    actor: meta?.actor ?? 'cms',
    scope: meta?.scope ?? 'cms_editor',
    action,
    entityType,
    entityId,
    payload,
  };
}

function fail(error: z.ZodError): never {
  throw new ValidationError(z.prettifyError(error));
}

export function validateBlockData(type: string, data: unknown): unknown {
  const parsedType = blockTypeSchema.safeParse(type);
  if (!parsedType.success) fail(parsedType.error);
  const result = blockSchemas[parsedType.data].safeParse(data);
  if (!result.success) fail(result.error);
  return result.data;
}

const upsertSchema = z.object({
  pageId: z.uuid(),
  sectionId: z.uuid().optional(),
  type: blockTypeSchema,
  position: z.number().int().min(0),
  isVisible: z.boolean().optional(),
  data: z.unknown(),
});

export async function upsertSection(
  repo: CmsRepo,
  input: UpsertSectionInput,
  auditMeta?: AuditMeta,
): Promise<CmsSectionRow> {
  const parsed = upsertSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const data = validateBlockData(parsed.data.type, parsed.data.data);
  await repo.getPage(parsed.data.pageId);
  const section = await repo.upsertSection({ ...parsed.data, data });
  await repo.audit(
    auditEntry(auditMeta, 'section.upsert', 'page_section', section.id, {
      type: section.type,
      position: section.position,
    }),
  );
  return section;
}

const reorderSchema = z.object({
  pageId: z.uuid(),
  orderedIds: z.array(z.uuid()).min(1),
});

const visibilitySchema = z.object({
  sectionId: z.uuid(),
  visible: z.boolean(),
});

export async function toggleSectionVisibility(
  repo: CmsRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<CmsSectionRow> {
  const parsed = visibilitySchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const section = await repo.setSectionVisible(parsed.data.sectionId, parsed.data.visible);
  await repo.audit(
    auditEntry(auditMeta, 'section.visibility', 'page_section', section.id, {
      visible: section.isVisible,
    }),
  );
  return section;
}

export async function reorderSections(
  repo: CmsRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<CmsSectionRow[]> {
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  await repo.getPage(parsed.data.pageId);
  const sections = await repo.reorderSections(parsed.data.pageId, parsed.data.orderedIds);
  await repo.audit(
    auditEntry(auditMeta, 'section.reorder', 'site_page', parsed.data.pageId, {
      orderedIds: parsed.data.orderedIds,
    }),
  );
  return sections;
}

export async function updateThemeTokens(
  repo: CmsRepo,
  tokens: unknown,
  auditMeta?: AuditMeta,
): Promise<ThemeTokens> {
  const parsed = themeTokensSchema.safeParse(tokens);
  if (!parsed.success) fail(parsed.error);
  await repo.updateTheme(parsed.data);
  await repo.audit(auditEntry(auditMeta, 'theme.update', 'site_theme', null, { tokens: parsed.data }));
  return parsed.data;
}

export async function publishPage(
  repo: CmsRepo,
  pageId: string,
  auditMeta?: AuditMeta,
): Promise<{ pageId: string; revisionId: string }> {
  await repo.getPage(pageId);
  const sections = await repo.listSections(pageId);
  if (sections.length === 0) {
    throw new ValidationError('No se puede publicar una página sin secciones');
  }
  const revision = await repo.createRevision(pageId);
  const page = await repo.setPublishedRevision(pageId, revision.id);
  await repo.audit(auditEntry(auditMeta, 'page.publish', 'site_page', page.id, { revisionId: revision.id }));
  return { pageId: page.id, revisionId: revision.id };
}

export async function rollbackRevision(
  repo: CmsRepo,
  pageId: string,
  revisionId: string,
  auditMeta?: AuditMeta,
): Promise<{ pageId: string; revisionId: string }> {
  await repo.getPage(pageId);
  const revision = await repo.getRevision(revisionId);
  if (!revision || revision.pageId !== pageId) {
    throw new ValidationError(`La revisión ${revisionId} no existe o no pertenece a la página`);
  }
  await repo.restoreSections(pageId, revision.sections as CmsSectionRow[]);
  const newRevision = await repo.createRevision(pageId);
  await repo.setPublishedRevision(pageId, newRevision.id);
  await repo.audit(
    auditEntry(auditMeta, 'page.rollback', 'site_page', pageId, {
      fromRevisionId: revisionId,
      newRevisionId: newRevision.id,
    }),
  );
  return { pageId, revisionId: newRevision.id };
}
