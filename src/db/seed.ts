import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from '../core/db';
import {
  appointments,
  auditLog,
  clients,
  contentRevisions,
  messageTemplates,
  messages,
  pageSections,
  sceneHotspots,
  services,
  sitePages,
  siteTheme,
  vehicles,
  workBays,
} from './schema';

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
  console.log('seed: vaciando tablas...');
  await db.delete(auditLog).execute();
  await db.delete(sceneHotspots).execute();
  await db.delete(messages).execute();
  await db.delete(appointments).execute();
  await db.delete(vehicles).execute();
  await db.delete(clients).execute().catch(() => {});
  await db.delete(contentRevisions).execute();
  await db.delete(pageSections).execute();
  await db.delete(sitePages).execute();
  await db.delete(siteTheme).execute();
  await db.delete(services).execute();
  await db.delete(workBays).execute();
  await db.delete(messageTemplates).execute();

  console.log('seed: tema del sitio (paleta motorsport)...');
  await db.insert(siteTheme).values({ tokens: themeTokens });

  console.log('seed: bahías de trabajo...');
  const bays = await db
    .insert(workBays)
    .values([
      { name: 'Baya Q1', category: 'quick_wash' },
      { name: 'Baya Q2', category: 'quick_wash' },
      { name: 'Baya D1', category: 'detailing' },
    ])
    .returning();

  console.log('seed: catálogo de servicios...');
  const allServices = [...quickWashServices, ...detailingServices].map((s) => ({
    ...s,
    category: s.durationMinutes <= 90 ? ('quick_wash' as const) : ('detailing' as const),
  }));
  const insertedServices = await db.insert(services).values(allServices).returning();

  console.log('seed: página landing (home)...');
  const [home] = await db
    .insert(sitePages)
    .values({ slug: 'home', title: 'Autolavapp — Lavadero y Detailing' })
    .returning();
  if (!home) throw new Error('seed: no se pudo crear la página home');

  const quickServiceIds = insertedServices
    .filter((s) => s.category === 'quick_wash')
    .map((s) => s.id);

  const heroSection = {
    pageId: home.id,
    type: 'hero',
    position: 0,
    data: {
      title: 'NO ES UN LAVADO MÁS. ES TRATAMIENTO PRIME.',
      subtitle: 'Chapa, pintura y estética vehicular premium. Quick Washing y Detailing con bahía asignada.',
      ctaLabel: 'Reservar turno',
      ctaHref: '/reservar',
    },
  };
  const servicesGridSection = {
    pageId: home.id,
    type: 'services_grid',
    position: 1,
    data: {
      heading: 'Servicios',
      serviceIds: [...quickServiceIds, insertedServices[4]!.id],
    },
  };
  const pricingSection = {
    pageId: home.id,
    type: 'pricing_cards',
    position: 2,
    data: {
      cards: [
        { name: 'Quick Wash', price: 'Desde $8.500', duration: '30 a 60 min', features: ['Lavado exterior', 'Aspirado rápido', 'Sin reserva previa obligatoria'] },
        { name: 'Detailing', price: 'Desde $55.000', duration: '2 a 5 horas', features: ['Pulido y sellado', 'Corrección de pintura', 'Bahía dedicada'], highlight: true },
      ],
    },
  };
  const ctaSection = {
    pageId: home.id,
    type: 'cta_banner',
    position: 3,
    data: {
      title: '¡CUPOS LIMITADOS POR BAHÍA!',
      subtitle: 'Elegí día y horario según disponibilidad real. Sin vueltas.',
      buttonLabel: 'Reservar ahora',
      buttonHref: '/reservar',
    },
  };

  const insertedSections = await db.insert(pageSections).values([
    heroSection,
    servicesGridSection,
    pricingSection,
    ctaSection,
  ]).returning();

  const [initialRevision] = await db
    .insert(contentRevisions)
    .values({
      pageId: home.id,
      sections: insertedSections.map(({ id, type, position, data }) => ({ id, type, position, data })),
    })
    .returning();

  if (!initialRevision) throw new Error('seed: no se pudo crear la revisión inicial');

  await db
    .update(sitePages)
    .set({ publishedRevisionId: initialRevision.id })
    .where(eq(sitePages.id, home.id));

  console.log('seed: plantillas de mensajes...');
  await db.insert(messageTemplates).values([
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
  ]);

  console.log('seed: hotspots de la escena 2D...');
  await db.insert(sceneHotspots).values([
    {
      serviceId: insertedServices[0]!.id,
      workBayId: bays[0]!.id,
      label: 'Box de lavado rápido',
      xPct: 24,
      yPct: 46,
      zoomScale: '1.35',
    },
    {
      serviceId: insertedServices[1]!.id,
      workBayId: bays[1]!.id,
      label: 'Box de lavado completo',
      xPct: 52,
      yPct: 40,
      zoomScale: '1.35',
    },
    {
      serviceId: insertedServices[4]!.id,
      workBayId: bays[2]!.id,
      label: 'Box de detailing',
      xPct: 79,
      yPct: 56,
      zoomScale: '1.50',
    },
  ]);

  console.log('seed: clientes y vehículos demo...');
  const [demoClient] = await db
    .insert(clients)
    .values({ fullName: 'Juan Pérez', phone: '+5491100000000' })
    .returning();
  if (!demoClient) throw new Error('seed: no se pudo crear el cliente demo');
  await db.insert(vehicles).values([
    { clientId: demoClient.id, plate: 'AA123BC', brand: 'Toyota', model: 'Corolla' },
    { clientId: demoClient.id, plate: 'AB456CD', brand: 'Volkswagen', model: 'Golf' },
  ]);

  console.log(`seed: OK — ${bays.length} bahías, ${insertedServices.length} servicios, landing publicada.`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('seed: error', error);
    process.exit(1);
  });
