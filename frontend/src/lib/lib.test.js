import { describe, it, expect } from 'vitest';
import {
  buildImageSrc,
  buildSpecs,
  formatArea,
  formatPrice,
  formatRelativeDate,
  getInitials,
} from './format.js';
import { buildMapsUrl, buildWhatsAppUrl } from './whatsapp.js';
import {
  DEFAULT_FILTERS,
  buildActiveChips,
  buildResultsHeading,
  countActiveFilters,
  filtersFromSearchParams,
  filtersToSearchParams,
  pageFromSearchParams,
  toApiParams,
} from './propertyFilters.js';
import { DRAFT_KEY } from './constants.js';
import {
  clearDraft,
  emptyPropertyForm,
  firstStepWithErrors,
  loadDraft,
  propertyToForm,
  saveDraft,
  toPropertyPayload,
  validatePropertyForm,
} from './propertyForm.js';
import { getErrorDetails, getErrorMessage } from './apiError.js';
import { validateImageFile } from '../services/uploadService.js';

describe('format', () => {
  it('formatea precios en USD y ARS', () => {
    expect(formatPrice(245000, 'USD')).toBe('USD 245.000');
    expect(formatPrice(780000, 'ARS')).toBe('$ 780.000');
    expect(formatPrice(undefined, 'USD')).toBe('USD 0');
  });

  it('formatea superficies, iniciales y specs', () => {
    expect(formatArea(78)).toBe('78 m²');
    expect(getInitials('sofia agente')).toBe('SA');
    expect(getInitials('  ')).toBe('A');
    expect(
      buildSpecs({ bedrooms: 3, bathrooms: 2, parking: 1, area: 85, location: 'Palermo' })
    ).toEqual(['3 dorm.', '2 baños', '1 cochera', '85 m²']);
    expect(buildSpecs({ bedrooms: 0, bathrooms: 0, parking: 0, area: 0, location: 'Tigre' })).toEqual([
      'Tigre',
    ]);
  });

  it('calcula fechas relativas de publicación', () => {
    const now = new Date('2026-12-15T12:00:00');
    expect(formatRelativeDate('2026-12-15T08:00:00', now)).toBe('Publicado hoy');
    expect(formatRelativeDate('2026-12-14T08:00:00', now)).toBe('Publicado ayer');
    expect(formatRelativeDate('2026-12-12T08:00:00', now)).toBe('Publicado hace 3 días');
    expect(formatRelativeDate('2026-12-01T08:00:00', now)).toBe('Publicado hace 2 semanas');
    expect(formatRelativeDate('2026-10-01T08:00:00', now)).toMatch(/^Publicado el /);
    expect(formatRelativeDate('', now)).toBe('');
    expect(formatRelativeDate('no-es-fecha', now)).toBe('');
  });

  it('optimiza URLs de Unsplash y Cloudinary sin tocar otras', () => {
    const unsplash = buildImageSrc(
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80',
      800
    );
    expect(unsplash).toContain('w=800');
    const cloudinary = buildImageSrc(
      'https://res.cloudinary.com/demo/image/upload/v123/foto.jpg',
      600
    );
    expect(cloudinary).toContain('/upload/f_auto,q_auto,c_fill,w_600/');
    expect(buildImageSrc('https://example.com/foto.jpg', 400)).toBe('https://example.com/foto.jpg');
    expect(buildImageSrc('', 400)).toBe('');
  });
});

