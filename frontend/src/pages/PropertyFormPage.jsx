import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, buttonClasses } from '../components/ui/Button.jsx';
import { Input, Select, Textarea } from '../components/ui/Field.jsx';
import {
  EmptyState,
  ErrorState,
  InlineNotice,
  LoadingOverlay,
  LoadingScreen,
} from '../components/ui/Feedback.jsx';
import { Icons } from '../components/ui/Icons.jsx';
import { ImageUploader } from '../components/property/ImageUploader.jsx';
import { PropertyImage } from '../components/property/PropertyImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { propertyService } from '../services/propertyService.js';
import { getErrorDetails, getErrorMessage, isNotFoundError } from '../lib/apiError.js';
import {
  AMENITIES,
  CURRENCIES,
  OPERATION_LABELS,
  OPERATIONS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
} from '../lib/constants.js';
import { buildSpecs, formatPrice } from '../lib/format.js';
import {
  STEP_FIELDS,
  STEP_LABELS,
  clearDraft,
  emptyPropertyForm,
  firstStepWithErrors,
  loadDraft,
  propertyToForm,
  saveDraft,
  toPropertyPayload,
  validatePropertyForm,
} from '../lib/propertyForm.js';

const FIELD_LABELS = {
  operation: 'Operación',
  propertyType: 'Tipo de propiedad',
  title: 'Título',
  location: 'Ubicación',
  address: 'Dirección',
  whatsapp: 'WhatsApp',
  currency: 'Moneda',
  price: 'Precio',
  expenses: 'Expensas',
  bedrooms: 'Dormitorios',
  bathrooms: 'Baños',
  parking: 'Cocheras',
  area: 'Superficie',
  amenities: 'Comodidades',
  featured: 'Destacada',
  images: 'Fotos',
  description: 'Descripción',
};

const FIELD_IDS = {
  title: 'property-title',
  location: 'property-location',
  address: 'property-address',
  whatsapp: 'property-whatsapp',
  currency: 'property-currency',
  price: 'property-price',
  expenses: 'property-expenses',
  bedrooms: 'property-bedrooms',
  bathrooms: 'property-bathrooms',
  parking: 'property-parking',
  area: 'property-area',
  description: 'property-description',
};

