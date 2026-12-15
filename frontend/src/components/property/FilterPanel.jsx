import { Input, Select } from '../ui/Field.jsx';
import { AMENITIES, OPERATIONS, PROPERTY_TYPES, CURRENCIES } from '../../lib/constants.js';

const digitsOnly = (value) => String(value || '').replace(/\D/g, '').slice(0, 10);

const COUNT_OPTIONS = [
  { value: '', label: 'Cualquiera' },
  { value: '1', label: '1 o más' },
  { value: '2', label: '2 o más' },
  { value: '3', label: '3 o más' },
  { value: '4', label: '4 o más' },
  { value: '5', label: '5 o más' },
];

/**
 * Panel de filtros controlado: el estado vive en la URL (searchParams).
 * La página debouncea las peticiones a la API para no consultar en cada tecla.
 */
export const FilterPanel = ({ filters, onChange, idPrefix = 'filtros' }) => {
  const toggleAmenity = (value) => {
    const current = filters.amenities || [];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    onChange({ amenities: next });
  };

  return (
    <div className="space-y-6">
      <Input
        id={`${idPrefix}-busqueda`}
        label="Buscar"
        type="search"
        placeholder="Barrio, dirección o título"
        value={filters.search || ''}
        maxLength={100}
        onChange={(event) => onChange({ search: event.target.value })}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          id={`${idPrefix}-operacion`}
          label="Operación"
          value={filters.operation}
          onChange={(event) => onChange({ operation: event.target.value })}
        >
          <option value="">Comprar o alquilar</option>
          {OPERATIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          id={`${idPrefix}-tipo`}
          label="Tipo de propiedad"
          value={filters.propertyType}
          onChange={(event) => onChange({ propertyType: event.target.value })}
        >
          <option value="">Todos los tipos</option>
          {PROPERTY_TYPES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
          Precio
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <Input
            id={`${idPrefix}-precio-min`}
            label="Mínimo"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={filters.minPrice || ''}
            onChange={(event) => onChange({ minPrice: digitsOnly(event.target.value) })}
          />
          <Input
            id={`${idPrefix}-precio-max`}
            label="Máximo"
            type="text"
            inputMode="numeric"
            placeholder="Sin límite"
            value={filters.maxPrice || ''}
            onChange={(event) => onChange({ maxPrice: digitsOnly(event.target.value) })}
          />
        </div>
        <Select
          id={`${idPrefix}-moneda`}
          label="Moneda"
          containerClassName="mt-4"
          value={filters.currency}
          onChange={(event) => onChange({ currency: event.target.value })}
        >
          <option value="">Cualquiera</option>
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {currency === 'ARS' ? 'Pesos argentinos (ARS)' : 'Dólares (USD)'}
            </option>
          ))}
        </Select>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          id={`${idPrefix}-dormitorios`}
          label="Dormitorios"
          value={filters.bedrooms}
          onChange={(event) => onChange({ bedrooms: event.target.value })}
        >
          {COUNT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          id={`${idPrefix}-banos`}
          label="Baños"
          value={filters.bathrooms}
          onChange={(event) => onChange({ bathrooms: event.target.value })}
        >
          {COUNT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
          Comodidades
        </legend>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {AMENITIES.map((amenity) => {
            const checked = (filters.amenities || []).includes(amenity.value);
            return (
              <label
                key={amenity.value}
                className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-sm text-ink transition hover:bg-paper-2/60"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAmenity(amenity.value)}
                  className="h-4 w-4 rounded border-line accent-terracotta"
                />
                {amenity.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg text-sm font-medium text-ink">
        <input
          type="checkbox"
          checked={Boolean(filters.featured)}
          onChange={(event) => onChange({ featured: event.target.checked })}
          className="h-4 w-4 rounded border-line accent-terracotta"
        />
        Solo propiedades destacadas
      </label>
    </div>
  );
};

export default FilterPanel;
