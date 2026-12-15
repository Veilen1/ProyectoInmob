import { Icons } from './Icons.jsx';
import { Button, buttonClasses } from './Button.jsx';
import { Link } from 'react-router-dom';

export const Spinner = ({ className = 'h-6 w-6', label = 'Cargando' }) => (
  <span role="status" aria-label={label} className="inline-flex">
    <span
      className={`${className} inline-block animate-spin rounded-full border-2 border-current border-r-transparent`}
      aria-hidden="true"
    />
  </span>
);

export const PageLoader = ({ label = 'Cargando…' }) => (
  <LoadingScreen label={label} compact />
);

export const LoadingScreen = ({
  label = 'Cargando…',
  hint,
  compact = false,
  className = '',
}) => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className={`flex w-full flex-col items-center justify-center px-6 text-center ${
      compact ? 'py-14' : 'min-h-[58vh] py-20'
    } ${className}`.trim()}
  >
    <span className="relative flex h-16 w-16 items-center justify-center">
      <span aria-hidden="true" className="absolute inset-0 rounded-full border border-gold/40" />
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-r-terracotta/35 border-t-terracotta"
      />
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 text-terracotta"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M7 25V14a9 9 0 0 1 18 0v11" />
        <path d="M16 11v14" />
      </svg>
    </span>
    <p className="mt-5 font-display text-2xl text-ink">{label}</p>
    {hint ? <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-soft">{hint}</p> : null}
    <span
      aria-hidden="true"
      className="mt-5 block h-0.5 w-36 overflow-hidden rounded-full bg-line"
    >
      <span className="loading-bar-fill block h-full w-1/2 rounded-full bg-terracotta" />
    </span>
  </div>
);

export const LoadingBar = ({ label = 'Cargando…', className = '' }) => (
  <div
    role="status"
    aria-live="polite"
    className={`flex items-center gap-3 text-xs font-medium text-ink-soft ${className}`.trim()}
  >
    <span
      aria-hidden="true"
      className="relative h-1 flex-1 overflow-hidden rounded-full bg-line/80"
    >
      <span className="loading-bar-fill absolute inset-y-0 left-0 w-1/2 rounded-full bg-terracotta" />
    </span>
    <span className="shrink-0">{label}</span>
  </div>
);

export const LoadingOverlay = ({ open, label = 'Cargando…', hint }) => {
  if (!open) return null;
  return (
    <div
      role="status"
      aria-live="assertive"
      aria-busy="true"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-paper/80 px-6 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-line bg-surface px-8 py-8 text-center shadow-[0_24px_60px_rgb(28_25_23_/_0.18)]">
        <span className="relative flex h-14 w-14 items-center justify-center">
          <span aria-hidden="true" className="absolute inset-0 rounded-full border border-gold/40" />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-r-terracotta/35 border-t-terracotta"
          />
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6 text-terracotta"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M7 25V14a9 9 0 0 1 18 0v11" />
            <path d="M16 11v14" />
          </svg>
        </span>
        <p className="mt-4 font-display text-2xl text-ink">{label}</p>
        {hint ? <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{hint}</p> : null}
        <span aria-hidden="true" className="mt-5 block h-0.5 w-32 overflow-hidden rounded-full bg-line">
          <span className="loading-bar-fill block h-full w-1/2 rounded-full bg-terracotta" />
        </span>
      </div>
    </div>
  );
};

export const Skeleton = ({ className = '' }) => (
  <span className={`skeleton block rounded-lg ${className}`.trim()} aria-hidden="true" />
);

export const EmptyState = ({
  icon: Icon = Icons.Search,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  secondaryLabel,
  secondaryTo,
}) => (
  <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
    <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-paper-2 text-terracotta">
      <Icon className="h-6 w-6" />
    </span>
    <h2 className="font-display text-2xl text-ink">{title}</h2>
    {description ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{description}</p> : null}
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {actionLabel && actionTo ? (
        <Link to={actionTo} className={buttonClasses('primary', 'md')}>
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction ? (
        <Button onClick={onAction}>{actionLabel}</Button>
      ) : null}
      {secondaryLabel && secondaryTo ? (
        <Link to={secondaryTo} className={buttonClasses('secondary', 'md')}>
          {secondaryLabel}
        </Link>
      ) : null}
    </div>
  </div>
);

export const ErrorState = ({
  title = 'No pudimos cargar la información',
  description = 'Revisá tu conexión e intentá de nuevo.',
  onRetry,
}) => (
  <div
    role="alert"
    className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-danger/25 bg-surface px-6 py-12 text-center"
  >
    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
      <Icons.AlertCircle className="h-6 w-6" />
    </span>
    <h2 className="font-display text-2xl text-ink">{title}</h2>
    <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{description}</p>
    {onRetry ? (
      <Button variant="secondary" className="mt-6" onClick={onRetry}>
        <Icons.RefreshCw className="h-4 w-4" />
        Reintentar
      </Button>
    ) : null}
  </div>
);

export const InlineNotice = ({ tone = 'info', children, className = '' }) => {
  const tones = {
    info: 'border-line bg-paper-2/60 text-ink-soft',
    error: 'border-danger/30 bg-danger/5 text-danger',
    success: 'border-success/30 bg-success/5 text-success',
    warning: 'border-gold/40 bg-gold/10 text-ink',
  };
  const Icon = tone === 'error' || tone === 'warning' ? Icons.AlertCircle : Icons.Check;
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
        tones[tone] || tones.info
      } ${className}`.trim()}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
};
