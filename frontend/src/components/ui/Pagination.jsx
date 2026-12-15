import { Icons } from './Icons.jsx';
import { Button } from './Button.jsx';

export const Pagination = ({ page, totalPages, onChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const end = Math.min(totalPages, start + 2);
  for (let current = Math.max(1, start); current <= end; current += 1) pages.push(current);

  return (
    <nav aria-label="Paginación de propiedades" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
      >
        <Icons.ChevronLeft className="h-4 w-4" />
        Anterior
      </Button>
      <div className="flex items-center gap-1">
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Página ${item}`}
            className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition ${
              item === page
                ? 'bg-ink text-paper'
                : 'text-ink-soft hover:bg-paper-2 hover:text-ink'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Página siguiente"
      >
        Siguiente
        <Icons.ChevronRight className="h-4 w-4" />
      </Button>
      <p className="w-full text-center text-xs text-ink-soft sm:ml-3 sm:w-auto">
        Página {page} de {totalPages}
      </p>
    </nav>
  );
};

export default Pagination;
