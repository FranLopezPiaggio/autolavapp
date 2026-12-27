import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../core/errors';
import type { AuditEntry, AuditWriter } from '../../core/audit';
import type {
  CmsPageRow,
  CmsRepo,
  CmsRevisionRow,
  CmsSectionRow,
  CmsThemeRow,
  UpsertSectionInput,
} from './types';
import {
  publishPage,
  reorderSections,
  rollbackRevision,
  toggleSectionVisibility,
  updateThemeTokens,
  upsertSection,
  validateBlockData,
} from './use-cases';

let seq = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`;
const PAGE_ID = '00000000-0000-4000-8000-000000000000';

function createFakeRepo(): { repo: CmsRepo; auditLog: AuditEntry[] } {
  const auditLog: AuditEntry[] = [];
  const page: CmsPageRow = { id: PAGE_ID, slug: 'home', title: 'Home', publishedRevisionId: null };
  const sections: CmsSectionRow[] = [];
  const revisions: CmsRevisionRow[] = [];
  let theme: CmsThemeRow = { id: 'theme-1', tokens: {}, updatedAt: new Date() };

  const writer: AuditWriter = { audit: (entry) => { auditLog.push(entry); return Promise.resolve(); } };

  function snapshot(): CmsSectionRow[] {
    return sections
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ ...s }));
  }

  const repo: CmsRepo = {
    getPage: (pageId) => (pageId === page.id ? Promise.resolve(page) : Promise.reject(new Error('página no encontrada'))),
    getPageBySlug: (slug) => Promise.resolve(slug === page.slug ? page : null),
    listSections: () => Promise.resolve(snapshot()),
    upsertSection: (input: UpsertSectionInput) => {
      if (input.sectionId) {
        const index = sections.findIndex((s) => s.id === input.sectionId);
        if (index < 0) return Promise.reject(new Error('sección no encontrada'));
        sections[index] = { ...sections[index]!, type: input.type, position: input.position, ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}), data: input.data };
        return Promise.resolve({ ...sections[index]! });
      }
      const created: CmsSectionRow = { id: nextId(), pageId: input.pageId, type: input.type, position: input.position, isVisible: input.isVisible ?? true, data: input.data };
      sections.push(created);
      return Promise.resolve({ ...created });
    },
    setSectionVisible: (sectionId, visible) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) return Promise.reject(new Error('sección no encontrada'));
      section.isVisible = visible;
      return Promise.resolve({ ...section });
    },
    reorderSections: (_pageId, orderedIds) => {
      orderedIds.forEach((id, position) => {
        const section = sections.find((s) => s.id === id);
        if (section) section.position = position;
      });
      return Promise.resolve(snapshot());
    },
    updateTheme: (tokens) => Promise.resolve({ ...theme, tokens, updatedAt: new Date() }),
    getTheme: () => Promise.resolve(theme),
    createRevision: (pageId) => {
      const revision: CmsRevisionRow = { id: nextId(), pageId, sections: snapshot(), createdAt: new Date() };
      revisions.push(revision);
      return Promise.resolve(revision);
    },
    getRevision: (revisionId) => Promise.resolve(revisions.find((r) => r.id === revisionId) ?? null),
    restoreSections: (_pageId, restored) => {
      sections.length = 0;
      sections.push(...restored.map((s) => ({ ...s })));
      return Promise.resolve(snapshot());
    },
    setPublishedRevision: (_pageId, revisionId) => Promise.resolve({ ...page, publishedRevisionId: revisionId }),
    audit: writer.audit,
  };

  return { repo, auditLog };
}

const heroData = { title: 'Tu auto como recién salido de pista', ctaLabel: 'Reservar turno', ctaHref: '/reservar' };

describe('cms: schemas de bloques', () => {
  it('valida cada tipo de bloque con su schema', () => {
    expect(() => validateBlockData('hero', heroData)).not.toThrow();
    expect(() => validateBlockData('pricing_cards', { cards: [{ name: 'Quick Wash', price: '$8.500', duration: '30 min', features: ['a'] }] })).not.toThrow();
    expect(() => validateBlockData('faq', { items: [{ question: 'q', answer: 'a' }] })).not.toThrow();
    expect(() => validateBlockData('testimonials', { items: [{ author: 'a', text: 't', rating: 5 }] })).not.toThrow();
    expect(() => validateBlockData('before_after', { beforeImageUrl: 'https://x.com/b.jpg', afterImageUrl: 'https://x.com/a.jpg' })).not.toThrow();
    expect(() => validateBlockData('services_grid', { serviceIds: ['0b8f6c9e-1f2a-4c3d-8b7e-2a9c4d5e6f70'] })).not.toThrow();
    expect(() => validateBlockData('cta_banner', { title: 'Cupos', buttonLabel: 'Reservar', buttonHref: '/reservar' })).not.toThrow();
  });

  it('rechaza bloques con tipo desconocido o datos inválidos', () => {
    expect(() => validateBlockData('slider', {})).toThrow(ValidationError);
    expect(() => validateBlockData('hero', { ctaLabel: 'Reservar' })).toThrow(ValidationError);
    expect(() => validateBlockData('pricing_cards', { cards: [] })).toThrow(ValidationError);
    expect(() => validateBlockData('testimonials', { items: [{ author: 'a', text: 't', rating: 9 }] })).toThrow(ValidationError);
  });
});

describe('cms: casos de uso', () => {
  it('upsertSection valida datos, crea la sección y escribe audit_log', async () => {
    const { repo, auditLog } = createFakeRepo();
    const section = await upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 0, data: heroData });
    expect(section.type).toBe('hero');
    expect(auditLog.some((entry) => entry.action === 'section.upsert')).toBe(true);

    await expect(upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 1, data: {} })).rejects.toThrow(ValidationError);
  });

  it('reorderSections normaliza posiciones y registra audit', async () => {
    const { repo, auditLog } = createFakeRepo();
    const a = await upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 0, data: heroData });
    const b = await upsertSection(repo, { pageId: PAGE_ID, type: 'cta_banner', position: 1, data: { title: 'Cupos', buttonLabel: 'Reservar', buttonHref: '/reservar' } });

    const reordered = await reorderSections(repo, { pageId: PAGE_ID, orderedIds: [b.id, a.id] });
    expect(reordered.find((s) => s.id === b.id)!.position).toBe(0);
    expect(reordered.find((s) => s.id === a.id)!.position).toBe(1);
    expect(auditLog.some((entry) => entry.action === 'section.reorder')).toBe(true);
  });

  it('updateThemeTokens valida la paleta motorsport y persiste el tema', async () => {
    const { repo, auditLog } = createFakeRepo();
    const tokens = {
      colors: { background: '#0B0B0C', surface: '#141416', primary: '#E10600', accent: '#FFD500', success: '#00C853', text: '#FAFAFA' },
      radius: '12px',
      font: { headings: 'Inter', body: 'Inter' },
    };
    const saved = await updateThemeTokens(repo, tokens);
    expect(saved.colors.primary).toBe('#E10600');
    expect(auditLog.some((entry) => entry.action === 'theme.update')).toBe(true);

    await expect(updateThemeTokens(repo, { ...tokens, colors: { ...tokens.colors, primary: 'rojo' } })).rejects.toThrow(ValidationError);
  });

  it('publishPage crea una revisión snapshot y la marca como publicada', async () => {
    const { repo, auditLog } = createFakeRepo();
    await upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 0, data: heroData });
    const { revisionId } = await publishPage(repo, PAGE_ID);
    expect(revisionId).toMatch(/^00000000/);
    expect(auditLog.some((entry) => entry.action === 'page.publish')).toBe(true);

    await expect(publishPage(repo, PAGE_ID)).resolves.toBeTruthy();
  });

  it('rollbackRevision restaura secciones de la revisión previa y crea una revisión nueva', async () => {
    const { repo, auditLog } = createFakeRepo();
    await upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 0, data: heroData });
    const { revisionId: v1 } = await publishPage(repo, PAGE_ID);

    await upsertSection(repo, { pageId: PAGE_ID, type: 'cta_banner', position: 1, data: { title: 'Cupos', buttonLabel: 'Reservar', buttonHref: '/reservar' } });
    expect((await repo.listSections(PAGE_ID)).length).toBe(2);

    const { revisionId: v2 } = await rollbackRevision(repo, PAGE_ID, v1);
    const restored = await repo.listSections(PAGE_ID);
    expect(restored.length).toBe(1);
    expect(restored[0]!.type).toBe('hero');
    expect(v2).not.toBe(v1);
    expect(auditLog.some((entry) => entry.action === 'page.rollback')).toBe(true);
  });

  it('rollbackRevision rechaza revisiones inexistentes o de otra página', async () => {
    const { repo } = createFakeRepo();
    await expect(rollbackRevision(repo, PAGE_ID, nextId())).rejects.toThrow(ValidationError);
  });
});

describe('cms: visibilidad de bloques', () => {
  it('toggleSectionVisibility oculta y muestra un bloque con audit', async () => {
    const { repo, auditLog } = createFakeRepo();
    const section = await upsertSection(repo, { pageId: PAGE_ID, type: 'hero', position: 0, data: heroData });
    expect(section.isVisible).toBe(true);

    const hidden = await toggleSectionVisibility(repo, { sectionId: section.id, visible: false });
    expect(hidden.isVisible).toBe(false);
    expect(auditLog.some((entry) => entry.action === 'section.visibility')).toBe(true);

    const shown = await toggleSectionVisibility(repo, { sectionId: section.id, visible: true });
    expect(shown.isVisible).toBe(true);
  });

  it('rechaza entradas inválidas de visibilidad', async () => {
    const { repo } = createFakeRepo();
    await expect(toggleSectionVisibility(repo, { sectionId: PAGE_ID, visible: 'no' })).rejects.toThrow(ValidationError);
  });
});
