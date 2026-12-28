'use client';

const WHATSAPP_URL = `https://wa.me/?text=${encodeURIComponent('Hola! Vengo de la web y quiero hacer una consulta.')}`;

export function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="wa-fab t-focus-ring fixed bottom-5 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full md:bottom-6 md:right-6"
    >
      <svg viewBox="0 0 58 58" width="30" height="30" aria-hidden="true" focusable="false">
        <g>
          <path fill="#FFFFFF" d="M47.683,37.985c-1.316-2.487-6.169-5.331-6.169-5.331c-1.098-0.626-2.423-0.696-3.049,0.42c0,0-1.577,1.891-1.978,2.163c-1.832,1.241-3.529,1.193-5.242-0.52l-3.981-3.981l-3.981-3.981c-1.713-1.713-1.761-3.41-0.52-5.242c0.272-0.401,2.163-1.978,2.163-1.978c1.116-0.627,1.046-1.951,0.42-3.049c0,0-2.844-4.853-5.331-6.169c-1.058-0.56-2.357-0.364-3.203,0.482l-1.758,1.758c-5.577,5.577-2.831,11.873,2.746,17.45l5.097,5.097l5.097,5.097c5.577,5.577,11.873,8.323,17.45,2.746l1.758-1.758C48.048,40.341,48.243,39.042,47.683,37.985z" />
        </g>
      </svg>
      <span className="sr-only">WhatsApp</span>
    </a>
  );
}
