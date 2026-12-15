import { useId } from 'react';

const CONTROL_CLASSES =
  'w-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-soft/60 transition focus:border-terracotta focus:outline-none focus:ring-4 focus:ring-terracotta/15 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10 disabled:cursor-not-allowed disabled:opacity-60';

const LABEL_CLASSES =
  'block text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft';

export const Field = ({ label, htmlFor, hint, error, optional, className = '', children }) => (
  <div className={`space-y-1.5 ${className}`.trim()}>
    {label ? (
      <label htmlFor={htmlFor} className={LABEL_CLASSES}>
        {label}
        {optional ? (
          <span className="ml-1.5 font-normal normal-case tracking-normal">(opcional)</span>
        ) : null}
      </label>
    ) : null}
    {children}
    {hint && htmlFor ? (
      <p id={`${htmlFor}-hint`} className="text-xs leading-relaxed text-ink-soft">
        {hint}
      </p>
    ) : null}
    {error && htmlFor ? (
      <p
        id={`${htmlFor}-error`}
        role="alert"
        className="text-xs font-medium leading-relaxed text-danger"
      >
        {error}
      </p>
    ) : null}
  </div>
);

export const Input = ({
  id,
  label,
  hint,
  error,
  optional,
  className = '',
  containerClassName = '',
  ...props
}) => {
  const autoId = useId();
  const inputId = id || autoId;
  const describedBy = [hint ? `${inputId}-hint` : null, error ? `${inputId}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      optional={optional}
      className={containerClassName}
    >
      <input
        id={inputId}
        className={`${CONTROL_CLASSES} ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      />
    </Field>
  );
};

export const Select = ({
  id,
  label,
  hint,
  error,
  optional,
  className = '',
  containerClassName = '',
  children,
  ...props
}) => {
  const autoId = useId();
  const selectId = id || autoId;
  const describedBy = [hint ? `${selectId}-hint` : null, error ? `${selectId}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <Field
      label={label}
      htmlFor={selectId}
      hint={hint}
      error={error}
      optional={optional}
      className={containerClassName}
    >
      <select
        id={selectId}
        className={`${CONTROL_CLASSES} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%235A534B%22 stroke-width=%222%22><path d=%22m4 6 4 4 4-4%22/></svg>')] bg-[length:16px_16px] bg-[right_0.9rem_center] bg-no-repeat pr-10 ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
};

export const Textarea = ({
  id,
  label,
  hint,
  error,
  optional,
  className = '',
  containerClassName = '',
  ...props
}) => {
  const autoId = useId();
  const textareaId = id || autoId;
  const describedBy = [hint ? `${textareaId}-hint` : null, error ? `${textareaId}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <Field
      label={label}
      htmlFor={textareaId}
      hint={hint}
      error={error}
      optional={optional}
      className={containerClassName}
    >
      <textarea
        id={textareaId}
        className={`${CONTROL_CLASSES} min-h-32 resize-y ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      />
    </Field>
  );
};

export default Field;
