'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';

export type LoginResult = { success: false; error: string };

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<LoginResult | never> {
  const result = await auth.signIn.email({
    email: input.email.trim(),
    password: input.password,
  });
  if (result.error) {
    return { success: false, error: result.error.message ?? 'No se pudo ingresar' };
  }
  redirect('/admin');
}

export async function signOutAction(): Promise<never> {
  await auth.signOut();
  redirect('/');
}
