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
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-ink-soft">
    <Spinner className="h-8 w-8 text-terracotta" label={label} />
    <p className="text-sm">{label}</p>
  </div>
);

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