const NoPublishPermission = () => (
  <div className="container-page py-14">
    <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-8 text-center">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-paper-2 text-terracotta">
        <Icons.Lock className="h-6 w-6" />
      </span>
      <h1 className="font-display text-3xl text-ink">Tu cuenta todavía no puede publicar</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
        Para publicar propiedades necesitás un rol Inmobiliaria o Administración. Si trabajás en
        una inmobiliaria, pedile al equipo de Atelier que habilite tu cuenta. Mientras tanto podés
        explorar el catálogo y guardar favoritos.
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

const toNumber = (value) => {
  const normalized = Number(String(value ?? '').replace(',', '.'));
  return Number.isFinite(normalized) ? normalized : 0;
};

export const PropertyFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, canPublish } = useAuth();
  const { toast } = useToast();

  useDocumentTitle(isEdit ? 'Editar propiedad' : 'Publicar propiedad');

  const initialDraft = useMemo(() => (isEdit ? null : loadDraft()), [isEdit]);
  const [form, setForm] = useState(() => initialDraft || emptyPropertyForm());
  const [draftRestored, setDraftRestored] = useState(() => Boolean(initialDraft));
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadState, setLoadState] = useState({
    status: isEdit ? 'loading' : 'ready',
    error: '',
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isEdit || !canPublish) return undefined;
    let active = true;
    setLoadState({ status: 'loading', error: '' });

    propertyService
      .getById(id)
      .then((property) => {
        if (!active) return;
        if (user.role !== 'admin' && property.user?._id !== user.id) {
          setLoadState({ status: 'forbidden', error: '' });
          return;
        }
        setForm(propertyToForm(property));
        setLoadState({ status: 'ready', error: '' });
      })
      .catch((error) => {
        if (!active) return;
        if (isNotFoundError(error)) setLoadState({ status: 'notfound', error: '' });
        else {
          setLoadState({
            status: 'error',
            error: getErrorMessage(error, 'No pudimos cargar la propiedad.'),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, isEdit, canPublish, user, reloadKey]);

  useEffect(() => {
    if (isEdit || !canPublish) return undefined;
    const timer = setTimeout(() => {
      if (saveDraft(form)) setDraftSavedAt(Date.now());
    }, 600);
    return () => clearTimeout(timer);
  }, [form, isEdit, canPublish]);

  const focusFirstInvalid = () => {
    setTimeout(() => {
      if (typeof document === 'undefined') return;
      const element = document.querySelector('[aria-invalid="true"]');
      if (element && typeof element.focus === 'function') element.focus();
    }, 0);
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setServerError('');
  };

  const toggleAmenity = (value) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(value)
        ? prev.amenities.filter((item) => item !== value)
        : [...prev.amenities, value],
    }));
  };

  const validateStep = (targetStep) => {
    const result = validatePropertyForm(form);
    const stepErrors = {};
    for (const field of STEP_FIELDS[targetStep]) {
      if (result.errors[field]) stepErrors[field] = result.errors[field];
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      focusFirstInvalid();
      return false;
    }
    setErrors({});
    return true;
  };

  const goNext = () => {
    if (validateStep(step)) setStep((current) => Math.min(3, current + 1));
  };

  const goBack = () => {
    setErrors({});
    setStep((current) => Math.max(1, current - 1));
  };

  const goToStep = (target) => {
    if (target === step) return;
    if (target < step) {
      setErrors({});
      setStep(target);
      return;
    }
    if (target === step + 1 && validateStep(step)) setStep(target);
  };

  const jumpToErrorField = (field) => {
    const targetStep = firstStepWithErrors({ [field]: errors[field] });
    setStep(targetStep);
    setTimeout(() => {
      const element =
        document.getElementById(FIELD_IDS[field]) ||
        (field === 'images' ? document.getElementById('property-images-url') : null);
      if (element && typeof element.focus === 'function') element.focus();
    }, 0);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    const result = validatePropertyForm(form);
    if (!result.success) {
      setErrors(result.errors);
      setStep(firstStepWithErrors(result.errors));
      focusFirstInvalid();
      return;
    }

    setErrors({});
    setSubmitting(true);
    const payload = toPropertyPayload(result.data);

    try {
      if (isEdit) {
        const updated = await propertyService.update(id, payload);
        toast('Guardamos los cambios.');
        navigate(`/propiedades/${updated._id}`);
      } else {
        const created = await propertyService.create(payload);
        clearDraft();
        toast(`Publicaste “${created.title}”.`);
        navigate(`/propiedades/${created._id}`);
      }
    } catch (error) {
      const details = getErrorDetails(error);
      if (Object.keys(details).length > 0) {
        setErrors(details);
        setStep(firstStepWithErrors(details));
      }
      setServerError(
        getErrorMessage(
          error,
          isEdit ? 'No pudimos guardar los cambios.' : 'No pudimos publicar la propiedad.'
        )
      );
      setSubmitting(false);
    }
  };

  if (!user || !canPublish) return <NoPublishPermission />;

  if (isEdit) {
    if (loadState.status === 'loading') {
      return (
        <LoadingScreen
          label="Cargando propiedad…"
          hint="Estamos trayendo los datos de la publicación para que puedas editarla."
        />
      );
    }
    if (loadState.status === 'forbidden') {
      return (
        <div className="container-page py-16">
          <EmptyState
            icon={Icons.Lock}
            title="No podés editar esta propiedad"
            description="Solo quien publicó la propiedad o un administrador puede modificarla."
            actionLabel="Volver a mis propiedades"
            actionTo="/mis-propiedades"
          />
        </div>
      );
    }
    if (loadState.status === 'notfound') {
      return (
        <div className="container-page py-16">
          <EmptyState
            icon={Icons.Home}
            title="Propiedad no encontrada"
            description="Puede que haya sido eliminada o que el enlace ya no sea válido."
            actionLabel="Volver a mis propiedades"
            actionTo="/mis-propiedades"
          />
        </div>
      );
    }
    if (loadState.status === 'error') {
      return (
        <div className="container-page py-16">
          <ErrorState
            title="No pudimos cargar la propiedad"
            description={loadState.error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        </div>
      );
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  const previewProperty = {
    operation: form.operation,
    propertyType: form.propertyType,
    currency: form.currency,
    location: form.location || 'Ubicación',
    title: form.title || 'Título de tu propiedad',
    price: toNumber(form.price),
    expenses: toNumber(form.expenses),
    bedrooms: toNumber(form.bedrooms),
    bathrooms: toNumber(form.bathrooms),
    parking: toNumber(form.parking),
    area: toNumber(form.area),
    featured: form.featured,
    images: form.images,
  };

  return (
    <div className="container-page max-w-4xl py-10">
      <p className="eyebrow">{isEdit ? 'Editar publicación' : 'Nueva publicación'}</p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display-title text-4xl text-ink sm:text-5xl">
            {isEdit ? 'Editar propiedad' : 'Publicar propiedad'}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Tres pasos simples: lo básico, las fotos y una descripción que enamore. Podés volver
            atrás cuando quieras sin perder lo que escribiste.
          </p>
        </div>
      </div>

      {draftRestored && !isEdit ? (
        <InlineNotice tone="info" className="mt-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>Restauramos el borrador que tenías guardado en este dispositivo.</span>
            <button
              type="button"
              onClick={() => {
                clearDraft();
                setForm(emptyPropertyForm());
                setDraftRestored(false);
                setErrors({});
                setStep(1);
                setDraftSavedAt(null);
                toast('Descartamos el borrador.', { variant: 'info' });
              }}
              className="shrink-0 text-left font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta"
            >
              Descartar borrador
            </button>
          </div>
        </InlineNotice>
      ) : null}

      <ol className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3" aria-label="Pasos para publicar">
        {[1, 2, 3].map((item) => {
          const isCurrent = item === step;
          const isDone = item < step;
          return (
            <li key={item} className="flex items-center gap-3 sm:flex-1">
              <button
                type="button"
                onClick={() => goToStep(item)}
                aria-current={isCurrent ? 'step' : undefined}
                disabled={item > step + 1}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isCurrent
                    ? 'border-terracotta bg-terracotta/5'
                    : 'border-line bg-surface hover:bg-paper-2/60'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isCurrent
                      ? 'bg-terracotta text-white'
                      : isDone
                        ? 'bg-olive text-white'
                        : 'bg-paper-2 text-ink-soft'
                  }`}
                >
                  {isDone ? <Icons.Check className="h-4 w-4" /> : item}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Paso {item} de 3
                  </span>
                  <span className="block truncate text-sm font-semibold text-ink">
                    {STEP_LABELS[item]}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="mt-8 space-y-8">
        {serverError ? (
          <InlineNotice tone="error">
            <p className="font-semibold">{serverError}</p>
            <p className="mt-0.5">No se borró nada de lo que cargaste. Revisá los datos e intentá de nuevo.</p>
          </InlineNotice>
        ) : null}

        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
          {step === 1 ? (
            <section aria-labelledby="step-basico" className="space-y-6">
              <div>
                <h2 id="step-basico" className="font-display text-2xl text-ink">
                  Lo básico
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Contanos qué vendés o alquilás, dónde está y a qué precio.
                </p>
              </div>

              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                  Operación
                </legend>
                <div className="mt-2 inline-flex rounded-full bg-paper-2 p-1" role="group" aria-label="Operación">
                  {OPERATIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={form.operation === option.value}
                      onClick={() => updateField('operation', option.value)}
                      className={`min-h-10 rounded-full px-5 text-sm font-semibold transition ${
                        form.operation === option.value
                          ? 'bg-ink text-paper'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {errors.operation ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-danger">
                    {errors.operation}
                  </p>
                ) : null}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="property-title"
                  containerClassName="sm:col-span-2"
                  label="Título"
                  placeholder="Ej.: Departamento luminoso en Palermo Soho"
                  value={form.title}
                  maxLength={120}
                  onChange={(event) => updateField('title', event.target.value)}
                  error={errors.title}
                />
                <Select
                  id="property-type"
                  label="Tipo de propiedad"
                  value={form.propertyType}
                  onChange={(event) => updateField('propertyType', event.target.value)}
                  error={errors.propertyType}
                >
                  {PROPERTY_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
                <Input
                  id="property-location"
                  label="Ubicación"
                  placeholder="Palermo, CABA"
                  value={form.location}
                  onChange={(event) => updateField('location', event.target.value)}
                  error={errors.location}
                />
                <Input
                  id="property-address"
                  label="Dirección"
                  optional
                  placeholder="Gorriti 4800"
                  value={form.address}
                  onChange={(event) => updateField('address', event.target.value)}
                  error={errors.address}
                />
                <Input
                  id="property-whatsapp"
                  label="WhatsApp de contacto"
                  optional
                  type="tel"
                  placeholder="+54 9 11 5555 0101"
                  hint="Se usa para el botón de consulta en la ficha."
                  value={form.whatsapp}
                  onChange={(event) => updateField('whatsapp', event.target.value)}
                  error={errors.whatsapp}
                />
                <Select
                  id="property-currency"
                  label="Moneda"
                  value={form.currency}
                  onChange={(event) => updateField('currency', event.target.value)}
                  error={errors.currency}
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency === 'ARS' ? 'Pesos argentinos (ARS)' : 'Dólares (USD)'}
                    </option>
                  ))}
                </Select>
                <Input
                  id="property-price"
                  label="Precio"
                  inputMode="decimal"
                  placeholder="150000"
                  value={form.price}
                  onChange={(event) => updateField('price', event.target.value)}
                  error={errors.price}
                />
                <Input
                  id="property-expenses"
                  label="Expensas mensuales"
                  optional
                  inputMode="decimal"
                  placeholder="0"
                  value={form.expenses}
                  onChange={(event) => updateField('expenses', event.target.value)}
                  error={errors.expenses}
                />
                <Input
                  id="property-bedrooms"
                  label="Dormitorios"
                  inputMode="numeric"
                  placeholder="0"
                  value={form.bedrooms}
                  onChange={(event) => updateField('bedrooms', event.target.value)}
                  error={errors.bedrooms}
                />
                <Input
                  id="property-bathrooms"
                  label="Baños"
                  inputMode="numeric"
                  placeholder="0"
                  value={form.bathrooms}
                  onChange={(event) => updateField('bathrooms', event.target.value)}
                  error={errors.bathrooms}
                />
                <Input
                  id="property-parking"
                  label="Cocheras"
                  optional
                  inputMode="numeric"
                  placeholder="0"
                  value={form.parking}
                  onChange={(event) => updateField('parking', event.target.value)}
                  error={errors.parking}
                />
                <Input
                  id="property-area"
                  label="Superficie (m²)"
                  optional
                  inputMode="decimal"
                  placeholder="80"
                  value={form.area}
                  onChange={(event) => updateField('area', event.target.value)}
                  error={errors.area}
                />
              </div>

              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                  Comodidades
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {AMENITIES.map((amenity) => (
                    <label
                      key={amenity.value}
                      className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm text-ink transition hover:bg-paper-2/60"
                    >
                      <input
                        type="checkbox"
                        checked={form.amenities.includes(amenity.value)}
                        onChange={() => toggleAmenity(amenity.value)}
                        className="h-4 w-4 rounded border-line accent-terracotta"
                      />
                      {amenity.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => updateField('featured', event.target.checked)}
                  className="h-4 w-4 rounded border-line accent-terracotta"
                />
                Marcar como propiedad destacada
              </label>
            </section>
          ) : null}

          {step === 2 ? (
            <section aria-labelledby="step-fotos">
              <ImageUploader
                images={form.images}
                onChange={(images) => updateField('images', images)}
                error={errors.images}
              />
            </section>
          ) : null}

          {step === 3 ? (
            <section aria-labelledby="step-descripcion" className="space-y-6">
              <div>
                <h2 id="step-descripcion" className="font-display text-2xl text-ink">
                  Descripción y vista previa
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Contá lo que hace especial a la propiedad: ambientes, luz, terminaciones y el
                  barrio.
                </p>
              </div>

              <div>
                <Textarea
                  id="property-description"
                  label="Descripción"
                  placeholder="Ej.: Dos ambientes a estrenar con balcón corrido al frente, cocina integrada y excelente ubicación…"
                  value={form.description}
                  maxLength={2000}
                  onChange={(event) => updateField('description', event.target.value)}
                  error={errors.description}
                />
                <p className="mt-1 text-right text-xs tabular text-ink-soft">
                  {form.description.length} / 2000 caracteres
                </p>
              </div>

              <div>
                <h3 className="font-display text-2xl text-ink">Vista previa</h3>
                <p className="mt-1 text-sm text-ink-soft">
                  Así se va a ver la ficha en el catálogo.
                </p>
                <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper/40">
                  <div className="grid md:grid-cols-[300px_1fr]">
                    <div className="relative aspect-[4/3] overflow-hidden bg-paper-2 md:aspect-auto md:h-full md:min-h-64">
                      {form.images[0] ? (
                        <PropertyImage
                          src={form.images[0]}
                          alt="Portada de la propiedad"
                          width={800}
                        />
                      ) : (
                        <div className="flex h-full min-h-56 w-full items-center justify-center text-ink-soft/70">
                          <Icons.Image className="h-10 w-10" />
                        </div>
                      )}
                      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <Badge variant={form.operation === 'alquiler' ? 'olive' : 'terracotta'}>
                          {OPERATION_LABELS[form.operation] || 'Venta'}
                        </Badge>
                        {form.featured ? <Badge variant="gold">Destacado</Badge> : null}
                      </div>
                    </div>
                    <div className="p-6">
                      <p className="eyebrow flex items-center gap-1.5">
                        <Icons.MapPin className="h-3.5 w-3.5 text-terracotta" />
                        {previewProperty.location}
                      </p>
                      <p className="mt-2 font-display text-2xl leading-snug text-ink">
                        {previewProperty.title}
                      </p>
                      <p className="mt-1.5 text-xs text-ink-soft">
                        {PROPERTY_TYPE_LABELS[previewProperty.propertyType] || 'Propiedad'}
                      </p>
                      <p className="mt-2 text-sm text-ink-soft">
                        {buildSpecs(previewProperty).join(' · ')}
                      </p>
                      <p className="mt-4 font-display text-2xl tabular text-ink">
                        {formatPrice(previewProperty.price, previewProperty.currency)}
                        {previewProperty.operation === 'alquiler' ? (
                          <span className="ml-1 font-sans text-xs font-medium text-ink-soft">/ mes</span>
                        ) : null}
                      </p>
                      <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                        {form.description ||
                          'Tu descripción aparecerá acá. Contá lo que hace especial a la propiedad.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {hasErrors ? (
                <InlineNotice tone="error">
                  <p className="font-semibold">Revisá estos campos antes de publicar:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    {Object.entries(errors).map(([field, message]) => (
                      <li key={field}>
                        <button
                          type="button"
                          onClick={() => jumpToErrorField(field)}
                          className="text-left underline decoration-danger/40 underline-offset-2 hover:decoration-danger"
                        >
                          {FIELD_LABELS[field] || field}: {message}
                        </button>
                      </li>
                    ))}
                  </ul>
                </InlineNotice>
              ) : null}
            </section>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {step > 1 ? (
              <Button variant="secondary" onClick={goBack} disabled={submitting}>
                <Icons.ArrowLeft className="h-4 w-4" />
                Anterior
              </Button>
            ) : (
              <Link
                to={isEdit ? `/propiedades/${id}` : '/mis-propiedades'}
                className={buttonClasses('ghost', 'md')}
              >
                Cancelar
              </Link>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {!isEdit && draftSavedAt ? (
              <span aria-live="polite" className="text-xs text-ink-soft">
                Borrador guardado en este dispositivo.
              </span>
            ) : null}
            {step < 3 ? (
              <Button key="step-next" onClick={goNext} disabled={submitting}>
                Siguiente
                <Icons.ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button key="step-submit" type="submit" size="lg" disabled={submitting}>
                {submitting
                  ? isEdit
                    ? 'Guardando…'
                    : 'Publicando…'
                  : isEdit
                    ? 'Guardar cambios'
                    : 'Publicar propiedad'}
              </Button>
            )}
          </div>
        </div>
      </form>

      <LoadingOverlay
        open={submitting}
        label={isEdit ? 'Guardando cambios…' : 'Publicando propiedad…'}
        hint="Estamos guardando la publicación. Esto puede tardar unos segundos."
      />
    </div>
  );
};

export default PropertyFormPage;