describe('whatsapp y maps', () => {
  it('arma una URL de WhatsApp con mensaje prearmado', () => {
    const url = buildWhatsAppUrl('+54 9 11 5555-0101', {
      title: 'Casa en Belgrano',
      url: 'https://atelier.test/propiedades/123',
    });
    expect(url).toContain('https://wa.me/5491155550101?text=');
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Casa en Belgrano');
    expect(decoded).toContain('https://atelier.test/propiedades/123');
    expect(buildWhatsAppUrl('', { title: 'x' })).toBeNull();
  });

  it('arma la URL de Google Maps', () => {
    expect(buildMapsUrl({ address: 'Gorriti 4800', location: 'Palermo, CABA' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Gorriti%204800%2C%20Palermo%2C%20CABA'
    );
    expect(buildMapsUrl({})).toBeNull();
  });
});

describe('propertyFilters', () => {
  it('parsea filtros válidos desde search params', () => {
    const filters = filtersFromSearchParams(
      '?busqueda=Palermo&operacion=venta&tipo=departamento&moneda=USD&precioMin=100000&precioMax=300000&dormitorios=2&banos=1&amenities=balcon,pileta,invalido&destacadas=1&orden=price&pagina=3'
    );
    expect(filters).toEqual({
      search: 'Palermo',
      operation: 'venta',
      propertyType: 'departamento',
      currency: 'USD',
      minPrice: '100000',
      maxPrice: '300000',
      bedrooms: '2',
      bathrooms: '1',
      amenities: ['balcon', 'pileta'],
      featured: true,
      sort: 'price',
    });
    expect(pageFromSearchParams('?pagina=3')).toBe(3);
    expect(pageFromSearchParams('?pagina=0')).toBe(1);
    expect(pageFromSearchParams('?pagina=abc')).toBe(1);
  });

  it('descarta valores inválidos y aplica defaults', () => {
    const filters = filtersFromSearchParams(
      '?operacion=permuta&tipo=castillo&moneda=EUR&precioMin=abc&dormitorios=-2&orden=invalido'
    );
    expect(filters).toEqual(DEFAULT_FILTERS);
  });

  it('serializa filtros a search params solo con valores activos', () => {
    const params = filtersToSearchParams(
      {
        ...DEFAULT_FILTERS,
        search: 'Belgrano',
        operation: 'alquiler',
        propertyType: 'casa',
        currency: 'USD',
        minPrice: '1000',
        maxPrice: '5000',
        bedrooms: '2',
        bathrooms: '1',
        amenities: ['pileta', 'jardin'],
        featured: true,
        sort: 'price',
      },
      2
    );
    expect(params.get('busqueda')).toBe('Belgrano');
    expect(params.get('operacion')).toBe('alquiler');
    expect(params.get('tipo')).toBe('casa');
    expect(params.get('precioMin')).toBe('1000');
    expect(params.get('amenities')).toBe('pileta,jardin');
    expect(params.get('destacadas')).toBe('1');
    expect(params.get('orden')).toBe('price');
    expect(params.get('pagina')).toBe('2');
    expect(filtersToSearchParams(DEFAULT_FILTERS, 1).toString()).toBe('');
  });

  it('cuenta filtros activos, arma chips y parámetros de API', () => {
    const filters = {
      ...DEFAULT_FILTERS,
      search: 'Palermo',
      operation: 'venta',
      minPrice: '100000',
      maxPrice: '200000',
      amenities: ['balcon', 'pileta'],
      featured: true,
    };
    expect(countActiveFilters(filters)).toBe(7);
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);

    const chips = buildActiveChips(filters);
    expect(chips.map((chip) => chip.key)).toEqual([
      'search',
      'operation',
      'price',
      'amenity-balcon',
      'amenity-pileta',
      'featured',
    ]);
    expect(chips.find((chip) => chip.key === 'price').label).toBe('Precio: USD 100.000 a USD 200.000');

    const apiParams = toApiParams(filters, { page: 2, limit: 9 });
    expect(apiParams).toEqual({
      page: 2,
      limit: 9,
      sort: '-createdAt',
      search: 'Palermo',
      operation: 'venta',
      minPrice: 100000,
      maxPrice: 200000,
      amenities: 'balcon,pileta',
      featured: 'true',
    });
  });

  it('arma un título dinámico legible', () => {
    expect(buildResultsHeading(DEFAULT_FILTERS)).toBe('Propiedades');
    expect(
      buildResultsHeading({ ...DEFAULT_FILTERS, propertyType: 'departamento', operation: 'venta' })
    ).toBe('Departamentos en venta');
    expect(
      buildResultsHeading({
        ...DEFAULT_FILTERS,
        propertyType: 'casa',
        operation: 'alquiler',
        search: 'Pilar',
      })
    ).toBe('Casas en alquiler para “Pilar”');
  });
});

describe('propertyForm', () => {
  const validForm = () => ({
    ...emptyPropertyForm(),
    title: 'Casa de prueba en Belgrano',
    description: 'Una descripción suficientemente larga para pasar la validación del formulario.',
    operation: 'venta',
    propertyType: 'casa',
    currency: 'USD',
    price: '250000',
    expenses: '',
    bedrooms: '3',
    bathrooms: '2',
    parking: '1',
    area: '120',
    location: 'Belgrano, CABA',
    address: 'Virrey del Pino 2600',
    whatsapp: '+54 9 11 5555 0101',
    amenities: ['jardin', 'parrilla'],
    images: ['https://example.com/foto.jpg'],
  });

  it('valida un formulario completo y lo convierte a payload numérico', () => {
    const result = validatePropertyForm(validForm());
    expect(result.success).toBe(true);
    expect(result.errors).toEqual({});
    const payload = toPropertyPayload(result.data);
    expect(payload.price).toBe(250000);
    expect(payload.expenses).toBe(0);
    expect(payload.bedrooms).toBe(3);
    expect(payload.parking).toBe(1);
    expect(payload.area).toBe(120);
    expect(payload.amenities).toEqual(['jardin', 'parrilla']);
    expect(payload.images).toEqual(['https://example.com/foto.jpg']);
  });

  it('detecta errores por campo y por paso', () => {
    const result = validatePropertyForm({
      ...emptyPropertyForm(),
      title: 'abc',
      description: 'corta',
      price: '',
      bedrooms: '',
      bathrooms: '',
      location: 'x',
      images: ['javascript:alert(1)'],
      whatsapp: 'letras',
    });
    expect(result.success).toBe(false);
    expect(result.errors.title).toMatch(/al menos 5/);
    expect(result.errors.description).toMatch(/al menos 20/);
    expect(result.errors.price).toMatch(/Precio/);
    expect(result.errors.images).toMatch(/URL válida/);
    expect(result.errors.whatsapp).toMatch(/WhatsApp válido/);
    expect(firstStepWithErrors(result.errors)).toBe(1);
    expect(firstStepWithErrors({ description: 'x' })).toBe(3);
    expect(firstStepWithErrors({ images: 'x' })).toBe(2);

    const tooMany = validatePropertyForm({
      ...validForm(),
      images: Array.from({ length: 11 }, (_, i) => `https://example.com/${i}.jpg`),
    });
    expect(tooMany.success).toBe(false);
    expect(tooMany.errors.images).toMatch(/hasta 10/);
  });

  it('convierte una propiedad de la API al formulario', () => {
    const form = propertyToForm({
      title: 'Casa',
      description: 'Desc',
      operation: 'alquiler',
      propertyType: 'casa',
      currency: 'ARS',
      price: 800000,
      expenses: 95000,
      bedrooms: 2,
      bathrooms: 1,
      parking: 0,
      area: 70,
      location: 'Palermo',
      address: '',
      whatsapp: '+54 9 11 5555 0101',
      amenities: ['balcon'],
      featured: true,
      images: ['https://example.com/a.jpg'],
    });
    expect(form.price).toBe('800000');
    expect(form.expenses).toBe('95000');
    expect(form.parking).toBe('');
    expect(form.area).toBe('70');
    expect(form.featured).toBe(true);
    expect(form.amenities).toEqual(['balcon']);
  });

  it('guarda, restaura y descarta borradores en localStorage', () => {
    const draft = validForm();
    expect(saveDraft(draft)).toBe(true);
    expect(localStorage.getItem(DRAFT_KEY)).toContain('Casa de prueba');
    const loaded = loadDraft();
    expect(loaded.title).toBe(draft.title);
    expect(loaded.amenities).toEqual(['jardin', 'parrilla']);
    clearDraft();
    expect(loadDraft()).toBeNull();
    localStorage.setItem(DRAFT_KEY, 'no-es-json');
    expect(loadDraft()).toBeNull();
  });
});

describe('apiError y validación de archivos', () => {
  it('extrae mensajes claros según el tipo de error', () => {
    expect(getErrorMessage({ code: 'ERR_NETWORK', isAxiosError: true })).toMatch(/conectarnos/);
    expect(getErrorMessage({ response: { status: 429 } })).toMatch(/demasiados intentos/i);
    expect(getErrorMessage({ response: { status: 400, data: { error: 'Dato inválido' } } })).toBe(
      'Dato inválido'
    );
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback');
    expect(
      getErrorDetails({
        response: {
          data: {
            details: [
              { path: 'email', message: 'Email inválido' },
              { path: 'images.0', message: 'URL inválida' },
            ],
          },
        },
      })
    ).toEqual({ email: 'Email inválido', images: 'URL inválida' });
    expect(getErrorDetails({})).toEqual({});
  });

  it('valida tipo y tamaño de imágenes antes de subirlas', () => {
    expect(validateImageFile({ name: 'foto.jpg', type: 'image/jpeg', size: 1000 })).toBeNull();
    expect(validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1000 })).toMatch(
      /JPG, PNG o WebP/
    );
    expect(
      validateImageFile({ name: 'grande.png', type: 'image/png', size: 20 * 1024 * 1024 })
    ).toMatch(/supera el límite/);
    expect(validateImageFile(null)).toMatch(/No se seleccionó/);
  });
});
