import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export const NotFoundPage = () => {
  useDocumentTitle('Página no encontrada');

  return (
    <div className="container-page flex flex-col items-center py-20 text-center">
      <div className="relative mb-8 flex h-40 w-40 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-gold/40" aria-hidden="true" />
        <span className="absolute inset-4 rounded-full border border-line" aria-hidden="true" />
        <span className="seal-rotate absolute inset-0" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <defs>
              <path id="notfound-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
            </defs>
            <text className="fill-ink-soft text-[8px] font-semibold uppercase tracking-[0.22em]">
              <textPath href="#notfound-circle">Atelier Inmobiliario · 404 ·</textPath>
            </text>
          </svg>
        </span>
        <span className="font-display text-5xl italic text-terracotta">404</span>
      </div>
      <p className="eyebrow">Error 404</p>
      <h1 className="display-title mt-3 text-4xl text-ink sm:text-5xl">Esta página se mudó.</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
        Revisá la dirección o volvé al catálogo para seguir buscando tu próxima dirección.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonClasses('primary', 'lg')}>
          Ir al inicio
        </Link>
        <Link to="/propiedades" className={buttonClasses('secondary', 'lg')}>
          Ver propiedades
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
