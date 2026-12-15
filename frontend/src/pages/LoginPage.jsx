import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '../components/layout/Logo.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Field.jsx';
import { InlineNotice, LoadingOverlay } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getErrorDetails, getErrorMessage } from '../lib/apiError.js';
import { ROLE_LABELS } from '../lib/constants.js';

const DEMO_ACCOUNTS = [
  { role: 'inmobiliario', email: 'sofia@atelier.test', password: 'Agente1234!', label: 'Sofía · Inmobiliaria' },
  { role: 'admin', email: 'admin@atelier.test', password: 'Admin1234!', label: 'Admin · Administración' },
  { role: 'invitado', email: 'visitante@atelier.test', password: 'Visita1234!', label: 'Visitante' },
];

export const safeNextPath = (value) => {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
};

export const LoginPage = () => {
  useDocumentTitle('Iniciar sesión');
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safeNextPath(searchParams.get('next'));
  const showDemo = import.meta.env.VITE_DEMO_CREDENTIALS === 'true';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={next} replace />;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setGeneralError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGeneralError('');

    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = 'Ingresá tu email.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = 'Ingresá un email válido.';
    if (!form.password) nextErrors.password = 'Ingresá tu contraseña.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const loggedIn = await login(form.email.trim(), form.password);
      toast(`Bienvenido/a, ${loggedIn.username}.`);
      navigate(next, { replace: true });
    } catch (error) {
      const status = error?.response?.status;
      const details = getErrorDetails(error);
      if (Object.keys(details).length > 0) {
        setErrors(details);
      } else if (status === 401) {
        setGeneralError('No pudimos iniciar sesión. Revisá tu email y tu contraseña.');
      } else {
        setGeneralError(getErrorMessage(error, 'No pudimos iniciar sesión. Intentá de nuevo.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const applyDemoAccount = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
    setGeneralError('');
  };

  const registerLink = next === '/' ? '/registro' : `/registro?next=${encodeURIComponent(next)}`;

  return (
    <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-[1fr_1fr]">
      <LoadingOverlay
        open={submitting}
        label="Ingresando…"
        hint="Estamos validando tus credenciales."
      />
      <aside className="paper-lines relative hidden flex-col justify-between border-r border-line bg-paper-2/70 p-12 lg:flex xl:p-16">
        <Logo />
        <div className="max-w-md">
          <p className="eyebrow">Tu cuenta</p>
          <p className="display-title mt-4 text-5xl text-ink">
            Volver a casa también es una <em className="italic text-terracotta">decisión</em>.
          </p>
          <p className="mt-5 text-base leading-relaxed text-ink-soft">
            Iniciá sesión para gestionar tus publicaciones, guardar favoritos y seguir tus
            consultas en un solo lugar.
          </p>
        </div>
        <ul className="space-y-2.5 text-sm text-ink-soft">
          {['Explorá el catálogo sin necesidad de cuenta', 'Guardá favoritos en tu navegador', 'Contactá directo por WhatsApp'].map(
            (item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Icons.Check className="h-4 w-4 text-olive" />
                {item}
              </li>
            )
          )}
        </ul>
      </aside>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <p className="eyebrow">Bienvenido de nuevo</p>
          <h1 className="display-title mt-2 text-4xl text-ink">Iniciar sesión</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            ¿Todavía no tenés cuenta?{' '}
            <Link
              to={registerLink}
              className="font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
            >
              Registrate acá
            </Link>
            .
          </p>

          {generalError ? (
            <InlineNotice tone="error" className="mt-6">
              {generalError}
            </InlineNotice>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <Input
              id="login-email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              error={errors.email}
            />

            <div className="relative">
              <Input
                id="login-password"
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                error={errors.password}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
                className="absolute right-2 top-[30px] inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:bg-paper-2 hover:text-ink"
              >
                {showPassword ? <Icons.EyeOff className="h-5 w-5" /> : <Icons.Eye className="h-5 w-5" />}
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Ingresando…' : 'Iniciar sesión'}
            </Button>
          </form>

          {showDemo ? (
            <div className="mt-8 rounded-2xl border border-line bg-surface p-4">
              <p className="eyebrow">Cuentas demo</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Datos de ejemplo del seeder para probar los distintos roles.
              </p>
              <ul className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <li
                    key={account.email}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper/50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{account.label}</p>
                      <p className="truncate text-xs text-ink-soft">{account.email}</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => applyDemoAccount(account)}>
                      Usar
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-ink-soft">
                Roles: {Object.values(ROLE_LABELS).join(' · ')}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
