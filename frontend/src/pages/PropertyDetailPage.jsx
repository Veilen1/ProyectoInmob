import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, buttonClasses } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/Dialog.jsx';
import { EmptyState, ErrorState, LoadingBar, Skeleton } from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { FavoriteButton } from '../components/property/FavoriteButton.jsx';
import { PropertyCard } from '../components/property/PropertyCard.jsx';
import { PropertyGallery } from '../components/property/PropertyGallery.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorMessage, isNotFoundError } from '../lib/apiError.js';
import {
  AMENITY_LABELS,
  OPERATION_LABELS,
  PROPERTY_TYPE_LABELS,
} from '../lib/constants.js';
import {
  buildSpecs,
  formatArea,
  formatPrice,
  formatRelativeDate,
  getInitials,
} from '../lib/format.js';
import { buildMapsUrl, buildWhatsAppUrl } from '../lib/whatsapp.js';

const DetailSkeleton = () => (
  <div className="container-page py-8" aria-busy="true">
    <LoadingBar label="Cargando propiedad…" className="mb-6" />
    <Skeleton className="h-4 w-56" />
    <Skeleton className="mt-6 h-10 w-3/4 max-w-2xl" />
    <Skeleton className="mt-3 h-4 w-64" />
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
        <div className="flex gap-2">
          <Skeleton className="h-16 w-24 rounded-lg" />
          <Skeleton className="h-16 w-24 rounded-lg" />
          <Skeleton className="h-16 w-24 rounded-lg" />
        </div>
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  </div>
);

