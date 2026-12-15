import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses } from '../components/ui/Button.jsx';
import { Input, Select } from '../components/ui/Field.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { EmptyState, ErrorState, LoadingBar } from '../components/ui/Feedback.jsx';
import { PropertyCard, PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import { PropertyImage } from '../components/property/PropertyImage.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorMessage } from '../lib/apiError.js';
import {
  EXPLORE_TYPES,
  NEIGHBORHOODS,
  OPERATIONS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  CURRENCIES,
} from '../lib/constants.js';
import { DEFAULT_FILTERS, filtersToSearchParams } from '../lib/propertyFilters.js';
import { formatPrice } from '../lib/format.js';

const TYPE_ICONS = {
  casa: Icons.Home,
  departamento: Icons.Building,
  ph: Icons.Building,
  terreno: Icons.MapPin,
  oficina: Icons.Building,
};

const HeroVisual = ({ property, loading }) => {
  if (loading) {
    return (
      <div className="relative mx-auto hidden min-h-[520px] w-full max-w-lg lg:block">
        <div className="skeleton absolute right-0 top-4 aspect-[4/5] w-[76%] rounded-[28px]" />
        <div className="skeleton absolute bottom-10 left-0 aspect-[4/3] w-[46%] rounded-2xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="relative mx-auto hidden min-h-[520px] w-full max-w-lg lg:block">
        <div className="paper-lines absolute right-0 top-4 flex aspect-[4/5] w-[76%] flex-col items-center justify-center rounded-[28px] border border-line bg-paper-2 p-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 text-gold">
            <Icons.Home className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-3xl text-ink">Un catálogo curado.</p>
          <p className="mt-2 max-w-xs text-sm text-ink-soft">
            Cada propiedad, con su ficha clara y su contacto directo.
          </p>
        </div>
        <div className="absolute bottom-12 left-0 aspect-[4/3] w-[46%] rounded-2xl border border-line bg-surface p-5 shadow-lg">
          <p className="eyebrow">Atelier</p>
          <p className="mt-2 font-display text-2xl text-terracotta">Buenos Aires</p>
        </div>
      </div>
    );
  }

  const secondaryImage = property.images?.[1] || property.images?.[0];

  return (
    <div className="relative mx-auto hidden min-h-[540px] w-full max-w-lg lg:block">
      <div className="absolute right-0 top-2 aspect-[4/5] w-[78%] rotate-[1.5deg] overflow-hidden rounded-[28px] border border-line bg-paper-2 shadow-[0_30px_60px_rgb(28_25_23_/_0.16)]">
        <PropertyImage
          src={property.images?.[0]}
          alt={property.title}
          width={900}
          eager
          sizes="440px"
        />
      </div>
      {secondaryImage ? (
        <div className="absolute bottom-14 left-0 aspect-[4/3] w-[50%] -rotate-2 overflow-hidden rounded-2xl border-[5px] border-paper bg-paper-2 shadow-[0_18px_40px_rgb(28_25_23_/_0.16)]">
          <PropertyImage src={secondaryImage} alt="" width={600} sizes="260px" />
        </div>
      ) : null}

      <div className="absolute left-[4%] top-6 flex h-28 w-28 items-center justify-center rounded-full border border-gold/60 bg-paper shadow-[0_10px_30px_rgb(28_25_23_/_0.12)]">
        <svg viewBox="0 0 100 100" className="seal-rotate absolute inset-0 h-full w-full">
          <defs>
            <path
              id="seal-circle"
              d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0"
            />
          </defs>
          <text className="fill-ink-soft text-[8.2px] font-semibold uppercase tracking-[0.22em]">
            <textPath href="#seal-circle">
              Atelier Inmobiliario · Buenos Aires ·
            </textPath>
          </text>
        </svg>
        <svg viewBox="0 0 32 32" className="h-8 w-8 text-terracotta" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M7 25V14a9 9 0 0 1 18 0v11" />
          <path d="M16 11v14" />
        </svg>
      </div>

      <Link
        to={`/propiedades/${property._id}`}
        className="absolute -bottom-2 right-0 z-10 block max-w-[270px] rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_40px_rgb(28_25_23_/_0.14)] transition hover:-translate-y-0.5"
      >
        <p className="eyebrow">Ficha destacada</p>
        <p className="mt-1.5 line-clamp-2 font-display text-lg leading-snug text-ink">
          {property.title}
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-display text-lg tabular text-terracotta">
            {formatPrice(property.price, property.currency)}
          </span>
          <Icons.ArrowRight className="h-4 w-4 text-ink-soft" />
        </div>
      </Link>
    </div>
  );
};

export const HomePage = () => {
  const navigate = useNavigate();
  useDocumentTitle(null);

  const [form, setForm] = useState({
    operation: 'venta',
    search: '',
    propertyType: '',
    currency: 'USD',
    maxPrice: '',
  });
  const [state, setState] = useState({ status: 'loading', items: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  const loadFeatured = useCallback(async () => {
    setState({ status: 'loading', items: [], error: '' });
    try {
      const featured = await propertyService.list({ featured: 'true', limit: 3, sort: '-createdAt' });
      let items = featured.items || [];
      if (items.length < 3) {
        const latest = await propertyService.list({ limit: 3, sort: '-createdAt' });
        const seen = new Set(items.map((item) => item._id));
        for (const item of latest.items || []) {
          if (items.length >= 3) break;
          if (!seen.has(item._id)) {
            items.push(item);
            seen.add(item._id);
          }
        }
      }
      setState({ status: 'success', items: items.slice(0, 3), error: '' });
    } catch (error) {
      setState({
        status: 'error',
        items: [],
        error: getErrorMessage(error, 'No pudimos cargar la selección de propiedades.'),
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadFeatured();
    };
    run();
    return () => {
      active = false;
    };
  }, [loadFeatured, reloadKey]);

  const heroProperty = state.status === 'success' ? state.items[0] : null;

  const quickLinks = useMemo(
    () =>
      NEIGHBORHOODS.slice(0, 5).map((barrio) => ({
        label: barrio,
        to: `/propiedades?busqueda=${encodeURIComponent(barrio)}`,
      })),
    []
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = filtersToSearchParams(
      {
        ...DEFAULT_FILTERS,
        operation: form.operation,
        search: form.search.trim(),
        propertyType: form.propertyType,
        currency: form.currency,
        maxPrice: form.maxPrice.replace(/\D/g, ''),
      },
      1
    );
    const query = params.toString();
    navigate(query ? `/propiedades?${query}` : '/propiedades');
  };

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-16">
          <div className="reveal">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-soft">
              <span className="h-px w-8 bg-terracotta" aria-hidden="true" />
              Inmobiliaria boutique · Buenos Aires
            </p>
            <h1 className="display-title mt-5 text-[clamp(2.75rem,6.4vw,4.75rem)] text-ink">
              Tu próxima <em className="italic text-terracotta">dirección</em> empieza acá.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Casas, departamentos y espacios de trabajo en venta y alquiler. Fichas claras,
              contacto directo y una selección pensada para decidir con calma.
            </p>

            <form
              onSubmit={handleSubmit}
              aria-label="Buscar propiedades"
              className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-[0_18px_50px_rgb(28_25_23_/_0.09)]"
            >
              <div
                role="group"
                aria-label="Operación"
                className="inline-flex rounded-full bg-paper-2 p-1"
              >
                {OPERATIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={form.operation === option.value}
                    onClick={() => setForm((prev) => ({ ...prev, operation: option.value }))}
                    className={`min-h-10 rounded-full px-5 text-sm font-semibold transition ${
                      form.operation === option.value
                        ? 'bg-ink text-paper shadow-sm'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    {option.searchLabel}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Input
                  id="home-ubicacion"
                  label="Ubicación o barrio"
                  type="search"
                  placeholder="Palermo, Belgrano, Pilar…"
                  value={form.search}
                  maxLength={100}
                  onChange={(event) => setForm((prev) => ({ ...prev, search: event.target.value }))}
                />
                <Select
                  id="home-tipo"
                  label="Tipo de propiedad"
                  value={form.propertyType}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, propertyType: event.target.value }))
                  }
                >
                  <option value="">Todos los tipos</option>
                  {PROPERTY_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
                <Select
                  id="home-moneda"
                  label="Moneda"
                  value={form.currency}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, currency: event.target.value }))
                  }
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency === 'ARS' ? 'Pesos (ARS)' : 'Dólares (USD)'}
                    </option>
                  ))}
                </Select>
                <Input
                  id="home-precio-max"
                  label="Precio máximo"
                  optional
                  type="text"
                  inputMode="numeric"
                  placeholder="Sin límite"
                  value={form.maxPrice}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      maxPrice: event.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                />
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full">
                <Icons.Search className="h-4 w-4" />
                Buscar propiedades
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-soft">
              <span className="font-semibold uppercase tracking-[0.12em]">Barrios:</span>
              {quickLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="rounded-full px-2 py-1 transition hover:bg-paper-2 hover:text-terracotta"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <HeroVisual property={heroProperty} loading={state.status === 'loading'} />
        </div>
      </section>

      <section className="container-page" aria-labelledby="seleccion-semana">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Catálogo curado</p>
            <h2 id="seleccion-semana" className="display-title mt-2 text-4xl text-ink sm:text-5xl">
              Selección de la semana
            </h2>
          </div>
          <Link to="/propiedades" className={buttonClasses('ghost', 'md', 'self-start sm:self-auto')}>
            Ver todas las propiedades
            <Icons.ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {state.status === 'loading' ? (
          <div aria-busy="true">
            <LoadingBar label="Cargando selección de la semana…" className="mb-5" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <PropertyCardSkeleton />
              <PropertyCardSkeleton />
              <PropertyCardSkeleton />
            </div>
          </div>
        ) : state.status === 'error' ? (
          <ErrorState
            title="No pudimos cargar la selección"
            description={state.error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : state.items.length === 0 ? (
          <EmptyState
            icon={Icons.Home}
            title="Todavía no hay propiedades publicadas"
            description="Cuando se publique la primera propiedad, va a aparecer acá. Si sos inmobiliaria o administrás el catálogo, podés cargarla ahora."
            actionLabel="Publicar propiedad"
            actionTo="/mis-propiedades/nueva"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.items.map((property, index) => (
              <PropertyCard key={property._id} property={property} index={index} eager={index === 0} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-20 border-y border-line bg-surface/65 py-16" aria-labelledby="explorar-tipo">
        <div className="container-page">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Encontrá lo tuyo</p>
              <h2 id="explorar-tipo" className="display-title mt-2 text-4xl text-ink">
                Explorá por tipo
              </h2>
            </div>
            <Link
              to="/propiedades"
              className="text-sm font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
            >
              Ver todo el catálogo
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {EXPLORE_TYPES.map((type, index) => {
              const Icon = TYPE_ICONS[type] || Icons.Home;
              return (
                <Link
                  key={type}
                  to={`/propiedades?tipo=${type}`}
                  className="group relative flex flex-col justify-between gap-8 rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-terracotta/40 hover:shadow-[0_10px_28px_rgb(28_25_23_/_0.07)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-paper-2 text-terracotta transition group-hover:bg-terracotta group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-2xl text-ink">
                      {PROPERTY_TYPE_LABELS[type]}
                    </span>
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                      Ver disponibles
                    </span>
                  </span>
                  <span className="absolute right-5 top-5 font-display text-sm tabular text-gold">
                    0{index + 1}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page mt-20" aria-labelledby="barrios-explorar">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Mapa afectivo</p>
            <h2 id="barrios-explorar" className="display-title mt-2 text-4xl text-ink sm:text-5xl">
              Barrios para explorar
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
              De la energía de Palermo a la calma de Pilar. Elegí una zona y mirá qué propiedades
              hay disponibles hoy.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {NEIGHBORHOODS.map((barrio) => (
              <Link
                key={barrio}
                to={`/propiedades?busqueda=${encodeURIComponent(barrio)}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition hover:border-terracotta hover:text-terracotta"
              >
                {barrio}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-20" aria-labelledby="cta-publicar">
        <div className="relative overflow-hidden rounded-[28px] bg-ink px-7 py-12 text-paper sm:px-12 lg:px-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-16 font-display text-[16rem] italic leading-none text-paper/[0.05]"
          >
            A
          </span>
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.5fr_auto]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-paper/60">
                Para inmobiliarias y particulares
              </p>
              <h2 id="cta-publicar" className="display-title mt-3 text-3xl text-paper sm:text-4xl">
                ¿Tenés una propiedad para publicar?
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-paper/75">
                Creá tu cuenta, cargá las fotos y publicá una ficha clara. Las cuentas nuevas se
                crean como visitante; para publicar, un administrador habilita tu rol inmobiliario.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link to="/mis-propiedades/nueva" className={buttonClasses('primary', 'lg')}>
                Publicar propiedad
                <Icons.ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/registro"
                className={buttonClasses('ghost', 'lg', 'border border-paper/25 text-paper hover:bg-paper/10')}
              >
                Crear cuenta
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
