'use client';

import { useEffect, useId, useRef, useState } from 'react';

export function HintLabel({
  label,
  title,
  body,
  examples,
}: {
  label: string;
  title: string;
  body: string;
  examples?: string[];
}) {
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!popRef.current?.contains(event.target as Node) && !triggerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <span className="relative inline-flex items-center gap-1.5">
      <span className="font-[family-name:var(--site-font-condensed)] font-bold text-[#0A0A0A]">{label}</span>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        aria-label={`Cómo completar ${label}`}
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 w-11 -my-2 items-center justify-center rounded-full border border-[#38BDF8] font-[family-name:var(--site-font-condensed)] text-xs font-bold text-[#0A0A0A]/80"
      >
        ?
      </button>
      {open && (
        <div
          ref={popRef}
          id={popoverId}
          role="dialog"
          aria-label={`Pista para ${label}`}
          className="hint-pop absolute left-0 top-full z-30 mt-2 w-64"
        >
          <p className="font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[#EE1C25]">
            {title}
          </p>
          <p className="mt-1 text-sm leading-snug text-[#1A1A1A]/90">{body}</p>
          {examples && examples.length > 0 && (
            <p className="note-hand mt-2 text-xl text-[#0A0A0A]">{examples.join(' · ')}</p>
          )}
        </div>
      )}
    </span>
  );
}
