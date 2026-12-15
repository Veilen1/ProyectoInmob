import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Icons } from '../components/ui/Icons.jsx';

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: 'border-success/40 bg-surface text-ink',
  error: 'border-danger/40 bg-surface text-ink',
  info: 'border-line bg-surface text-ink',
};

const VARIANT_ICON = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-terracotta',
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (title, { description = '', variant = 'success', duration = 4500 } = {}) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [...current.slice(-3), { id, title, description, variant }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((item) => {
          const Icon = item.variant === 'error' ? Icons.AlertCircle : Icons.Check;
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-[0_8px_30px_rgb(28_25_23_/_0.12)] animate-toast-in ${
                VARIANT_STYLES[item.variant] || VARIANT_STYLES.info
              }`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${VARIANT_ICON[item.variant] || ''}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-sm leading-snug text-ink-soft">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-md p-1 text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                aria-label="Cerrar notificación"
              >
                <Icons.X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
};

export default ToastContext;
