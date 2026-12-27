import 'dotenv/config';
import { and, eq, inArray, isNull, or } from 'drizzle-orm';
import { db } from '../core/db';
import {
  clients,
  contentRevisions,
  messageTemplates,
  pageSections,
  sceneHotspots,
  services,
  sitePages,
  siteTheme,
  vehicles,
  workBays,
} from './schema';

import { SEED_HOTSPOTS, LEGACY_SEED_SLUGS } from '../modules/scene/seed-data';

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const themeTokens = {
  colors: {
    background: '#0A0A0A',
    surface: '#1A1A1A',
    primary: '#EE1C25',
    accent: '#F01010',
    success: '#00C853',
    text: '#FFFFFF',
    primaryDark: '#600000',
    textMuted: '#A8A8A8',
  },
  radius: '4px',
  font: {
    headings: 'Anton',
    body: 'Inter',
  },
};

const quickWashServices = [
  { name: 'Lavado Express Exterior', description: 'Lavado exterior a mano con secado microfibra.', durationMinutes: 30, basePrice: '8500.00' },
  { name: 'Lavado Completo', description: 'Exterior e interior, aspirado y vidrios.', durationMinutes: 60, basePrice: '15000.00' },
  { name: 'Encerado Express', description: 'Sellado con cera spray alta durabilidad.', durationMinutes: 45, basePrice: '11000.00' },
  { name: 'Limpieza de Interior', description: 'Aspirado profundo y limpieza de tapizados.', durationMinutes: 60, basePrice: '13500.00' },
];

const detailingServices = [
  { name: 'Detailing Completo', description: 'Tratamiento integral exterior e interior.', durationMinutes: 240, basePrice: '95000.00' },
  { name: 'Pulido y Sellado Cerámico', description: 'Pulido en dos pasos + coating cerámico.', durationMinutes: 300, basePrice: '180000.00' },
  { name: 'Corrección de Pintura 1 Paso', description: 'Eliminación de rayas leves y sellado.', durationMinutes: 150, basePrice: '65000.00' },
  { name: 'Tratamiento de Tapizados', description: 'Extracción e hidratación de tapizados.', durationMinutes: 180, basePrice: '55000.00' },
];

