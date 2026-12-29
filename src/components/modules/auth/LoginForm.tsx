'use client';

import { useState, useTransition } from 'react';
import { TextField } from '@/components/ui/text-field';
import { HintLabel } from '@/components/modules/nota/HintLabel';
import { signInAction } from '@/adapters/web/auth/actions';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="note-sheet note-tilt mx-auto w-full max-w-md">
      <h1 className="note-hand text-4xl text-[#0A0A0A]">Ingreso al taller</h1>
      <p className="mt-1 text-sm text-[#1A1A1A]/80">Solo para el equipo de operación.</p>

      <form
        className="mt-6 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          startTransition(async () => {
            const result = await signInAction({ email, password });
            if (result && !result.success) setError(result.error);
          });
        }}
      >
        <TextField
          label={<HintLabel label="Email" title="Usuario del taller" body="El correo configurado como administrador en el entorno (.env)." examples={['admin@tibusprime.com.ar']} />}
          placeholder="Ej: admin@tibusprime.com.ar"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          size="lg"
          autoComplete="email"
        />
        <TextField
          label={<HintLabel label="Contraseña" title="Clave de acceso" body="Tu contraseña de administrador. No la compartas." />}
          placeholder="••••••••"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          size="lg"
          autoComplete="current-password"
        />
        {error && <p className="text-sm font-bold text-[#EE1C25]">{error}</p>}
        <button type="submit" disabled={pending} className="btn-racing btn-racing--primary t-press w-full">
          {pending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