export const PropertyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [property, setProperty] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [similar, setSimilar] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useDocumentTitle(property ? property.title : 'Propiedad');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setErrorMessage('');
    setNotFound(false);
    setProperty(null);
    setSimilar([]);

    propertyService
      .getById(id)
      .then((data) => {
        if (!active) return;
        setProperty(data);
        setStatus('success');
      })
      .catch((error) => {
        if (!active) return;
        if (isNotFoundError(error)) {
          setNotFound(true);
        } else {
          setErrorMessage(getErrorMessage(error, 'No pudimos cargar la propiedad.'));
        }
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    if (!property) return undefined;
    let active = true;
    propertyService
      .list({
        operation: property.operation,
        propertyType: property.propertyType,
        limit: 4,
        sort: '-createdAt',
      })
      .then((result) => {
        if (!active) return;
        setSimilar((result.items || []).filter((item) => item._id !== property._id).slice(0, 3));
      })
      .catch(() => {
        // Las similares son un extra: si fallan no rompemos la ficha.
      });
    return () => {
      active = false;
    };
  }, [property]);

  const canManage = useMemo(() => {
    if (!user || !property) return false;
    return user.role === 'admin' || property.user?._id === user.id;
  }, [user, property]);

  const handleDelete = useCallback(async () => {
    if (!property) return;
    setDeleting(true);
    try {
      await propertyService.remove(property._id);
      toast(`Eliminaste “${property.title}”.`);
      navigate('/mis-propiedades');
    } catch (error) {
      toast(getErrorMessage(error, 'No pudimos eliminar la propiedad.'), { variant: 'error' });
      setDeleting(false);
      setConfirmOpen(false);
    }
  }, [navigate, property, toast]);

  if (status === 'loading') return <DetailSkeleton />;

  if (status === 'error' && notFound) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={Icons.Home}
          title="Esta propiedad ya no está publicada"
          description="Puede que haya sido vendida, alquilada o dada de baja. Te invitamos a explorar otras opciones del catálogo."
          actionLabel="Ver propiedades"
          actionTo="/propiedades"
          secondaryLabel="Ir al inicio"
          secondaryTo="/"
        />
      </div>
    );
  }

  if (status === 'error' || !property) {
    return (
      <div className="container-page py-20">
        <ErrorState
          title="No pudimos cargar la propiedad"
          description={errorMessage}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    );
  }

  const operationLabel = OPERATION_LABELS[property.operation] || 'Venta';
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] || 'Propiedad';
  const waUrl = buildWhatsAppUrl(property.whatsapp, {
    title: property.title,
    url: typeof window !== 'undefined' ? window.location.href : '',
  });
  const mapsUrl = buildMapsUrl({ address: property.address, location: property.location });
  const ownerName = property.user?.username || 'Anunciante';

  const stats = [
    { label: 'Tipo', value: typeLabel, Icon: Icons.Building },
    { label: 'Operación', value: operationLabel, Icon: Icons.Home },
  ];
  if (property.bedrooms > 0) {
    stats.push({ label: 'Dormitorios', value: String(property.bedrooms), Icon: Icons.Bed });
  }
  if (property.bathrooms > 0) {
    stats.push({ label: 'Baños', value: String(property.bathrooms), Icon: Icons.Bath });
  }
  if (property.parking > 0) {
    stats.push({ label: 'Cocheras', value: String(property.parking), Icon: Icons.Car });
  }
  if (property.area > 0) {
    stats.push({ label: 'Superficie', value: formatArea(property.area), Icon: Icons.Ruler });
  }

  return (
    <div className="pb-28 lg:pb-16">
      <div className="container-page py-8">
        <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
          <Link to="/" className="transition hover:text-terracotta">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/propiedades" className="transition hover:text-terracotta">
            Propiedades
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="max-w-[220px] truncate text-ink sm:max-w-md">
            {property.title}
          </span>
        </nav>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={property.operation === 'alquiler' ? 'olive' : 'terracotta'}>
              {operationLabel}
            </Badge>
            <Badge variant="neutral">{typeLabel}</Badge>
            {property.featured ? <Badge variant="gold">Destacado</Badge> : null}
          </div>
          <h1 className="display-title mt-4 max-w-4xl text-4xl text-ink sm:text-5xl">
            {property.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Icons.MapPin className="h-4 w-4 text-terracotta" />
              {property.location}
              {property.address ? ` · ${property.address}` : ''}
            </span>
            <span>{formatRelativeDate(property.createdAt)}</span>
          </div>
        </header>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-10">
            <PropertyGallery images={property.images} title={property.title} />

            <section aria-labelledby="ficha-tecnica">
              <h2 id="ficha-tecnica" className="font-display text-2xl text-ink">
                Ficha técnica
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {stats.map(({ label, value, Icon }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-line bg-surface px-4 py-4"
                  >
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                      <Icon className="h-4 w-4 text-terracotta" />
                      {label}
                    </dt>
                    <dd className="mt-1.5 font-display text-xl text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-ink-soft">
                {buildSpecs(property).join(' · ')}
              </p>
            </section>

            <section aria-labelledby="descripcion">
              <h2 id="descripcion" className="font-display text-2xl text-ink">
                Sobre esta propiedad
              </h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink-soft">
                {property.description}
              </p>
            </section>

            {property.amenities?.length > 0 ? (
              <section aria-labelledby="comodidades">
                <h2 id="comodidades" className="font-display text-2xl text-ink">
                  Comodidades
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink"
                    >
                      <Icons.Check className="h-4 w-4 text-olive" />
                      {AMENITY_LABELS[amenity] || amenity}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="ubicacion">
              <h2 id="ubicacion" className="font-display text-2xl text-ink">
                Ubicación
              </h2>
              <p className="mt-3 text-base text-ink-soft">
                {[property.address, property.location].filter(Boolean).join(', ')}
              </p>
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
                >
                  <Icons.MapPin className="h-4 w-4" />
                  Ver en Google Maps
                </a>
              ) : null}
              <p className="mt-2 text-xs text-ink-soft">
                La ubicación es referencial y la provee quien publica el aviso.
              </p>
            </section>

            <section
              aria-labelledby="anunciante"
              className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-olive text-sm font-semibold text-white">
                {getInitials(ownerName)}
              </span>
              <div>
                <p id="anunciante" className="eyebrow">
                  Publicado por
                </p>
                <p className="mt-1 font-semibold text-ink">{ownerName}</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Anunciante en Atelier Inmobiliario · {formatRelativeDate(property.createdAt)}
                </p>
              </div>
            </section>
          </div>

          <aside
            aria-label="Precio y contacto"
            className="space-y-4 lg:sticky lg:top-24"
          >
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_12px_36px_rgb(28_25_23_/_0.07)]">
              <p className="eyebrow">Precio</p>
              <p className="mt-1 font-display text-4xl tabular tracking-tight text-ink">
                {formatPrice(property.price, property.currency)}
                {property.operation === 'alquiler' ? (
                  <span className="ml-1.5 font-sans text-sm font-medium tracking-normal text-ink-soft">
                    / mes
                  </span>
                ) : null}
              </p>
              {property.expenses > 0 ? (
                <p className="mt-1.5 text-sm text-ink-soft">
                  + {formatPrice(property.expenses, property.currency)} expensas
                </p>
              ) : null}

              <div className="my-5 h-px bg-line" />

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses('primary', 'lg', 'w-full')}
                >
                  <Icons.MessageCircle className="h-5 w-5" />
                  Consultar por WhatsApp
                </a>
              ) : (
                <p className="rounded-xl border border-line bg-paper-2/50 px-4 py-3 text-xs leading-relaxed text-ink-soft">
                  Este aviso no tiene un teléfono de contacto disponible.
                </p>
              )}

              <FavoriteButton property={property} showLabel className="mt-3" />

              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                Te responde quien publicó este aviso. Verificá los datos antes de avanzar.
              </p>

              {canManage ? (
                <div className="mt-5 border-t border-line pt-5">
                  <p className="eyebrow mb-3">Administrar publicación</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/mis-propiedades/${property._id}/editar`}
                      className={buttonClasses('secondary', 'md')}
                    >
                      <Icons.Pencil className="h-4 w-4" />
                      Editar
                    </Link>
                    <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                      <Icons.Trash className="h-4 w-4" />
                      Eliminar
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        {similar.length > 0 ? (
          <section aria-labelledby="similares" className="mt-16 border-t border-line pt-12">
            <p className="eyebrow">Seguí explorando</p>
            <h2 id="similares" className="display-title mt-2 text-3xl text-ink sm:text-4xl">
              Propiedades similares
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((item, index) => (
                <PropertyCard key={item._id} property={item} index={index} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl tabular leading-none text-ink">
              {formatPrice(property.price, property.currency)}
            </p>
            <p className="mt-1 truncate text-[11px] text-ink-soft">
              {property.operation === 'alquiler' ? 'por mes · ' : ''}
              {property.location}
            </p>
          </div>
          <FavoriteButton property={property} size="md" />
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('primary', 'sm', 'shrink-0')}
            >
              <Icons.MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar esta propiedad?"
        description={`¿Eliminar “${property.title}”? Se borra del catálogo y no se puede deshacer.`}
        confirmLabel="Eliminar propiedad"
        loading={deleting}
      />
    </div>
  );
};

export default PropertyDetailPage;
