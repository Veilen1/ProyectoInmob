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
import { safeNextPath } from './LoginPage.jsx';

export const RegisterPage = () => {
  useDocumentTitle('Crear cuenta');
  const { user, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safeNextPath(searchParams.get('next'));

  const [form, setForm] = useState({ username: '', email: '', password: '' });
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
    if (form.username.trim().length < 3) {
      nextErrors.username = 'Elegí un nombre de usuario de al menos 3 caracteres.';
    }
    if (!form.email.trim()) nextErrors.email = 'Ingresá tu email.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = 'Ingresá un email válido.';
    if (form.password.length < 8) nextErrors.password = 'La contraseña debe tener al menos 8 caracteres.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast(`Creamos tu cuenta, ${created.username}. Ya podés explorar y guardar favoritos.`);
      navigate(next, { replace: true });
    } catch (error) {
      const details = getErrorDetails(error);
      if (Object.keys(details).length > 0) {
        setErrors(details);
      } else if (error?.response?.status === 400 && /email/i.test(error?.response?.data?.error || '')) {
        setGeneralError('Ese email ya tiene una cuenta. Probá iniciar sesión.');
      } else {
        setGeneralError(getErrorMessage(error, 'No pudimos crear tu cuenta. Intentá de nuevo.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const loginLink = next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

  return (
    <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-[1fr_1fr]">
      <LoadingOverlay
        open={submitting}
        label="Creando tu cuenta…"
        hint="Estamos preparando tu espacio en Atelier."
      />
      <aside className="paper-lines relative hidden flex-col justify-between border-r border-line bg-paper-2/70 p-12 lg:flex xl:p-16">
        <Logo />
        <div className="max-w-md">
          <p className="eyebrow">Sumate al atelier</p>
          <p className="display-title mt-4 text-5xl text-ink">
            Tu lugar en Atelier empieza con una <em className="italic text-terracotta">cuenta</em>.
          </p>
          <p className="mt-5 text-base leading-relaxed text-ink-soft">
            Guardá las propiedades que te gustan, seguí tus consultas y —si te dedicás al rubro—
            prepará tu primera publicación.
          </p>
        </div>
        <ul className="space-y-2.5 text-sm text-ink-soft">
          {[
            'Las cuentas nuevas se crean como Visitante',
            'Para publicar, un administrador habilita tu rol Inmobiliaria',
            'Tus favoritos se guardan en este navegador',
          ].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <Icons.Check className="h-4 w-4 text-olive" />
              {item}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <p className="eyebrow">Creá tu cuenta</p>
          <h1 className="display-title mt-2 text-4xl text-ink">Crear cuenta</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            ¿Ya tenés cuenta?{' '}
            <Link
              to={loginLink}
              className="font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
            >
              Iniciá sesión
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
              id="register-username"
              label="Nombre de usuario"
              type="text"
              autoComplete="username"
              placeholder="Cómo te van a ver en Atelier"
              value={form.username}
              onChange={(event) => updateField('username', event.target.value)}
              error={errors.username}
            />
            <Input
              id="register-email"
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
                id="register-password"
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Al menos 8 caracteres"
                hint="Usá al menos 8 caracteres. Podés cambiarla después desde tu perfil."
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

            <InlineNotice tone="info">
              Tu cuenta se crea como <strong>Visitante</strong>: podés explorar, guardar favoritos y
              consultar. Para publicar propiedades necesitás que un administrador te habilite como
              Inmobiliaria.
            </InlineNotice>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
