import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './Logo.jsx';
import { Icons } from '../ui/Icons.jsx';
import { buttonClasses } from '../ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getInitials } from '../../lib/format.js';
import { ROLE_LABELS } from '../../lib/constants.js';

const navLinkClass = ({ isActive }) =>
  `relative inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'text-ink' : 'text-ink-soft hover:text-ink'
  }`;

export const Navbar = () => {
  const { user, loading, logout, canPublish } = useAuth();
  const { count } = useFavorites();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen && !menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onMouseDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    toast('Cerraste sesión.', { variant: 'info' });
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
          <NavLink to="/propiedades" className={navLinkClass}>
            Propiedades
          </NavLink>
          <NavLink to="/favoritos" className={navLinkClass}>
            Favoritos
            {count > 0 ? (
              <span className="tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-semibold text-white">
                {count}
              </span>
            ) : null}
          </NavLink>
          {user && canPublish ? (
            <NavLink to="/mis-propiedades" className={navLinkClass}>
              Mis propiedades
            </NavLink>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {!loading && user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1.5 text-sm font-medium text-ink transition hover:bg-paper-2"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-olive text-[11px] font-semibold text-white">
                  {getInitials(user.username)}
                </span>
                <span className="max-w-32 truncate">{user.username}</span>
                <Icons.ChevronDown className="h-4 w-4 text-ink-soft" />
              </button>
              {menuOpen ? (
                <div
                  role="menu"
                  aria-label="Menú de usuario"
                  className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-line bg-surface p-2 shadow-[0_12px_32px_rgb(28_25_23_/_0.14)]"
                >
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-sm font-semibold text-ink">{user.username}</p>
                    <p className="truncate text-xs text-ink-soft">{user.email}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta">
                      {ROLE_LABELS[user.role] || user.role}
                    </p>
                  </div>
                  <div className="py-1">
                    <Link
                      role="menuitem"
                      to="/perfil"
                      className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink hover:bg-paper-2"
                    >
                      <Icons.User className="h-4 w-4" />
                      Mi perfil
                    </Link>
                    {canPublish ? (
                      <>
                        <Link
                          role="menuitem"
                          to="/mis-propiedades"
                          className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink hover:bg-paper-2"
                        >
                          <Icons.Home className="h-4 w-4" />
                          Mis propiedades
                        </Link>
                        <Link
                          role="menuitem"
                          to="/mis-propiedades/nueva"
                          className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink hover:bg-paper-2"
                        >
                          <Icons.Plus className="h-4 w-4" />
                          Publicar propiedad
                        </Link>
                      </>
                    ) : null}
                    <Link
                      role="menuitem"
                      to="/favoritos"
                      className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink hover:bg-paper-2"
                    >
                      <Icons.Heart className="h-4 w-4" />
                      Favoritos
                    </Link>
                  </div>
                  <div className="border-t border-line pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-danger hover:bg-danger/5"
                    >
                      <Icons.LogOut className="h-4 w-4" />
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {!loading && !user ? (
            <>
              <Link to="/login" className={buttonClasses('ghost', 'md')}>
                Ingresar
              </Link>
              <Link to="/mis-propiedades/nueva" className={buttonClasses('primary', 'md')}>
                Publicar propiedad
              </Link>
            </>
          ) : null}

          {!loading && user && canPublish ? (
            <Link to="/mis-propiedades/nueva" className={buttonClasses('primary', 'md')}>
              <Icons.Plus className="h-4 w-4" />
              Publicar
            </Link>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="menu-movil"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-paper-2 lg:hidden"
        >
          {mobileOpen ? <Icons.X className="h-5 w-5" /> : <Icons.Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="menu-movil"
          className="border-t border-line bg-surface shadow-[0_16px_40px_rgb(28_25_23_/_0.12)] lg:hidden"
        >
          <nav aria-label="Navegación móvil" className="container-page flex flex-col gap-1 py-4">
            <NavLink
              to="/propiedades"
              className="flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-ink hover:bg-paper-2"
            >
              Propiedades
              <Icons.ArrowRight className="h-4 w-4 text-ink-soft" />
            </NavLink>
            <NavLink
              to="/favoritos"
              className="flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-ink hover:bg-paper-2"
            >
              <span className="flex items-center gap-2">
                Favoritos
                {count > 0 ? (
                  <span className="tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-semibold text-white">
                    {count}
                  </span>
                ) : null}
              </span>
              <Icons.ArrowRight className="h-4 w-4 text-ink-soft" />
            </NavLink>

            {user ? (
              <>
                {canPublish ? (
                  <NavLink
                    to="/mis-propiedades"
                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-ink hover:bg-paper-2"
                  >
                    Mis propiedades
                    <Icons.ArrowRight className="h-4 w-4 text-ink-soft" />
                  </NavLink>
                ) : null}
                <NavLink
                  to="/perfil"
                  className="flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-ink hover:bg-paper-2"
                >
                  Mi perfil
                  <Icons.ArrowRight className="h-4 w-4 text-ink-soft" />
                </NavLink>
                <div className="mt-2 rounded-xl border border-line bg-paper/60 px-4 py-3">
                  <p className="text-sm font-semibold text-ink">{user.username}</p>
                  <p className="truncate text-xs text-ink-soft">{user.email}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta">
                    {ROLE_LABELS[user.role] || user.role}
                  </p>
                </div>
                {canPublish ? (
                  <Link
                    to="/mis-propiedades/nueva"
                    className={buttonClasses('primary', 'md', 'mt-2 w-full')}
                  >
                    <Icons.Plus className="h-4 w-4" />
                    Publicar propiedad
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex min-h-11 items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-danger hover:bg-danger/5"
                >
                  <Icons.LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/mis-propiedades/nueva"
                  className={buttonClasses('primary', 'md', 'mt-2 w-full')}
                >
                  Publicar propiedad
                </Link>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link to="/login" className={buttonClasses('secondary', 'md')}>
                    Ingresar
                  </Link>
                  <Link to="/registro" className={buttonClasses('ghost', 'md', 'border border-line')}>
                    Crear cuenta
                  </Link>
                </div>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