async function seed() {
  const [existingTheme] = await db.select().from(siteTheme).limit(1);
  if (!existingTheme) {
    await db.insert(siteTheme).values({ tokens: themeTokens });
  }

  await db
    .insert(workBays)
    .values([
      { name: 'Baya Q1', category: 'quick_wash' },
      { name: 'Baya Q2', category: 'quick_wash' },
      { name: 'Baya D1', category: 'detailing' },
    ])
    .onConflictDoNothing({ target: workBays.name });
  const allBays = await db.select().from(workBays);

  const allServicesInput = [...quickWashServices, ...detailingServices].map((entry) => ({
    ...entry,
    slug: slugify(entry.name),
    category: (entry.durationMinutes <= 90 ? 'quick_wash' : 'detailing') as 'quick_wash' | 'detailing',
  }));
  await db.insert(services).values(allServicesInput).onConflictDoNothing({ target: services.name });
  const allServices = await db.select().from(services);
  for (const service of allServices) {
    if (!service.slug) {
      await db.update(services).set({ slug: slugify(service.name) }).where(eq(services.id, service.id));
    }
  }
  const servicesBySlug = new Map(allServices.map((s) => [s.slug ?? slugify(s.name), s]));

  await db
    .insert(sitePages)
    .values({ slug: 'home', title: 'Autolavapp — Lavadero y Detailing' })
    .onConflictDoNothing({ target: sitePages.slug });
  const [home] = await db.select().from(sitePages).where(eq(sitePages.slug, 'home'));
  if (!home) throw new Error('seed: no se pudo crear la página home');

  const existingSections = await db.select().from(pageSections).where(eq(pageSections.pageId, home.id));
  if (existingSections.length === 0) {
    const quickServiceIds = allServices
      .filter((s) => s.category === 'quick_wash')
      .map((s) => s.id);
    const detailService = allServices.find((s) => s.category === 'detailing');

    const insertedSections = await db
      .insert(pageSections)
      .values([
        {
          pageId: home.id,
          type: 'hero',
          position: 0,
          data: {
            title: 'NO ES UN LAVADO MÁS. ES TRATAMIENTO PRIME.',
            subtitle: 'Chapa, pintura y estética vehicular premium. Quick Washing y Detailing con bahía asignada.',
            ctaLabel: 'Reservar turno',
            ctaHref: '/reservar',
          },
        },
        {
          pageId: home.id,
          type: 'services_grid',
          position: 1,
          data: {
            heading: 'Servicios',
            serviceIds: [...quickServiceIds, ...(detailService ? [detailService.id] : [])],
          },
        },
        {
          pageId: home.id,
          type: 'pricing_cards',
          position: 2,
          data: {
            cards: [
              { name: 'Quick Wash', price: 'Desde $8.500', duration: '30 a 60 min', features: ['Lavado exterior', 'Aspirado rápido', 'Sin reserva previa obligatoria'] },
              { name: 'Detailing', price: 'Desde $55.000', duration: '2 a 5 horas', features: ['Pulido y sellado', 'Corrección de pintura', 'Bahía dedicada'], highlight: true },
            ],
          },
        },
        {
          pageId: home.id,
          type: 'cta_banner',
          position: 3,
          data: {
            title: '¡CUPOS LIMITADOS POR BAHÍA!',
            subtitle: 'Elegí día y horario según disponibilidad real. Sin vueltas.',
            buttonLabel: 'Reservar ahora',
            buttonHref: '/reservar',
          },
        },
      ])
      .returning();

    if (!home.publishedRevisionId) {
      const [revision] = await db
        .insert(contentRevisions)
        .values({
          pageId: home.id,
          sections: insertedSections.map(({ id, type, position, isVisible, data }) => ({ id, type, position, isVisible, data })),
        })
        .returning();
      if (revision) {
        await db.update(sitePages).set({ publishedRevisionId: revision.id }).where(eq(sitePages.id, home.id));
      }
    }
  }

  await db
    .insert(messageTemplates)
    .values([
      {
        key: 'booking_confirmed',
        name: 'Turno confirmado',
        body: 'Hola {nombre}! Tu turno para {servicio} de {vehiculo} ({patente}) quedó confirmado para el {hora}. ¡Te esperamos!',
        variables: ['{nombre}', '{vehiculo}', '{patente}', '{servicio}', '{hora}'],
      },
      {
        key: 'appointment_ready',
        name: 'Listo para retirar',
        body: 'Hola {nombre}, tu {servicio} está listo para retirar. Vehículo: {vehiculo} patente {patente}.',
        variables: ['{nombre}', '{vehiculo}', '{patente}', '{servicio}'],
      },
      {
        key: 'appointment_cancelled',
        name: 'Turno cancelado',
        body: 'Hola {nombre}, tu turno del {hora} para {servicio} fue cancelado. Podés reprogramar cuando quieras.',
        variables: ['{nombre}', '{servicio}', '{hora}'],
      },
    ])
    .onConflictDoNothing({ target: messageTemplates.key });

  await db
    .delete(sceneHotspots)
    .where(
      or(
        inArray(sceneHotspots.slug, [...LEGACY_SEED_SLUGS]),
        isNull(sceneHotspots.slug),
      ),
    );

  const bayByName = new Map(allBays.map((b) => [b.name, b]));
  for (const hotspot of SEED_HOTSPOTS) {
    const service = hotspot.serviceSlug ? servicesBySlug.get(hotspot.serviceSlug) : undefined;
    const bay = hotspot.bayName ? bayByName.get(hotspot.bayName) : undefined;
    await db
      .insert(sceneHotspots)
      .values({
        slug: hotspot.slug,
        title: hotspot.title,
        subtitle: hotspot.subtitle,
        category: hotspot.category,
        serviceId: service?.id ?? null,
        workBayId: bay?.id ?? null,
        rectX: hotspot.rect.x,
        rectY: hotspot.rect.y,
        rectWidth: hotspot.rect.width,
        rectHeight: hotspot.rect.height,
        rectRadius: hotspot.rect.radius,
        lightColor: hotspot.lightColor,
        photoLayer: hotspot.photoLayer,
        zoomScale: hotspot.zoomScale,
        sortOrder: hotspot.sortOrder,
        isVisible: true,
      })
      .onConflictDoUpdate({
        target: sceneHotspots.slug,
        set: {
          title: hotspot.title,
          subtitle: hotspot.subtitle,
          category: hotspot.category,
          serviceId: service?.id ?? null,
          workBayId: bay?.id ?? null,
          rectX: hotspot.rect.x,
          rectY: hotspot.rect.y,
          rectWidth: hotspot.rect.width,
          rectHeight: hotspot.rect.height,
          rectRadius: hotspot.rect.radius,
          lightColor: hotspot.lightColor,
          photoLayer: hotspot.photoLayer,
          zoomScale: hotspot.zoomScale,
          sortOrder: hotspot.sortOrder,
        },
      });
  }

  await db
    .insert(clients)
    .values({ fullName: 'Juan Pérez', phone: '+5491100000000' })
    .onConflictDoNothing({ target: clients.phone });
  const [demoClient] = await db.select().from(clients).where(eq(clients.phone, '+5491100000000'));
  if (demoClient) {
    await db
      .insert(vehicles)
      .values([
        { clientId: demoClient.id, plate: 'AA123BC', brand: 'Toyota', model: 'Corolla' },
        { clientId: demoClient.id, plate: 'AB456CD', brand: 'Volkswagen', model: 'Golf' },
      ])
      .onConflictDoNothing({ target: vehicles.plate });
  }

  console.log(`seed: OK (idempotente) — ${allBays.length} bahías, ${allServices.length} servicios, landing y datos base presentes.`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('seed: error', error);
    process.exit(1);
  });
