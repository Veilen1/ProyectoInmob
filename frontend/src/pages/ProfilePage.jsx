import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, buttonClasses } from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Field.jsx';
import { InlineNotice, LoadingOverlay } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getErrorDetails, getErrorMessage } from '../lib/apiError.js';
import { ROLE_LABELS } from '../lib/constants.js';
import { getInitials } from '../lib/format.js';

export const ProfilePage = () => {
  useDocumentTitle('Mi perfil');
  const { user, updateProfile, logout, canPublish } = useAuth();
  const { count } = useFavorites();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    username: user?.username || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMessage, setProfileMessage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) return null;

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage('');
    const errors = {};
    if (profile.username.trim().length < 3) {
      errors.username = 'El nombre de usuario debe tener al menos 3 caracteres.';
    }
    if (profile.phone.trim() && !/^[+\d\s().-]+$/.test(profile.phone.trim())) {
      errors.phone = 'Ingresá un teléfono válido (números, +, espacios y guiones).';
    }
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        username: profile.username.trim(),
        phone: profile.phone.trim(),
        bio: profile.bio.trim(),
      });
      setProfileErrors({});
      toast('Guardamos tus cambios.');
    } catch (error) {
      const details = getErrorDetails(error);
      if (Object.keys(details).length > 0) setProfileErrors(details);
      else setProfileMessage(getErrorMessage(error, 'No pudimos guardar tus datos.'));
      if (Object.keys(details).length === 0) {
        toast(getErrorMessage(error, 'No pudimos guardar tus datos.'), { variant: 'error' });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    const errors = {};
    if (!passwords.currentPassword) errors.currentPassword = 'Ingresá tu contraseña actual.';
    if (passwords.newPassword.length < 8) {
      errors.newPassword = 'La nueva contraseña debe tener al menos 8 caracteres.';
    }
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
    setSavingPassword(true);
    try {
      await updateProfile(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setPasswordErrors({});
      toast('Actualizamos tu contraseña.');
    } catch (error) {
      const details = getErrorDetails(error);
      if (Object.keys(details).length > 0) setPasswordErrors(details);
      else setPasswordMessage(getErrorMessage(error, 'No pudimos cambiar tu contraseña.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast('Cerraste sesión.', { variant: 'info' });
    navigate('/');
  };

  return (
    <div className="container-page max-w-5xl py-12">
      <LoadingOverlay open={savingProfile} label="Guardando cambios…" />
      <LoadingOverlay open={savingPassword} label="Actualizando contraseña…" />
      <div className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-terracotta font-display text-2xl text-white">
          {getInitials(user.username)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Tu cuenta</p>
          <h1 className="display-title mt-1 text-3xl text-ink sm:text-4xl">{user.username}</h1>
          <p className="mt-1 truncate text-sm text-ink-soft">{user.email}</p>
        </div>
        <Badge variant={user.role === 'admin' ? 'gold' : user.role === 'inmobiliario' ? 'olive' : 'neutral'}>
          {ROLE_LABELS[user.role] || user.role}
        </Badge>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl text-ink">Tus datos</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Este nombre y teléfono se muestran en las propiedades que publiques.
            </p>
            {profileMessage ? (
              <InlineNotice tone="error" className="mt-4">
                {profileMessage}
              </InlineNotice>
            ) : null}
            <form onSubmit={saveProfile} noValidate className="mt-5 space-y-5">
              <Input
                id="profile-username"
                label="Nombre de usuario"
                value={profile.username}
                autoComplete="username"
                onChange={(event) =>
                  setProfile((prev) => ({ ...prev, username: event.target.value }))
                }
                error={profileErrors.username}
              />
              <Input
                id="profile-phone"
                label="WhatsApp de contacto"
                optional
                type="tel"
                autoComplete="tel"
                placeholder="+54 9 11 5555 0101"
                value={profile.phone}
                onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))}
                error={profileErrors.phone}
                hint="Se usa para el botón de consulta por WhatsApp en tus publicaciones."
              />
              <Textarea
                id="profile-bio"
                label="Sobre vos"
                optional
                maxLength={280}
                placeholder="Contá brevemente a qué te dedicás o qué propiedades trabajás."
                value={profile.bio}
                onChange={(event) => setProfile((prev) => ({ ...prev, bio: event.target.value }))}
                error={profileErrors.bio}
                hint={`${profile.bio.length}/280 caracteres`}
              />
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? 'Guardando…' : 'Guardar cambios'}
              </Button>
            </form>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl text-ink">Cambiar contraseña</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Por seguridad, ingresá tu contraseña actual antes de definir una nueva.
            </p>
            {passwordMessage ? (
              <InlineNotice tone="error" className="mt-4">
                {passwordMessage}
              </InlineNotice>
            ) : null}
            <form onSubmit={savePassword} noValidate className="mt-5 space-y-5">
              <Input
                id="profile-current-password"
                label="Contraseña actual"
                type="password"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={(event) =>
                  setPasswords((prev) => ({ ...prev, currentPassword: event.target.value }))
                }
                error={passwordErrors.currentPassword}
              />
              <Input
                id="profile-new-password"
                label="Nueva contraseña"
                type="password"
                autoComplete="new-password"
                hint="Al menos 8 caracteres."
                value={passwords.newPassword}
                onChange={(event) =>
                  setPasswords((prev) => ({ ...prev, newPassword: event.target.value }))
                }
                error={passwordErrors.newPassword}
              />
              <Button type="submit" variant="secondary" disabled={savingPassword}>
                {savingPassword ? 'Actualizando…' : 'Actualizar contraseña'}
              </Button>
            </form>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="eyebrow">Atajos</h2>
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/favoritos" className={buttonClasses('secondary', 'md', 'justify-between')}>
                <span className="inline-flex items-center gap-2">
                  <Icons.Heart className="h-4 w-4" />
                  Favoritos
                </span>
                <span className="tabular text-xs text-ink-soft">{count}</span>
              </Link>
              {canPublish ? (
                <>
                  <Link to="/mis-propiedades" className={buttonClasses('secondary', 'md', 'justify-between')}>
                    <span className="inline-flex items-center gap-2">
                      <Icons.Home className="h-4 w-4" />
                      Mis propiedades
                    </span>
                  </Link>
                  <Link to="/mis-propiedades/nueva" className={buttonClasses('primary', 'md')}>
                    <Icons.Plus className="h-4 w-4" />
                    Publicar propiedad
                  </Link>
                </>
              ) : (
                <p className="mt-1 rounded-xl border border-line bg-paper/60 px-4 py-3 text-xs leading-relaxed text-ink-soft">
                  Tu cuenta es de tipo Visitante. Para publicar propiedades, un administrador debe
                  habilitarte como Inmobiliaria.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="eyebrow">Sesión</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Si cerrás sesión en este dispositivo, vas a necesitar tu email y contraseña para
              volver a entrar.
            </p>
            <Button variant="danger" className="mt-4 w-full" onClick={handleLogout}>
              <Icons.LogOut className="h-4 w-4" />
              Cerrar sesión
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProfilePage;
