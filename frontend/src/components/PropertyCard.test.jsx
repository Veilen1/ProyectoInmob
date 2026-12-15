import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PropertyCard } from './property/PropertyCard.jsx';
import { renderWithProviders, sampleProperty } from '../test/testUtils.jsx';
import { FAVORITES_KEY } from '../lib/constants.js';

describe('PropertyCard', () => {
  it('muestra la información principal y enlaza al detalle', () => {
    const property = sampleProperty();
    renderWithProviders(<PropertyCard property={property} />);

    const card = screen.getByTestId('property-card');
    expect(within(card).getByRole('heading', { name: property.title })).toBeInTheDocument();
    expect(within(card).getByText('Palermo, CABA')).toBeInTheDocument();
    expect(within(card).getByText('Venta')).toBeInTheDocument();
    expect(within(card).getByText('Destacado')).toBeInTheDocument();
    expect(within(card).getByText('USD 245.000')).toBeInTheDocument();
    expect(within(card).getByText('2 dorm. · 2 baños · 1 cochera · 78 m²')).toBeInTheDocument();

    const links = within(card).getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href') === `/propiedades/${property._id}`)).toBe(true);
  });

  it('muestra expensas y precio mensual en alquileres', () => {
    const property = sampleProperty({
      _id: '507f1f77bcf86cd799439012',
      operation: 'alquiler',
      currency: 'ARS',
      price: 780000,
      expenses: 95000,
      featured: false,
      title: 'Monoambiente en Villa Crespo',
      propertyType: 'departamento',
    });
    renderWithProviders(<PropertyCard property={property} />);

    expect(screen.getByText('Alquiler')).toBeInTheDocument();
    expect(screen.getByText('$ 780.000')).toBeInTheDocument();
    expect(screen.getByText('/ mes')).toBeInTheDocument();
    expect(screen.getByText('+ $ 95.000 expensas')).toBeInTheDocument();
    expect(screen.queryByText('Destacado')).not.toBeInTheDocument();
  });

  it('permite guardar y quitar de favoritos con persistencia en localStorage', async () => {
    const user = userEvent.setup();
    const property = sampleProperty();
    renderWithProviders(<PropertyCard property={property} />);

    const button = screen.getByRole('button', {
      name: `Guardar “${property.title}” en favoritos`,
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY))).toEqual([property._id]);
    expect(await screen.findByText(`Guardamos “${property.title}” en favoritos.`)).toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY))).toEqual([]);
  });

  it('usa un fallback accesible cuando la propiedad no tiene imágenes', () => {
    renderWithProviders(<PropertyCard property={sampleProperty({ images: [] })} />);
    expect(screen.getByRole('img', { name: /Departamento luminoso en Palermo Soho/ })).toBeInTheDocument();
  });
});
