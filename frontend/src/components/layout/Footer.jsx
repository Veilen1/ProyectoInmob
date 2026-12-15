import { Link } from 'react-router-dom';
import { Logo } from './Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { CAN_PUBLISH_ROLES } from '../../lib/constants.js';

export const Footer = () => {
  const { user, canPublish } = useAuth();
  const year = new Date().getFullYear();
  const canPublishRole = user && CAN_PUBLISH_ROLES.includes(user.role) && canPublish;

  return (
    <footer className="mt-24 border-t border-line bg-paper-2/45">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
            Catálogo curado de propiedades en Buenos Aires. Fichas claras, contacto directo y una
            experiencia pensada para decidir con calma.
          </p>
          <p className="mt-3 text-xs text-ink-soft/80">Buenos Aires, Argentina</p>
        </div>

        <div>
          <h2 className="eyebrow">Explorar</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="text-ink-soft transition hover:text-terracotta">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/propiedades" className="text-ink-soft transition hover:text-terracotta">
                Propiedades
              </Link>
            </li>
            <li>
              <Link
                to="/propiedades?operacion=venta"
                className="text-ink-soft transition hover:text-terracotta"
              >
                En venta
              </Link>
            </li>
            <li>
              <Link
                to="/propiedades?operacion=alquiler"
                className="text-ink-soft transition hover:text-terracotta"
              >
                En alquiler
              </Link>
            </li>
            <li>
              <Link to="/favoritos" className="text-ink-soft transition hover:text-terracotta">
                Favoritos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Cuenta</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {user ? (
              <>
                <li>
                  <Link to="/perfil" className="text-ink-soft transition hover:text-terracotta">
                    Mi perfil
                  </Link>
                </li>
                {canPublishRole ? (
                  <>
                    <li>
                      <Link
                        to="/mis-propiedades"
                        className="text-ink-soft transition hover:text-terracotta"
                      >
                        Mis propiedades
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/mis-propiedades/nueva"
                        className="text-ink-soft transition hover:text-terracotta"
                      >
                        Publicar propiedad
                      </Link>
                    </li>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="text-ink-soft transition hover:text-terracotta">
                    Ingresar
                  </Link>
                </li>
                <li>
                  <Link to="/registro" className="text-ink-soft transition hover:text-terracotta">
                    Crear cuenta
                  </Link>
                </li>
                <li>
                  <Link
                    to="/mis-propiedades/nueva"
                    className="text-ink-soft transition hover:text-terracotta"
                  >
                    Publicar propiedad
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Institucional</h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Los datos de cada propiedad son provistos por quien la publica. Verificá la información
            antes de tomar una decisión.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            ¿Querés publicar? Creá tu cuenta y pedí la habilitación de rol inmobiliario.
          </p>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Atelier Inmobiliario · Hecho en Argentina</p>
          <p>Diseño editorial, datos claros.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
