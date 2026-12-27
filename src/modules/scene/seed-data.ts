import type { SceneCategory } from './schema';

export interface SeedHotspot {
  slug: string;
  title: string;
  subtitle: string;
  category: SceneCategory;
  serviceSlug: string;
  bayName: string;
  rect: { x: number; y: number; width: number; height: number; radius: number };
  lightColor: string;
  zoomScale: string;
  sortOrder: number;
}

export const SEED_HOTSPOTS: readonly SeedHotspot[] = [
  {
    slug: 'bahia-1-lavado-express',
    title: 'Bahía 1 — Lavado Express',
    subtitle: 'Lavado exterior a mano con secado en microfibra.',
    category: 'quick_wash',
    serviceSlug: 'lavado-express-exterior',
    bayName: 'Baya Q1',
    rect: { x: 4, y: 10, width: 29, height: 38, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.12',
    sortOrder: 0,
  },
  {
    slug: 'bahia-2-lavado-premium',
    title: 'Bahía 2 — Lavado Premium',
    subtitle: 'Exterior e interior, aspirado y vidrios.',
    category: 'quick_wash',
    serviceSlug: 'lavado-completo',
    bayName: 'Baya Q2',
    rect: { x: 4, y: 54, width: 29, height: 38, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.12',
    sortOrder: 1,
  },
  {
    slug: 'box-3-pulido-correccion',
    title: 'Box 3 — Pulido & Corrección',
    subtitle: 'Eliminación de rayas leves y sellado de pintura.',
    category: 'detailing',
    serviceSlug: 'correccion-de-pintura-1-paso',
    bayName: 'Baya D1',
    rect: { x: 36, y: 10, width: 28, height: 82, radius: 3 },
    lightColor: '#F01010',
    zoomScale: '1.18',
    sortOrder: 2,
  },
  {
    slug: 'box-4-tratamiento-ceramico',
    title: 'Box 4 — Tratamiento Cerámico',
    subtitle: 'Pulido en dos pasos + coating cerámico.',
    category: 'detailing',
    serviceSlug: 'pulido-y-sellado-ceramico',
    bayName: 'Baya D1',
    rect: { x: 67, y: 10, width: 29, height: 38, radius: 3 },
    lightColor: '#EE1C25',
    zoomScale: '1.18',
    sortOrder: 3,
  },
  {
    slug: 'zona-5-interior-tapizados',
    title: 'Zona 5 — Interior & Tapizados',
    subtitle: 'Extracción e hidratación de tapizados.',
    category: 'detailing',
    serviceSlug: 'tratamiento-de-tapizados',
    bayName: 'Baya D1',
    rect: { x: 67, y: 54, width: 29, height: 38, radius: 3 },
    lightColor: '#F01010',
    zoomScale: '1.15',
    sortOrder: 4,
  },
];
