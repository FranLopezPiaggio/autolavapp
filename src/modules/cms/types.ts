import type { BlockType, ThemeTokens } from './schemas';
import type { AuditEntry } from '../../core/audit';

export interface CmsSectionRow {
  id: string;
  pageId: string;
  type: string;
  position: number;
  isVisible: boolean;
  data: unknown;
}

export interface CmsPageRow {
  id: string;
  slug: string;
  title: string;
  publishedRevisionId: string | null;
}

export interface CmsRevisionRow {
  id: string;
  pageId: string;
  sections: unknown;
  createdAt: Date;
}

export interface CmsThemeRow {
  id: string;
  tokens: unknown;
  updatedAt: Date;
}

export interface UpsertSectionInput {
  pageId: string;
  sectionId?: string | undefined;
  type: string;
  position: number;
  isVisible?: boolean | undefined;
  data: unknown;
}

export interface CmsRepo {
  getPage(pageId: string): Promise<CmsPageRow>;
  getPageBySlug(slug: string): Promise<CmsPageRow | null>;
  listSections(pageId: string): Promise<CmsSectionRow[]>;
  upsertSection(input: UpsertSectionInput): Promise<CmsSectionRow>;
  setSectionVisible(sectionId: string, visible: boolean): Promise<CmsSectionRow>;
  reorderSections(pageId: string, orderedIds: string[]): Promise<CmsSectionRow[]>;
  updateTheme(tokens: ThemeTokens): Promise<CmsThemeRow>;
  getTheme(): Promise<CmsThemeRow | null>;
  createRevision(pageId: string): Promise<CmsRevisionRow>;
  getRevision(revisionId: string): Promise<CmsRevisionRow | null>;
  restoreSections(pageId: string, sections: CmsSectionRow[]): Promise<CmsSectionRow[]>;
  setPublishedRevision(pageId: string, revisionId: string): Promise<CmsPageRow>;
  audit(entry: AuditEntry): Promise<void>;
}
