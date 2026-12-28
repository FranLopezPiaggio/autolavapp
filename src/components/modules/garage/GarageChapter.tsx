'use client';

import { useState } from 'react';
import { TextField } from '@/components/ui/text-field';
import { ArgPlate } from '@/components/modules/nota/ArgPlate';
import { VehiclePreview } from './VehiclePreview';
import { detectPlateFormat, type BodyType } from '@/modules/crm/plate';
import { getGarageByPhoneAction, saveVehicleAction } from '@/adapters/web/garage/actions';
import type { VehicleRow } from '@/modules/crm/types';

const BODY_TYPES: Array<{ value: BodyType; label: string }> = [
  { value: 'sedan', label: 'Sedán' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'suv', label: 'SUV' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'coupe', label: 'Coupé' },
  { value: 'van', label: 'Van' },
  { value: 'moto', label: 'Moto' },
];

const COLORS = ['#FFFFFF', '#0A0A0A', '#EE1C25', '#A8A8A8', '#303030', '#600000'];

export function GarageChapter() {
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [plate, setPlate] = useState('');
  const [bodyType, setBodyType] = useState<BodyType>('sedan');
  const [colorHex, setColorHex] = useState('#EE1C25');
  const [bodyPage, setBodyPage] = useState(0);
  const [colorPage, setColorPage] = useState(0);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState<VehicleRow[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const visibleBodies = BODY_TYPES.slice(bodyPage * 3, bodyPage * 3 + 3);
  const visibleColors = COLORS.slice(colorPage * 3, colorPage * 3 + 3);
  const plateValid = plate.length === 7 && detectPlateFormat(plate) !== 'custom';

  async function save() {
    setPending(true);
    const result = await saveVehicleAction({
      fullName: fullName.trim() || `Cliente ${phone.slice(-4)}`,
      phone: phone.trim(),
      plate: plate.trim(),
      bodyType,
      colorHex,
    });
    setPending(false);
    if (result.success) {
      setToast(`✓ ${result.data.plate} guardado en tu garaje`);
      window.setTimeout(() => setToast(null), 2600);
      if (phone.trim()) {
        const garage = await getGarageByPhoneAction(phone.trim());
        if (garage.success) setSaved(garage.data.vehicles);
      }
    }
  }

  return (
    <section id="garaje" className="relative z-30 bg-[#06080B]">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="prime-banner -mx-4 mb-8 w-[calc(100%+2rem)]">Tu garaje · cargá tu vehículo una vez</div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="racing-title text-3xl sm:text-5xl">Tu garaje</h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--site-text-muted)]">
              Cargá tu auto con patente, color y carrocería. Después reservás en un toque.
            </p>
          </div>
          {saved.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {saved.map((vehicle) => (
                <span key={vehicle.id} className="flex min-h-11 items-center gap-2 rounded border border-[#EE1C25]/70 px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase text-white">
                  {vehicle.plate}
                  <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: vehicle.colorHex ?? '#303030' }} />
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded border border-[#2A2A2E] bg-[#141416] p-5">
            <ArgPlate value={plate} onChange={setPlate} />
            <p className="mt-2 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">
              {plateValid ? `Formato: ${detectPlateFormat(plate)} ✓` : '2 letras · 3 números · 2 letras'}
            </p>

            <p className="mt-5 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">
              Color
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {visibleColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setColorHex(color)}
                  aria-label={`Color ${color}`}
                  aria-pressed={colorHex === color}
                  className={`t-press h-11 w-11 rounded-full border-2 ${colorHex === color ? 'border-[#EE1C25]' : 'border-[#2A2A2E]'}`}
                  style={{
                    backgroundColor: color,
                    backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.35), transparent 45%)',
                  }}
                />
              ))}
              <button type="button" onClick={() => setColorPage((p) => 1 - p)} className="min-h-11 px-2 font-[family-name:var(--site-font-condensed)] text-xs font-bold text-[#EE1C25]">
                {colorPage === 0 ? 'Más →' : '← Volver'}
              </button>
            </div>

            <p className="mt-5 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">
              Carrocería
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {visibleBodies.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setBodyType(option.value)}
                  aria-pressed={bodyType === option.value}
                  className={`t-press min-h-11 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-xs font-bold uppercase ${
                    bodyType === option.value ? 'border-[#EE1C25] bg-[#EE1C25] text-white' : 'border-[#2A2A2E] text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
              <button type="button" onClick={() => setBodyPage((p) => 1 - p)} className="min-h-11 px-2 font-[family-name:var(--site-font-condensed)] text-xs font-bold text-[#EE1C25]">
                {bodyPage === 0 ? 'Más →' : '← Volver'}
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <TextField label="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} required size="lg" inputMode="tel" autoComplete="tel" />
              <TextField label="Nombre" value={fullName} onChange={(e) => setFullName(e.target.value)} optional size="lg" placeholder="Ej: Juan Pérez" />
            </div>

            <button
              type="button"
              onClick={save}
              disabled={!plateValid || !phone.trim() || pending}
              className="btn-racing btn-racing--primary t-press mt-6 w-full"
            >
              {pending ? 'Guardando…' : 'Guardar en mi garaje'}
            </button>
          </div>

          <div className="relative overflow-hidden rounded border border-[#2A2A2E] bg-[#0A0A0A]">
            <div className="absolute inset-x-0 top-0 z-10 flex justify-center gap-8 pt-3">
              {[0, 1, 2].map((index) => (
                <span key={index} className="h-1 w-16 rounded-full bg-[#EE1C25] opacity-70" />
              ))}
            </div>
            <div className="motorsport-checker relative flex min-h-[380px] flex-col items-center justify-center p-6">
              <div className="relative w-full max-w-md">
                <VehiclePreviewSilhouette bodyType={bodyType} colorHex={colorHex} plate={plate} />
              </div>
            </div>
          </div>
        </div>

        {toast && (
          <div className="note-sheet note-tilt fixed bottom-6 left-1/2 z-40 -translate-x-1/2 px-6 py-3" role="status">
            <span className="note-hand text-2xl text-[#0A0A0A]">{toast}</span>
          </div>
        )}
      </div>
    </section>
  );
}

function VehiclePreviewSilhouette(props: { bodyType: BodyType; colorHex: string; plate: string }) {
  return <VehiclePreview {...props} />;
}
