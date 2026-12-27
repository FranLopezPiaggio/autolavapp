import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { parseSectionData } from '@/modules/cms/schemas';
import type { CmsSectionRow } from '@/modules/cms/types';
import type { ServiceRow } from '@/modules/catalog/types';

function formatPrice(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `$${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(amount)}`
    : value;
}

function HeroBlock({ data }: { data: { title: string; subtitle?: string; ctaLabel: string; ctaHref: string } }) {
  const [keyword, ...rest] = data.title.split(' ');
  const restTitle = rest.join(' ');

  return (
    <section className="motorsport-checker relative overflow-hidden border-b border-[#303030]">
      <div className="prime-watermark absolute right-4 top-4 z-10">Autolavapp · Prime</div>
      <div className="prime-banner w-full">Chapa · Pintura · Estética vehicular</div>
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[var(--site-primary)]/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="t-stagger is-shown max-w-4xl">
          <h1 className="racing-title t-stagger-line t-stagger-line--1 text-5xl sm:text-7xl lg:text-8xl">
            <span className="impact-red">{keyword}</span>{' '}
            <span>{restTitle}</span>
          </h1>
          {data.subtitle && (
            <p className="t-stagger-line t-stagger-line--2 mt-6 max-w-xl text-base text-[var(--site-text-muted)] sm:text-lg">
              {data.subtitle}
            </p>
          )}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={data.ctaHref} className="btn-racing btn-racing--primary t-press">
            {data.ctaLabel}
          </Link>
          <Link href="/mi-vehiculo" className="btn-racing btn-racing--ghost t-press">
            Consultar mi vehículo
          </Link>
        </div>
        <div className="mt-12 flex items-center gap-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-[0.2em] text-[var(--site-text-muted)]">
          <span className="bay-number">03</span> Bahías activas
          <span className="h-1 w-8 bg-[var(--site-primary)]" />
          <span>Disponibilidad en tiempo real</span>
        </div>
      </div>
    </section>
  );
}

