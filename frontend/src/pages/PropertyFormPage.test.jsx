import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import PropertyFormPage from './PropertyFormPage.jsx';
import { renderWithProviders } from '../test/testUtils.jsx';
import { DRAFT_KEY, TOKEN_KEY } from '../lib/constants.js';
import { emptyPropertyForm, saveDraft } from '../lib/propertyForm.js';

vi.mock('../services/authService.js', () => {
  const mock = {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    updateProfile: vi.fn(),
    logout: vi.fn(),
  };
  return { default: mock, authService: mock };
});

vi.mock('../services/propertyService.js', () => {
  const mock = {
    list: vi.fn(),
    getById: vi.fn(),
    getMine: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };
  return { default: mock, propertyService: mock };
});

vi.mock('../services/uploadService.js', async (importOriginal) => {
  const actual = await importOriginal();
  const mock = {
    getStatus: vi.fn().mockResolvedValue({ configured: false, maxBytes: 8000000 }),
    getSignature: vi.fn(),
    uploadImage: vi.fn(),
  };
  return { ...actual, uploadService: mock, default: mock };
});

import authService from '../services/authService.js';
import { propertyService } from '../services/propertyService.js';
import { uploadService } from '../services/uploadService.js';

const renderForm = () =>
  renderWithProviders(
    <Routes>
      <Route path="/mis-propiedades/nueva" element={<PropertyFormPage />} />
      <Route path="/mis-propiedades/:id/editar" element={<PropertyFormPage />} />
      <Route path="/propiedades/:id" element={<p>Detalle de la propiedad creada</p>} />
      <Route path="/mis-propiedades" element={<p>Panel de propiedades</p>} />
    </Routes>,
    { initialEntries: ['/mis-propiedades/nueva'] }
  );

describe('PropertyFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem(TOKEN_KEY, 'token-agente');
    authService.getMe.mockResolvedValue({
      id: 'u1',
      username: 'sofia_agente',
      email: 'sofia@atelier.test',
      role: 'inmobiliario',
      phone: '+54 9 11 5555 0101',
      bio: '',
    });
    uploadService.getStatus.mockResolvedValue({ configured: false, maxBytes: 8000000 });
    propertyService.create.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      title: 'Casa de prueba en Belgrano',
    });
  });

  it('bloquea el avance con errores de validación y luego permite publicar', async () => {
    const user = userEvent.setup();
    renderForm();

    expect(await screen.findByRole('heading', { name: 'Publicar propiedad' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(await screen.findByText('Ingresá un título de al menos 5 caracteres')).toBeInTheDocument();
    expect(screen.getByText('Ingresá una ubicación de al menos 3 caracteres')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Título'), 'Casa de prueba en Belgrano');
    await user.type(screen.getByLabelText('Ubicación'), 'Belgrano, CABA');
    await user.type(screen.getByLabelText('Precio'), '250000');
    await user.type(screen.getByLabelText('Dormitorios'), '3');
    await user.type(screen.getByLabelText('Baños'), '2');
    await user.type(screen.getByLabelText(/^Superficie/), '120');
    await user.selectOptions(screen.getByLabelText('Tipo de propiedad'), 'casa');
    await user.click(screen.getByLabelText('Jardín'));
    await user.click(screen.getByRole('button', { name: /Siguiente/ }));

    expect(await screen.findByText('Fotos de la propiedad')).toBeInTheDocument();

    await user.type(
      screen.getByLabelText('Agregar imagen por URL'),
      'https://example.com/fachada.jpg'
    );
    await user.click(screen.getByRole('button', { name: /Agregar URL/ }));
    expect(await screen.findByAltText('Foto 1 de la propiedad')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(
      await screen.findByRole('heading', { name: 'Descripción y vista previa' })
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText('Descripción'),
      'Casa luminosa con jardín parquizado y excelente ubicación en Belgrano.'
    );
    await user.click(screen.getByRole('button', { name: 'Publicar propiedad' }));

    await waitFor(() => {
      expect(propertyService.create).toHaveBeenCalledTimes(1);
    });
    const payload = propertyService.create.mock.calls[0][0];
    expect(payload).toMatchObject({
      title: 'Casa de prueba en Belgrano',
      operation: 'venta',
      propertyType: 'casa',
      currency: 'USD',
      price: 250000,
      bedrooms: 3,
      bathrooms: 2,
      area: 120,
      location: 'Belgrano, CABA',
      amenities: ['jardin'],
      images: ['https://example.com/fachada.jpg'],
    });
    expect(await screen.findByText('Detalle de la propiedad creada')).toBeInTheDocument();
  });

  it('muestra el estado sin permiso para usuarios invitados', async () => {
    authService.getMe.mockResolvedValue({
      id: 'u3',
      username: 'visitante_demo',
      email: 'visitante@atelier.test',
      role: 'invitado',
      phone: '',
      bio: '',
    });
    renderForm();
    expect(
      await screen.findByRole('heading', { name: 'Tu cuenta todavía no puede publicar' })
    ).toBeInTheDocument();
  });

  it('restaura un borrador guardado en localStorage', async () => {
    saveDraft({
      ...emptyPropertyForm(),
      title: 'Borrador recuperado en Palermo',
      location: 'Palermo, CABA',
      price: '199000',
      bedrooms: '2',
      bathrooms: '1',
    });
    renderForm();
    expect(await screen.findByDisplayValue('Borrador recuperado en Palermo')).toBeInTheDocument();
    expect(screen.getByText(/Restauramos el borrador/)).toBeInTheDocument();

    localStorage.removeItem(DRAFT_KEY);
  });

  it('carga una propiedad existente para edición y guarda cambios', async () => {
    propertyService.getById.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      title: 'Casa existente en Belgrano',
      description: 'Descripción original suficientemente larga para la propiedad existente.',
      operation: 'venta',
      propertyType: 'casa',
      currency: 'USD',
      price: 300000,
      expenses: 0,
      bedrooms: 3,
      bathrooms: 2,
      parking: 1,
      area: 150,
      location: 'Belgrano, CABA',
      address: '',
      whatsapp: '',
      amenities: [],
      featured: false,
      images: [],
      user: { _id: 'u1', username: 'sofia_agente', phone: '' },
    });
    propertyService.update.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      title: 'Casa existente en Belgrano actualizada',
    });

    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/mis-propiedades/:id/editar" element={<PropertyFormPage />} />
        <Route path="/propiedades/:id" element={<p>Detalle actualizado</p>} />
      </Routes>,
      { initialEntries: ['/mis-propiedades/507f1f77bcf86cd799439011/editar'] }
    );

    expect(await screen.findByRole('heading', { name: 'Editar propiedad' })).toBeInTheDocument();
    const titleInput = await screen.findByDisplayValue('Casa existente en Belgrano');
    await user.clear(titleInput);
    await user.type(titleInput, 'Casa existente en Belgrano actualizada');
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(propertyService.update).toHaveBeenCalledTimes(1));
    expect(propertyService.update.mock.calls[0][0]).toBe('507f1f77bcf86cd799439011');
    expect(propertyService.update.mock.calls[0][1].title).toBe('Casa existente en Belgrano actualizada');
    expect(await screen.findByText('Detalle actualizado')).toBeInTheDocument();
  });
});
