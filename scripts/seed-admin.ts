import 'dotenv/config';

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const baseUrl = process.env.NEON_AUTH_BASE_URL;

  if (!email || !password || !baseUrl) {
    console.error('Faltan ADMIN_EMAIL, ADMIN_PASSWORD o NEON_AUTH_BASE_URL en .env');
    process.exit(1);
  }

  const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';

  const response = await fetch(`${baseUrl}/sign-up/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email, password, name: 'Admin' }),
  });
  const payload: unknown = await response.json();
  const message =
    typeof payload === 'object' && payload !== null && 'message' in payload
      ? String((payload as { message: unknown }).message)
      : '';

  if (response.ok) {
    console.log(`admin:create — usuario ${email} creado`);
    process.exit(0);
  }
  if (/already|exists|registered/i.test(message)) {
    console.log(`admin:create — usuario ${email} ya existe`);
    process.exit(0);
  }
  console.error('admin:create — error:', message || response.status);
  process.exit(1);
}

main();
