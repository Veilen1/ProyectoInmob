import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Select } from '../components/ui/Field.jsx';
import { Dialog } from '../components/ui/Dialog.jsx';
import { EmptyState, ErrorState, LoadingBar } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { PropertyCard, PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import { FilterPanel } from '../components/property/FilterPanel.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorMessage, isCanceledError } from '../lib/apiError.js';
import { SORT_OPTIONS } from '../lib/constants.js';
import {
  buildActiveChips,
  buildResultsHeading,
  countActiveFilters,
  filtersFromSearchParams,
  filtersToSearchParams,
  pageFromSearchParams,
  toApiParams,
} from '../lib/propertyFilters.js';

const PAGE_SIZE = 9;

export const PropertiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();
  const filters = useMemo(() => filtersFromSearchParams(queryString), [queryString]);
  const page = useMemo(() => pageFromSearchParams(queryString), [queryString]);
  const apiParams = useMemo(
    () => toApiParams(filters, { page, limit: PAGE_SIZE }),
    [filters, page]
  );
  const debouncedParams = useDebouncedValue(apiParams, 300);
  const isPending = debouncedParams !== apiParams;
  const heading = buildResultsHeading(filters);
  useDocumentTitle(heading);

  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const resultsRef = useRef(null);

  const activeCount = countActiveFilters(filters);
  const chips = buildActiveChips(filters);

  const updateFilters = useCallback(
    (patch) => {
      setSearchParams(
        (previous) => {
          const current = filtersFromSearchParams(previous);
          const next = { ...current, ...patch };
          return filtersToSearchParams(next, 1);
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const goToPage = useCallback(
    (nextPage) => {
      setSearchParams(filtersToSearchParams(filters, nextPage));
      if (resultsRef.current?.scrollIntoView) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [filters, setSearchParams]
  );

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMessage('');

    propertyService
      .list(debouncedParams, { signal: controller.signal })
      .then((result) => {
        setData({
          items: result.items || [],
          total: result.total || 0,
          page: result.page || debouncedParams.page || 1,
          totalPages: result.totalPages || 1,
        });
        setStatus('success');
      })
      .catch((error) => {
        if (isCanceledError(error)) return;
        setErrorMessage(getErrorMessage(error, 'No pudimos cargar las propiedades.'));
        setStatus('error');
      });

    return () => controller.abort();
  }, [debouncedParams, reloadKey]);

  const isLoadingResults = status === 'loading' || isPending;
  const countLabel = isLoadingResults
    ? 'Buscando propiedades…'
    : status === 'error'
      ? 'No pudimos cargar los resultados'
      : `${data.total} ${data.total === 1 ? 'propiedad encontrada' : 'propiedades encontradas'}`;

  const handleClear = () => {
    clearFilters();
  };

  return (
    <div className="pb-16">
      <section className="border-b border-line bg-paper-2/35 py-9">
        <div className="container-page">
          <p className="eyebrow">Catálogo</p>
          <div className="mt-2 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="display-title text-4xl text-ink sm:text-5xl">{heading}</h1>
              <p role="status" aria-live="polite" className="mt-3 text-sm text-ink-soft">
                {countLabel}
              </p>
            </div>
            <div className="hidden w-56 lg:block">
              <Select
                id="orden-desktop"
                label="Ordenar por"
                value={filters.sort}
                onChange={(event) => updateFilters({ sort: event.target.value })}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-8 grid items-start gap-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          aria-label="Filtros de búsqueda"
          className="sticky top-24 hidden rounded-2xl border border-line bg-surface p-5 lg:block"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl text-ink">Filtros</h2>
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
              >
                Limpiar filtros
              </button>
            ) : null}
          </div>
          <FilterPanel filters={filters} onChange={updateFilters} idPrefix="desktop" />
        </aside>

        <div
          ref={resultsRef}
          id="resultados"
          aria-busy={isLoadingResults}
          className="min-w-0 scroll-mt-24"
        >
          {isPending ? (
            <LoadingBar label="Actualizando resultados…" className="mb-5" />
          ) : null}
          <div className="mb-5 flex items-center gap-3 lg:hidden">
            <Button variant="secondary" onClick={() => setSheetOpen(true)} className="shrink-0">
              <Icons.Sliders className="h-4 w-4" />
              Filtros{activeCount > 0 ? ` (${activeCount})` : ''}
            </Button>
            <div className="min-w-0 flex-1">
              <label htmlFor="orden-mobile" className="sr-only">
                Ordenar por
              </label>
              <select
                id="orden-mobile"
                value={filters.sort}
                onChange={(event) => updateFilters({ sort: event.target.value })}
                className="min-h-11 w-full rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink focus:border-terracotta focus:outline-none focus:ring-4 focus:ring-terracotta/15"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chips.length > 0 ? (
            <div className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filtros activos">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => updateFilters(chip.patch)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-terracotta hover:text-terracotta"
                  aria-label={`Quitar filtro ${chip.label}`}
                >
                  {chip.label}
                  <Icons.X className="h-3.5 w-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="px-2 py-1 text-xs font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
              >
                Limpiar todo
              </button>
            </div>
          ) : null}

          {status === 'loading' ? (
            <div role="status" aria-live="polite" aria-busy="true">
              <span className="sr-only">Cargando propiedades…</span>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <PropertyCardSkeleton key={index} />
                ))}
              </div>
            </div>
          ) : status === 'error' ? (
            <ErrorState
              title="No pudimos cargar las propiedades"
              description={errorMessage}
              onRetry={() => setReloadKey((key) => key + 1)}
            />
          ) : data.items.length === 0 ? (
            activeCount > 0 ? (
              <EmptyState
                icon={Icons.Search}
                title="No encontramos propiedades con esos filtros"
                description="Probá ampliar el rango de precio, cambiar la zona o quitar alguna comodidad."
                actionLabel="Limpiar filtros"
                onAction={handleClear}
              />
            ) : (
              <EmptyState
                icon={Icons.Home}
                title="Todavía no hay propiedades publicadas"
                description="Cuando se publique la primera propiedad, la vas a encontrar acá."
                actionLabel="Publicar propiedad"
                actionTo="/mis-propiedades/nueva"
              />
            )
          ) : (
            <>
              <div
                className={`grid gap-6 transition-opacity duration-200 md:grid-cols-2 xl:grid-cols-3 ${
                  isPending ? 'pointer-events-none opacity-55' : ''
                }`}
              >
                {data.items.map((property, index) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    index={index}
                    eager={index < 3}
                  />
                ))}
              </div>
              <Pagination page={data.page} totalPages={data.totalPages} onChange={goToPage} />
            </>
          )}
        </div>
      </div>

      <Dialog
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filtros"
        description="Ajustá la búsqueda y mirá los resultados al instante."
        placement="bottom"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={clearFilters}>
              Limpiar filtros
            </Button>
            <Button onClick={() => setSheetOpen(false)}>
              {isLoadingResults
                ? 'Ver propiedades'
                : `Ver ${data.total} ${data.total === 1 ? 'propiedad' : 'propiedades'}`}
            </Button>
          </>
        }
      >
        <FilterPanel filters={filters} onChange={updateFilters} idPrefix="mobile" />
      </Dialog>
    </div>
  );
};

export default PropertiesPage;
