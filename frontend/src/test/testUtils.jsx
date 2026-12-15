import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';

export const AppProviders = ({ children, initialEntries = ['/'] }) => (
  <ToastProvider>
    <AuthProvider>
      <FavoritesProvider>
        <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
      </FavoritesProvider>
    </AuthProvider>
  </ToastProvider>
);

export const renderWithProviders = (ui, { initialEntries = ['/'] } = {}) =>
  render(ui, {
    wrapper: ({ children }) => <AppProviders initialEntries={initialEntries}>{children}</AppProviders>,
  });

export const sampleProperty = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439011',
  title: 'Departamento luminoso en Palermo Soho',
  description:
    'Dos ambientes a estrenar con balcón corrido al frente y excelente ubicación cerca de Plaza Serrano.',
  operation: 'venta',
  propertyType: 'departamento',
  currency: 'USD',
  price: 245000,
  expenses: 0,
  bedrooms: 2,
  bathrooms: 2,
  parking: 1,
  area: 78,
  location: 'Palermo, CABA',
  address: 'Gorriti 4800',
  whatsapp: '+54 9 11 5555 0101',
  amenities: ['balcon', 'apto_credito'],
  featured: true,
  images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688'],
  user: { _id: '507f1f77bcf86cd799439099', username: 'sofia_agente', phone: '+54 9 11 5555 0101' },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});