function ServicesGridBlock({
  data,
  services,
}: {
  data: { heading?: string; serviceIds: string[] };
  services: ServiceRow[];
}) {
  const selected = data.serviceIds
    .map((id) => services.find((service) => service.id === id))
    .filter((service): service is ServiceRow => Boolean(service));

  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      {data.heading && <h2 className="racing-title text-2xl sm:text-4xl">{data.heading}</h2>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {selected.map((service, index) => (
          <Card key={service.id} className="racing-card overflow-hidden">
            <CardHeader
              title={service.name}
              description={service.description ?? undefined}
              action={
                <Badge tone={service.category === 'detailing' ? 'warning' : 'danger'}>
                  {service.category === 'detailing' ? 'Detailing' : 'Quick Wash'}
                </Badge>
              }
            />
            <CardContent>
              <div className="mt-2 flex items-end justify-between gap-2">
                <div>
                  <span className="bay-number block text-2xl">{formatPrice(service.basePrice)}</span>
                  <span className="text-xs font-[family-name:var(--site-font-condensed)] uppercase tracking-wider text-[var(--site-text-muted)]">
                {service.durationMinutes} min
              </span>
                </div>
                <Link
                  href={`/reservar?servicio=${service.id}`}
                  className="btn-racing btn-racing--signal t-press px-3 text-xs"
                >
                  Reservar
                </Link>
              </div>
              <span className="sr-only">#{index + 1}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function PricingCardsBlock({
  data,
}: {
  data: {
    cards: Array<{ name: string; price: string; duration: string; features: string[]; highlight?: boolean }>;
  };
}) {
  return (
    <section className="border-y border-[#2A2A2E] bg-[var(--site-surface)]/60 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="racing-title text-2xl sm:text-4xl">Modalidades</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {data.cards.map((card) => (
            <div
              key={card.name}
              className={`racing-card p-6 ${card.highlight ? 'border-l-4 border-l-[var(--site-primary)]' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="racing-title text-xl">{card.name}</h3>
                {card.highlight && <Badge tone="danger">Recomendado</Badge>}
              </div>
              <p className="bay-number mt-4 text-3xl">{card.price}</p>
              <p className="text-xs font-[family-name:var(--site-font-condensed)] uppercase tracking-wider text-[var(--site-text-muted)]">{card.duration}</p>
              <ul className="mt-5 space-y-2 text-sm text-[#D4D4D8]">
                {card.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-[var(--site-primary)]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBannerBlock({ data }: { data: { title: string; subtitle?: string; buttonLabel: string; buttonHref: string } }) {
  return (
    <section className="motorsport-checker border-t border-[#303030] py-14">
      <div className="prime-banner w-full">{data.title}</div>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <div className="racing-card flex flex-col items-start justify-between gap-6 border-l-4 border-l-[var(--site-primary)] p-6 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="racing-title text-2xl sm:text-3xl">{data.title}</h2>
            {data.subtitle && <p className="mt-2 text-sm text-[var(--site-text-muted)]">{data.subtitle}</p>}
          </div>
          <Link href={data.buttonHref} className="btn-racing btn-racing--primary t-press shrink-0">
            {data.buttonLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}

function FaqBlock({ data }: { data: { items: Array<{ question: string; answer: string }> } }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="racing-title text-2xl sm:text-4xl">Preguntas frecuentes</h2>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {data.items.map((item) => (
          <details key={item.question} className="racing-card p-4">
            <summary className="cursor-pointer font-bold">{item.question}</summary>
            <p className="mt-3 text-sm text-[#A1A1AA]">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function TestimonialsBlock({ data }: { data: { items: Array<{ author: string; text: string; rating: number }> } }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="racing-title text-2xl sm:text-4xl">Opiniones</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item) => (
          <div key={item.author} className="racing-card p-5">
            <span className="bay-number text-lg">{'★'.repeat(item.rating)}</span>
            <p className="mt-2 text-sm text-[#D4D4D8]">{item.text}</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">{item.author}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function BeforeAfterBlock({ data }: { data: { beforeImageUrl: string; afterImageUrl: string; caption?: string } }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="racing-title text-2xl sm:text-4xl">Antes / Después</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="racing-card overflow-hidden">
          <img src={data.beforeImageUrl} alt="Antes" className="aspect-video w-full object-cover" />
        </div>
        <div className="racing-card overflow-hidden border-[var(--site-accent)]">
          <img src={data.afterImageUrl} alt="Después" className="aspect-video w-full object-cover" />
        </div>
      </div>
      {data.caption && <p className="mt-3 text-sm text-[#A1A1AA]">{data.caption}</p>}
    </section>
  );
}

export function CmsRenderer({ sections, services }: { sections: CmsSectionRow[]; services: ServiceRow[] }) {
  return (
    <>
      {sections
        .slice()
        .filter((section) => section.isVisible !== false)
        .sort((a, b) => a.position - b.position)
        .map((section) => {
          const data = parseSectionData(section.type, section.data);
          if (data === null) return null;
          switch (section.type) {
            case 'hero':
              return <HeroBlock key={section.id} data={data as Parameters<typeof HeroBlock>[0]['data']} />;
            case 'services_grid':
              return <ServicesGridBlock key={section.id} data={data as Parameters<typeof ServicesGridBlock>[0]['data']} services={services} />;
            case 'pricing_cards':
              return <PricingCardsBlock key={section.id} data={data as Parameters<typeof PricingCardsBlock>[0]['data']} />;
            case 'cta_banner':
              return <CtaBannerBlock key={section.id} data={data as Parameters<typeof CtaBannerBlock>[0]['data']} />;
            case 'faq':
              return <FaqBlock key={section.id} data={data as Parameters<typeof FaqBlock>[0]['data']} />;
            case 'testimonials':
              return <TestimonialsBlock key={section.id} data={data as Parameters<typeof TestimonialsBlock>[0]['data']} />;
            case 'before_after':
              return <BeforeAfterBlock key={section.id} data={data as Parameters<typeof BeforeAfterBlock>[0]['data']} />;
            default:
              return null;
          }
        })}
    </>
  );
}
