import { detectPlateFormat, normalizePlate, type BodyType } from '@/modules/crm/plate';

const SILHOUETTES: Record<BodyType, string> = {
  sedan: 'M24 118 L34 94 L74 88 L112 62 L188 62 L226 90 L272 96 L282 118 L282 140 L24 140 Z',
  hatchback: 'M24 118 L36 94 L78 88 L118 62 L198 62 L236 92 L268 98 L278 118 L278 140 L24 140 Z',
  suv: 'M22 112 L32 82 L78 76 L112 50 L214 50 L248 80 L278 88 L286 112 L286 142 L22 142 Z',
  pickup: 'M20 112 L30 88 L112 88 L132 60 L202 60 L222 88 L286 88 L286 142 L20 142 Z',
  coupe: 'M24 120 L44 96 L96 88 L136 58 L196 58 L238 92 L276 100 L282 120 L282 140 L24 140 Z',
  van: 'M18 108 L28 66 L120 54 L236 54 L274 76 L288 108 L288 142 L18 142 Z',
  moto: 'M70 128 L108 128 L132 96 L168 96 L196 128 L240 128 L240 140 L70 140 Z',
};

const WHEELS: Array<[number, number]> = [
  [76, 140],
  [234, 140],
];

export function VehiclePreview({
  bodyType = null,
  colorHex = null,
  plate = '',
}: {
  bodyType?: BodyType | null;
  colorHex?: string | null;
  plate?: string;
}) {
  const shape = SILHOUETTES[bodyType ?? 'sedan'];
  const paint = colorHex ?? '#303030';
  const normalized = normalizePlate(plate);
  const format = detectPlateFormat(normalized);

  return (
    <div className="motorsport-checker relative flex flex-col items-center justify-center border border-[#303030] bg-[#0A0A0A] p-6">
      <span className="prime-watermark absolute right-3 top-3">Preview 2D · listo para 3D</span>
      <svg
        viewBox="0 0 310 175"
        className="w-full max-w-md"
        role="img"
        aria-label={`Vista previa 2D de vehículo ${bodyType ?? 'sedan'} patente ${normalized || 'sin patente'}`}
      >
        <ellipse cx="155" cy="156" rx="132" ry="9" fill="var(--site-primary-dark)" opacity="0.6" />
        <path d={shape} fill={paint} stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M116 66 L146 66 L146 90 L88 90 Z" fill="#0A0A0A" opacity="0.85" />
        <path d="M154 66 L188 66 L218 90 L154 90 Z" fill="#0A0A0A" opacity="0.85" />
        <path d="M32 118 L282 118" stroke="var(--site-primary)" strokeWidth="3" />
        {WHEELS.map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r="20" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx={cx} cy={cy} r="8" fill="#A8A8A8" />
          </g>
        ))}
        <g transform="translate(106, 146)">
          <rect width="98" height="24" rx="2" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="1.5" />
          <rect x="0" y="0" width="14" height="24" fill="var(--site-primary)" />
          <text x="7" y="16" fontSize="8" fontWeight="700" fill="#FFFFFF" textAnchor="middle">AR</text>
          <text
            x="56"
            y="17"
            fontSize={normalized.length > 7 ? '12' : '14'}
            fontWeight="700"
            fontFamily="var(--site-font-condensed)"
            fill="#0A0A0A"
            textAnchor="middle"
            letterSpacing="1"
          >
            {normalized || 'AA123BC'}
          </text>
        </g>
      </svg>
      <div className="mt-4 flex items-center gap-3 font-[family-name:var(--site-font-condensed)] text-xs uppercase tracking-[0.15em] text-[var(--site-text-muted)]">
        <span>{format}</span>
        <span className="h-1 w-6 bg-[var(--site-primary)]" />
        <span>{bodyType ?? 'sedan'}</span>
        <span className="h-1 w-6 bg-[var(--site-primary)]" />
        <span>{colorHex ?? '#303030'}</span>
      </div>
    </div>
  );
}
