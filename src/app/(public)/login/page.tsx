import { LoginForm } from '@/components/modules/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex min-h-[85svh] flex-col justify-center px-4 py-12">
      <div className="prime-banner -mx-4 mb-10 w-[calc(100%+2rem)]">Acceso del equipo · Tibu&apos;s Prime</div>
      <LoginForm />
    </div>
  );
}
