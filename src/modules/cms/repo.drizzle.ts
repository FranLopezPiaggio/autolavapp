import { asc, eq } from 'drizzle-orm';
import { db } from '../../core/db';
import { auditLog } from '../../db/schema/audit-log';
import { contentRevisions } from '../../db/schema/cms';
import { NotFoundError } from '../../core/errors';
import type { ThemeTokens } from './schemas';
import type { AuditEntry } from '../../core/audit';
import type {
  CmsPageRow,
  CmsRepo,
  CmsRevisionRow,
  CmsSectionRow,
  CmsThemeRow,
  UpsertSectionInput,
} from './types';
import { pageSections, sitePages, siteTheme } from '../../db/schema/cms';
import type { Database } from '../../core/db';

export function createDrizzleCmsRepo(drizzle: Database = db): CmsRepo {
  async function audit(entry: AuditEntry): Promise<void> {
    await drizzle.insert(auditLog).values({
      actor: entry.actor,
      actorType: entry.actorType ?? 'admin',
      actorId: entry.actorId ?? null,
      scope: entry.scope,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      payload: entry.payload ?? null,
      beforeJson: entry.before ?? null,
      afterJson: entry.after ?? null,
    });
  }

  async function snapshotSections(pageId: string): Promise<CmsSectionRow[]> {
    const rows = await drizzle
      .select()
      .from(pageSections)
      .where(eq(pageSections.pageId, pageId))
      .orderBy(asc(pageSections.position));
    return rows.map((row) => ({
      id: row.id,
      pageId: row.pageId,
      type: row.type,
      position: row.position,
      isVisible: row.isVisible,
      data: row.data,
    }));
  }

  return {
    async getPage(pageId) {
      const [page] = await drizzle.select().from(sitePages).where(eq(sitePages.id, pageId));
      if (!page) throw new NotFoundError(`Página ${pageId} no encontrada`);
      return { id: page.id, slug: page.slug, title: page.title, publishedRevisionId: page.publishedRevisionId };
    },

    async getPageBySlug(slug) {
      const [page] = await drizzle.select().from(sitePages).where(eq(sitePages.slug, slug));
      return page ? { id: page.id, slug: page.slug, title: page.title, publishedRevisionId: page.publishedRevisionId } : null;
    },

    async listSections(pageId) {
      return snapshotSections(pageId);
    },

    async upsertSection(input: UpsertSectionInput) {
      if (input.sectionId) {
        const [updated] = await drizzle
          .update(pageSections)
          .set({
            type: input.type,
            position: input.position,
            ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
            data: input.data,
          })
          .where(eq(pageSections.id, input.sectionId))
          .returning();
        if (!updated) throw new NotFoundError(`Sección ${input.sectionId} no encontrada`);
        return { id: updated.id, pageId: updated.pageId, type: updated.type, position: updated.position, isVisible: updated.isVisible, data: updated.data };
      }
      const [inserted] = await drizzle
        .insert(pageSections)
        .values({
          pageId: input.pageId,
          type: input.type,
          position: input.position,
          ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
          data: input.data as Record<string, unknown>,
        })
        .returning();
      return { id: inserted!.id, pageId: inserted!.pageId, type: inserted!.type, position: inserted!.position, isVisible: inserted!.isVisible, data: inserted!.data };
    },

    async setSectionVisible(sectionId, visible) {
      const [updated] = await drizzle
        .update(pageSections)
        .set({ isVisible: visible })
        .where(eq(pageSections.id, sectionId))
        .returning();
      return { id: updated!.id, pageId: updated!.pageId, type: updated!.type, position: updated!.position, isVisible: updated!.isVisible, data: updated!.data };
    },

    async reorderSections(pageId, orderedIds) {
      await Promise.all(
        orderedIds.map((sectionId, position) =>
          drizzle
            .update(pageSections)
            .set({ position })
            .where(eq(pageSections.id, sectionId)),
        ),
      );
      return snapshotSections(pageId);
    },

    async updateTheme(tokens: ThemeTokens) {
      const [existing] = await drizzle.select().from(siteTheme).limit(1);
      if (existing) {
        const [updated] = await drizzle
          .update(siteTheme)
          .set({ tokens, updatedAt: new Date() })
          .where(eq(siteTheme.id, existing.id))
          .returning();
        return { id: updated!.id, tokens: updated!.tokens, updatedAt: updated!.updatedAt };
      }
      const [inserted] = await drizzle.insert(siteTheme).values({ tokens }).returning();
      return { id: inserted!.id, tokens: inserted!.tokens, updatedAt: inserted!.updatedAt };
    },

    async getTheme() {
      const [existing] = await drizzle.select().from(siteTheme).limit(1);
      return existing ? { id: existing.id, tokens: existing.tokens, updatedAt: existing.updatedAt } : null;
    },

    async createRevision(pageId): Promise<CmsRevisionRow> {
      const sections = await snapshotSections(pageId);
      const [revision] = await drizzle
        .insert(contentRevisions)
        .values({ pageId, sections })
        .returning();
      return { id: revision!.id, pageId: revision!.pageId, sections: revision!.sections, createdAt: revision!.createdAt };
    },

    async getRevision(revisionId) {
      const [revision] = await drizzle
        .select()
        .from(contentRevisions)
        .where(eq(contentRevisions.id, revisionId));
      return revision
        ? { id: revision.id, pageId: revision.pageId, sections: revision.sections, createdAt: revision.createdAt }
        : null;
    },

    async restoreSections(pageId, sections) {
      await drizzle.delete(pageSections).where(eq(pageSections.pageId, pageId));
      if (sections.length === 0) return [];
      const restored = await drizzle
        .insert(pageSections)
        .values(
          sections.map((section) => ({
            pageId,
            type: section.type,
            position: section.position,
            isVisible: section.isVisible,
            data: section.data as Record<string, unknown>,
          })),
        )
        .returning();
      return restored.map((row) => ({ id: row.id, pageId: row.pageId, type: row.type, position: row.position, isVisible: row.isVisible, data: row.data }));
    },

    async setPublishedRevision(pageId, revisionId): Promise<CmsPageRow> {
      const [page] = await drizzle
        .update(sitePages)
        .set({ publishedRevisionId: revisionId })
        .where(eq(sitePages.id, pageId))
        .returning();
      return { id: page!.id, slug: page!.slug, title: page!.title, publishedRevisionId: page!.publishedRevisionId };
    },

    audit,
  };
}
