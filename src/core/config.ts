import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url().min(1),
});

function loadConfig(): z.infer<typeof envSchema> {
  const parsed = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
  });
  if (!parsed.success) {
    throw new Error('DATABASE_URL no está definida o es inválida. Copiá .env.example a .env.');
  }
  return parsed.data;
}

export const config = loadConfig();
