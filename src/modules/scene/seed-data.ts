import type { SceneCategory } from './schema';

export interface SeedHotspot {
  slug: string;
  title: string;
  subtitle: string;
  category: SceneCategory;
  serviceSlug: string | null;
  bayName: string | null;
  photoLayer: string | null;
  rect: { x: number; y: number; width: number; height: number; radius: number };
  lightColor: string;
  zoomScale: string;
  sortOrder: number;
}

export const LEGACY_SEED_SLUGS = [
  'bahia-1-lavado-express',
  'bahia-2-lavado-premium',
  'box-3-pulido-correccion',
  'box-4-tratamiento-ceramico',
  'zona-5-interior-tapizados',
] as const;

export const SEED_HOTSPOTS: readonly SeedHotspot[] = [
  {
    slug: 'ingreso-check-in',
    title: 'Ingreso / Check-in',
    subtitle: 'Recepción del vehículo, registro de patente y revisión inicial.',
    category: 'reception',
    serviceSlug: null,
    bayName: null,
    photoLayer: null,
    rect: { x: 23, y: 60, width: 21, height: 20, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.12',
    sortOrder: 0,
  },
  {
    slug: 'lavado',
    title: 'Lavado',
    subtitle: 'Quick Washing: limpieza exterior, interior y secado.',
    category: 'quick_wash',
    serviceSlug: 'lavado-express-exterior',
    bayName: 'Baya Q1',
    photoLayer: 'slot1-on',
    rect: { x: 23, y: 17, width: 21, height: 24, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.12',
    sortOrder: 1,
  },
  {
    slug: 'detailing',
    title: 'Detailing',
    subtitle: 'Pulido, corrección de pintura, cerámico y tapizados.',
    category: 'detailing',
    serviceSlug: 'detailing-completo',
    bayName: 'Baya D1',
    photoLayer: 'slot3-on',
    rect: { x: 57, y: 17, width: 17, height: 24, radius: 3 },
    lightColor: '#F01010',
    zoomScale: '1.16',
    sortOrder: 2,
  },
  {
    slug: 'chapa',
    title: 'Chapa',
    subtitle: 'Reparación y restauración de chapa. Consultá tu presupuesto.',
    category: 'bodywork',
    serviceSlug: null,
    bayName: null,
    photoLayer: 'slot4-on',
    rect: { x: 57, y: 42, width: 17, height: 19, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.14',
    sortOrder: 3,
  },
  {
    slug: 'pintura',
    title: 'Pintura',
    subtitle: 'Cabina de pintura y sellado. Consultá tu presupuesto.',
    category: 'paint',
    serviceSlug: null,
    bayName: null,
    photoLayer: 'slot5-on',
    rect: { x: 57, y: 62, width: 17, height: 16, radius: 3 },
    lightColor: '#F01010',
    zoomScale: '1.16',
    sortOrder: 4,
  },
  {
    slug: 'checkout',
    title: 'Checkout',
    subtitle: 'Control final de calidad y entrega del vehículo.',
    category: 'checkout',
    serviceSlug: null,
    bayName: null,
    photoLayer: 'slot2-on',
    rect: { x: 23, y: 42, width: 21, height: 18, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.12',
    sortOrder: 5,
  },
];
