import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge.jsx';
import { Icons } from '../ui/Icons.jsx';
import { PropertyImage } from './PropertyImage.jsx';
import { FavoriteButton } from './FavoriteButton.jsx';
import {
  buildSpecs,
  formatPrice,
  formatRelativeDate,
} from '../../lib/format.js';
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS } from '../../lib/constants.js';

export const PropertyCard = ({ property, index = 0, eager = false }) => {
  const operationLabel = OPERATION_LABELS[property.operation] || 'Venta';
  const specs = buildSpecs(property);
  const detailUrl = `/propiedades/${property._id}`;

  return (
    <article
      data-testid="property-card"
      className="group reveal relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgb(28_25_23_/_0.08)]"
      style={{ animationDelay: `${Math.min(index, 7) * 60}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
        <Link
          to={detailUrl}
          tabIndex={-1}
          aria-label={`Ver detalle de ${property.title}`}
          className="block h-full w-full"
        >
          <PropertyImage
            src={property.images?.[0]}
            alt={property.title}
            width={800}
            eager={eager}
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
            className="transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant={property.operation === 'alquiler' ? 'olive' : 'terracotta'}>
            {operationLabel}
          </Badge>
          {property.featured ? <Badge variant="gold">Destacado</Badge> : null}
        </div>
        <div className="absolute right-3 top-3">
          <FavoriteButton property={property} size="sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow flex items-center gap-1.5">
          <Icons.MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta" />
          <span className="truncate">{property.location}</span>
        </p>
        <h3 className="mt-2 font-display text-xl leading-snug text-ink">
          <Link
            to={detailUrl}
            className="decoration-terracotta/50 decoration-2 underline-offset-4 transition group-hover:underline"
          >
            {property.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-xs text-ink-soft">
          {PROPERTY_TYPE_LABELS[property.propertyType] || 'Propiedad'}
        </p>
        <p className="mt-2 text-sm text-ink-soft">{specs.join(' · ')}</p>

        <div className="mt-auto pt-5">
          <p className="flex flex-wrap items-baseline gap-x-1 font-display text-2xl tabular tracking-tight text-ink">
            <span className="whitespace-nowrap">{formatPrice(property.price, property.currency)}</span>
            {property.operation === 'alquiler' ? (
              <span className="whitespace-nowrap font-sans text-xs font-medium tracking-normal text-ink-soft">
                / mes
              </span>
            ) : null}
          </p>
          <div className="mt-1.5 flex items-end justify-between gap-3">
            {property.expenses > 0 ? (
              <p className="text-xs text-ink-soft">
                + {formatPrice(property.expenses, property.currency)} expensas
              </p>
            ) : (
              <span aria-hidden="true" />
            )}
            <span className="shrink-0 text-right text-[11px] text-ink-soft">
              {formatRelativeDate(property.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export const PropertyCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-line bg-surface">
    <div className="skeleton aspect-[4/3] w-full" />
    <div className="space-y-3 p-5">
      <div className="skeleton h-3 w-1/3 rounded" />
      <div className="skeleton h-6 w-4/5 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="flex items-end justify-between pt-3">
        <div className="skeleton h-7 w-2/5 rounded" />
        <div className="skeleton h-3 w-1/4 rounded" />
      </div>
    </div>
  </div>
);

export default PropertyCard;
