import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, buttonClasses } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/Dialog.jsx';
import { EmptyState, ErrorState, LoadingBar, Skeleton } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { PropertyImage } from '../components/property/PropertyImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorMessage } from '../lib/apiError.js';
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS } from '../lib/constants.js';
import { buildSpecs, formatPrice, formatRelativeDate } from '../lib/format.js';

const DashboardSkeleton = () => (
  <div className="space-y-4" aria-label="Cargando propiedades">
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 sm:flex-row"
      >
        <Skeleton className="aspect-[4/3] w-full rounded-xl sm:w-52" />
        <div className="flex-1 space-y-3 py-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-7 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

export const DashboardPage = () => {
  useDocumentTitle('Mis propiedades');
  const { user, canPublish } = useAuth();
  const { toast } = useToast();

  const [state, setState] = useState({ status: 'loading', items: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'loading', error: '' }));
    try {
      const result = await propertyService.getMine();
      setState({ status: 'success', items: result.items || [], error: '' });
    } catch (error) {
      setState({
        status: 'error',
        items: [],
        error: getErrorMessage(error, 'No pudimos cargar tus propiedades.'),
      });
    }
  }, []);

  useEffect(() => {
    if (!canPublish) return;
    load();
  }, [canPublish, load, reloadKey]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await propertyService.remove(deleteTarget._id);
      toast(`Eliminaste “${deleteTarget.title}”.`);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item._id !== deleteTarget._id),
      }));
      setDeleteTarget(null);
    } catch (error) {
      toast(getErrorMessage(error, 'No pudimos eliminar la propiedad.'), { variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  if (!user) return null;

  if (!canPublish) {
    return (
      <div className="container-page py-14">
        <p className="eyebrow">Panel de gestión</p>
        <h1 className="display-title mt-2 text-4xl text-ink sm:text-5xl">Mis propiedades</h1>
        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-paper-2 text-terracotta">
            <Icons.Lock className="h-6 w-6" />
          </span>
          <h2 className="font-display text-2xl text-ink">
            Tu cuenta todavía no tiene permiso para publicar
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            Tu cuenta es de tipo Visitante: podés explorar el catálogo, guardar favoritos y
            consultar propiedades. Si trabajás en una inmobiliaria, pedile al equipo de Atelier que
            habilite tu rol como Inmobiliaria.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/propiedades" className={buttonClasses('primary', 'md')}>
              Explorar propiedades
            </Link>
            <Link to="/favoritos" className={buttonClasses('secondary', 'md')}>
              Ver mis favoritos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Panel de gestión</p>
          <h1 className="display-title mt-2 text-4xl text-ink sm:text-5xl">Mis propiedades</h1>
          <p role="status" className="mt-3 text-sm text-ink-soft">
            {state.status === 'success'
              ? `${state.items.length} ${state.items.length === 1 ? 'propiedad publicada' : 'propiedades publicadas'}`
              : 'Cargando tus publicaciones…'}
          </p>
        </div>
        <Link to="/mis-propiedades/nueva" className={buttonClasses('primary', 'md', 'self-start sm:self-auto')}>
          <Icons.Plus className="h-4 w-4" />
          Publicar propiedad
        </Link>
      </div>

      <div className="mt-8">
        {state.status === 'loading' ? (
          <div aria-busy="true">
            <LoadingBar label="Cargando tus publicaciones…" className="mb-5" />
            <DashboardSkeleton />
          </div>
        ) : state.status === 'error' ? (
          <ErrorState
            title="No pudimos cargar tus propiedades"
            description={state.error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : state.items.length === 0 ? (
          <EmptyState
            icon={Icons.Home}
            title="Todavía no publicaste ninguna propiedad"
            description="Lo que publiques aparece acá para editarlo o eliminarlo. Cargá fotos, precio y una buena descripción para empezar."
            actionLabel="Publicar mi primera propiedad"
            actionTo="/mis-propiedades/nueva"
          />
        ) : (
          <ul className="space-y-4">
            {state.items.map((property) => (
              <li
                key={property._id}
                className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 transition hover:shadow-[0_8px_26px_rgb(28_25_23_/_0.06)] sm:flex-row"
              >
                <Link
                  to={`/propiedades/${property._id}`}
                  className="block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-paper-2 sm:w-52"
                  aria-label={`Ver publicación ${property.title}`}
                >
                  <PropertyImage src={property.images?.[0]} alt={property.title} width={500} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={property.operation === 'alquiler' ? 'olive' : 'terracotta'}>
                      {OPERATION_LABELS[property.operation] || 'Venta'}
                    </Badge>
                    <Badge variant="neutral">
                      {PROPERTY_TYPE_LABELS[property.propertyType] || 'Propiedad'}
                    </Badge>
                    {property.featured ? <Badge variant="gold">Destacado</Badge> : null}
                  </div>
                  <h2 className="mt-2 font-display text-2xl leading-snug text-ink">
                    <Link
                      to={`/propiedades/${property._id}`}
                      className="decoration-terracotta/50 underline-offset-4 hover:underline"
                    >
                      {property.title}
                    </Link>
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                    <Icons.MapPin className="h-4 w-4 shrink-0 text-terracotta" />
                    {property.location}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">{buildSpecs(property).join(' · ')}</p>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-4">
                    <div>
                      <p className="font-display text-2xl tabular text-ink">
                        {formatPrice(property.price, property.currency)}
                        {property.operation === 'alquiler' ? (
                          <span className="ml-1 font-sans text-xs font-medium text-ink-soft">/ mes</span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        {formatRelativeDate(property.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/propiedades/${property._id}`}
                        className={buttonClasses('ghost', 'sm', 'border border-line')}
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/mis-propiedades/${property._id}/editar`}
                        className={buttonClasses('secondary', 'sm')}
                      >
                        <Icons.Pencil className="h-4 w-4" />
                        Editar
                      </Link>
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(property)}>
                        <Icons.Trash className="h-4 w-4" />
                        Eliminar
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        title="¿Eliminar esta propiedad?"
        description={
          deleteTarget
            ? `¿Eliminar “${deleteTarget.title}”? Se borra del catálogo y no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar propiedad"
        loading={deleting}
      />
    </div>
  );
};

export default DashboardPage;
