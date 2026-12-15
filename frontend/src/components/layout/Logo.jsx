import { Link } from 'react-router-dom';

export const Logo = ({ compact = false, className = '' }) => (
  <Link
    to="/"
    aria-label="Atelier Inmobiliario — Ir al inicio"
    className={`inline-flex items-center gap-2.5 rounded-lg ${className}`.trim()}
  >
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-terracotta text-paper shadow-[0_4px_12px_rgb(180_71_42_/_0.22)]">
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M7 25V14a9 9 0 0 1 18 0v11" />
        <path d="M16 11v14" />
      </svg>
    </span>
    <span className="flex flex-col leading-none">
      <span className="font-display text-xl font-semibold tracking-tight text-ink">Atelier</span>
      {!compact ? (
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-ink-soft">
          Inmobiliario
        </span>
      ) : null}
    </span>
  </Link>
);

export default Logo;
