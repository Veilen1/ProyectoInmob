import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState, LoadingBar } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { PropertyCard, PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorMessage, isCanceledError } from '../lib/apiError.js';

export const FavoritesPage = () => {
  useDocumentTitle('Tus favoritos');
  const { favorites, count, clearFavorites } = useFavorites();
  const ids = useMemo(() => favorites.join(','), [favorites]);
  const [data, setData] = useState({ status: 'idle', items: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(
    async (signal) => {
      if (!ids) {
        setData({ status: 'idle', items: [], error: '' });
        return;
      }
      setData((prev) => ({ ...prev, status: 'loading', error: '' }));
      try {
        const result = await propertyService.list({ ids, limit: 50, sort: '-createdAt' }, { signal });
        setData({ status: 'success', items: result.items || [], error: '' });
      } catch (error) {
        if (isCanceledError(error)) return;
        setData({
          status: 'error',
          items: [],
          error: getErrorMessage(error, 'No pudimos cargar tus favoritos.'),
        });
      }
    },
    [ids]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load, reloadKey]);

  if (count === 0) {
    return (
      <div className="container-page py-14">
        <p className="eyebrow">Tu selección</p>
        <h1 className="display-title mt-2 text-4xl text-ink sm:text-5xl">Tus favoritos</h1>
        <div className="mt-10">
          <EmptyState
            icon={Icons.Heart}
            title="Todavía no guardaste propiedades"
            description="Tocá el corazón en cualquier aviso para armar tu lista. Se guarda en este navegador."
            actionLabel="Explorar propiedades"
            actionTo="/propiedades"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-14">
      <p className="eyebrow">Tu selección</p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display-title text-4xl text-ink sm:text-5xl">Tus favoritos</h1>
          <p role="status" className="mt-3 text-sm text-ink-soft">
            {count} {count === 1 ? 'propiedad guardada' : 'propiedades guardadas'} · Se guardan en
            este navegador.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearFavorites}>
          Limpiar lista
        </Button>
      </div>

      <div className="mt-8">
        {data.status === 'loading' || data.status === 'idle' ? (
          <div aria-busy="true">
            <LoadingBar label="Cargando tus favoritos…" className="mb-5" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: Math.min(count, 3) }).map((_, index) => (
                <PropertyCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : data.status === 'error' ? (
          <ErrorState
            title="No pudimos cargar tus favoritos"
            description={data.error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Icons.Heart}
            title="Las propiedades que guardaste ya no están publicadas"
            description="Puede que hayan sido vendidas, alquiladas o dadas de baja. Podés limpiar la lista y seguir explorando."
            actionLabel="Limpiar favoritos"
            onAction={clearFavorites}
            secondaryLabel="Explorar propiedades"
            secondaryTo="/propiedades"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((property, index) => (
              <PropertyCard key={property._id} property={property} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;
