'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button-clean';
import { TextField } from '@/components/ui/text-field';
import { Badge } from '@/components/ui/badge';
import { VehiclePreview } from '@/components/modules/garage/VehiclePreview';
import { getGarageByPhoneAction, saveVehicleAction } from '@/adapters/web/garage/actions';
import type { BodyType } from '@/modules/crm/plate';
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

export function GarageConfigurator() {
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [bodyType, setBodyType] = useState<BodyType>('sedan');
  const [colorHex, setColorHex] = useState('#EE1C25');
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedPlate, setSavedPlate] = useState<string | null>(null);

  async function loadGarage() {
    setPending(true);
    setError(null);
    const result = await getGarageByPhoneAction(phone.trim());
    setPending(false);
    if (result.success) {
      setFullName(result.data.client.fullName);
      setEmail(result.data.client.email ?? '');
      setVehicles(result.data.vehicles);
    } else {
      setVehicles([]);
      setError(result.error);
    }
  }

  function selectVehicle(vehicle: VehicleRow) {
    setPlate(vehicle.plate);
    setBrand(vehicle.brand ?? '');
    setModel(vehicle.model ?? '');
    setYear(vehicle.year ? String(vehicle.year) : '');
    setBodyType(vehicle.bodyType ?? 'sedan');
    setColorHex(vehicle.colorHex ?? '#EE1C25');
  }

  async function saveVehicle() {
    setPending(true);
    setError(null);
    setSavedPlate(null);
    const result = await saveVehicleAction({
      fullName: fullName.trim(),
      phone: phone.trim(),
      ...(email.trim() ? { email: email.trim() } : {}),
      plate: plate.trim(),
      ...(brand.trim() ? { brand: brand.trim() } : {}),
      ...(model.trim() ? { model: model.trim() } : {}),
      ...(year.trim() ? { year: Number(year) } : {}),
      bodyType,
      colorHex,
    });
    setPending(false);
    if (result.success) {
      setSavedPlate(result.data.plate);
      setPlate(result.data.plate);
      await loadGarage();
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="prime-banner -mx-4 mb-8 w-[calc(100%+2rem)]">Tu auto, antes de entrar al box</div>
      <Badge tone="danger" dot>Mi garaje · Espiral 2</Badge>
      <h1 className="racing-title mt-3 text-3xl sm:text-5xl">Configurá tu vehículo</h1>
      <p className="mt-3 text-sm text-[var(--site-text-muted)]">
        Elegí carrocería, color y patente. La vista previa 2D queda lista para proyectar la patente en 3D más adelante.
      </p>

      {error && (
        <div className="t-input is-error is-shaking mt-6 rounded border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm">
          <p className="t-error-msg">{error}</p>
        </div>
      )}

      {savedPlate && (
        <div className="racing-card mt-6 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[var(--site-primary)] p-4">
          <div className="flex items-center gap-3">
            <div className="t-success-check" data-state="in" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="30" stroke="var(--site-success)" strokeWidth="3" />
                <path d="M18 33l9 9 19-21" stroke="var(--site-success)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="font-[family-name:var(--site-font-condensed)] font-bold uppercase">
              {savedPlate} guardado en tu garaje
            </span>
          </div>
          <Link href={`/reservar?patente=${encodeURIComponent(savedPlate)}`} className="btn-racing btn-racing--primary t-press">
            Reservar turno
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="racing-card p-5 sm:p-6">
          <h2 className="racing-title text-xl">1. Identificá tu garaje</h2>
          <form
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              void loadGarage();
            }}
          >
            <div className="flex-1">
              <TextField label="Teléfono / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+5491100000000" required size="lg" />
            </div>
            <Button type="submit" size="lg" loading={pending}>Buscar</Button>
          </form>

          {vehicles.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">Vehículos guardados</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {vehicles.map((vehicle) => (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => selectVehicle(vehicle)}
                    className={`t-press min-h-11 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-sm font-bold uppercase ${
                      plate === vehicle.plate ? 'border-[var(--site-primary)] bg-[var(--site-primary)] text-white' : 'border-[#303030]'
                    }`}
                  >
                    {vehicle.plate}
                  </button>
                ))}
              </div>
            </div>
          )}

          <h2 className="racing-title mt-7 text-xl">2. Datos y configuración</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField label="Nombre y apellido" value={fullName} onChange={(e) => setFullName(e.target.value)} required size="lg" />
            <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} optional size="lg" type="email" />
            <TextField label="Patente" value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} required size="lg" maxLength={10} />
            <TextField label="Marca" value={brand} onChange={(e) => setBrand(e.target.value)} optional size="lg" />
            <TextField label="Modelo" value={model} onChange={(e) => setModel(e.target.value)} optional size="lg" />
            <TextField label="Año" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} optional size="lg" inputMode="numeric" />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">Carrocería</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {BODY_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setBodyType(option.value)}
                aria-pressed={bodyType === option.value}
                className={`t-press min-h-11 rounded border px-3 font-[family-name:var(--site-font-condensed)] text-sm font-bold uppercase ${
                  bodyType === option.value ? 'border-[var(--site-primary)] bg-[var(--site-primary)] text-white' : 'border-[#303030]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[var(--site-text-muted)]">Color rápido</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setColorHex(color)}
                aria-label={`Color ${color}`}
                aria-pressed={colorHex === color}
                className={`t-press h-11 w-11 rounded border-2 ${colorHex === color ? 'border-[var(--site-primary)]' : 'border-[#303030]'}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <Button
            className="mt-7 w-full"
            size="lg"
            loading={pending}
            disabled={!phone.trim() || !fullName.trim() || !plate.trim()}
            onClick={saveVehicle}
          >
            Guardar vehículo
          </Button>
        </div>

        <div className="space-y-4">
          <VehiclePreview bodyType={bodyType} colorHex={colorHex} plate={plate} />
          <div className="racing-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <span className="text-[var(--site-text-muted)]">¿Ya tenés turno o querés ver el historial?</span>
            <Link href="/mi-vehiculo" className="btn-racing btn-racing--ghost t-press px-4 text-xs">
              Mi vehículo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
