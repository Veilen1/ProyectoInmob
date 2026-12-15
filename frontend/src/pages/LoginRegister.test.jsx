import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import LoginPage, { safeNextPath } from './LoginPage.jsx';
import RegisterPage from './RegisterPage.jsx';
import { renderWithProviders } from '../test/testUtils.jsx';
import { TOKEN_KEY } from '../lib/constants.js';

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

import authService from '../services/authService.js';

const renderAuthPage = (element, initialEntries = ['/login']) =>
  renderWithProviders(
    <Routes>
      <Route path="/login" element={element} />
      <Route path="/registro" element={element} />
      <Route path="/" element={<p>Inicio de prueba</p>} />
      <Route path="/propiedades" element={<p>Catálogo de prueba</p>} />
    </Routes>,
    { initialEntries }
  );

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('valida campos vacíos sin llamar a la API', async () => {
    const user = userEvent.setup();
    renderAuthPage(<LoginPage />);
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByText('Ingresá tu email.')).toBeInTheDocument();
    expect(screen.getByText('Ingresá tu contraseña.')).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('inicia sesión, guarda el token y navega al destino', async () => {
    authService.login.mockResolvedValue({
      token: 'jwt-de-prueba',
      user: { id: 'u1', username: 'sofia_agente', email: 'sofia@atelier.test', role: 'inmobiliario' },
    });
    const user = userEvent.setup();
    renderAuthPage(<LoginPage />, ['/login?next=%2Fpropiedades']);

    await user.type(screen.getByLabelText('Email'), ' sofia@atelier.test ');
    await user.type(screen.getByLabelText('Contraseña'), 'Agente1234!');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'sofia@atelier.test',
        password: 'Agente1234!',
      });
    });
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-de-prueba');
    expect(await screen.findByText('Catálogo de prueba')).toBeInTheDocument();
  });

  it('muestra un mensaje claro ante credenciales incorrectas', async () => {
    authService.login.mockRejectedValue({ response: { status: 401, data: { error: 'x' } } });
    const user = userEvent.setup();
    renderAuthPage(<LoginPage />);

    await user.type(screen.getByLabelText('Email'), 'nadie@atelier.test');
    await user.type(screen.getByLabelText('Contraseña'), 'Incorrecta123');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText('No pudimos iniciar sesión. Revisá tu email y tu contraseña.')
    ).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('permite mostrar/ocultar la contraseña y usar cuentas demo', async () => {
    const user = userEvent.setup();
    renderAuthPage(<LoginPage />);
    const password = screen.getByLabelText('Contraseña');
    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(password).toHaveAttribute('type', 'password');
  });

  it('safeNextPath evita redirecciones abiertas', () => {
    expect(safeNextPath('/propiedades')).toBe('/propiedades');
    expect(safeNextPath('https://malicioso.example')).toBe('/');
    expect(safeNextPath('//malicioso.example')).toBe('/');
    expect(safeNextPath(null)).toBe('/');
  });
});

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('valida los datos en cliente antes de enviar', async () => {
    const user = userEvent.setup();
    renderAuthPage(<RegisterPage />, ['/registro']);
    await user.type(screen.getByLabelText('Nombre de usuario'), 'ab');
    await user.type(screen.getByLabelText('Email'), 'mal-email');
    await user.type(screen.getByLabelText('Contraseña'), '123');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText('Elegí un nombre de usuario de al menos 3 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('Ingresá un email válido.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña debe tener al menos 8 caracteres.')).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('registra, inicia sesión automáticamente y navega', async () => {
    authService.register.mockResolvedValue({
      message: 'ok',
      user: { id: 'u2', username: 'nueva_persona', email: 'nueva@atelier.test', role: 'invitado' },
    });
    authService.login.mockResolvedValue({
      token: 'token-nuevo',
      user: { id: 'u2', username: 'nueva_persona', email: 'nueva@atelier.test', role: 'invitado' },
    });
    const user = userEvent.setup();
    renderAuthPage(<RegisterPage />, ['/registro']);

    await user.type(screen.getByLabelText('Nombre de usuario'), 'nueva_persona');
    await user.type(screen.getByLabelText('Email'), 'nueva@atelier.test');
    await user.type(screen.getByLabelText('Contraseña'), 'Password123');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        username: 'nueva_persona',
        email: 'nueva@atelier.test',
        password: 'Password123',
      });
    });
    expect(authService.login).toHaveBeenCalledWith({
      email: 'nueva@atelier.test',
      password: 'Password123',
    });
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-nuevo');
    expect(await screen.findByText('Inicio de prueba')).toBeInTheDocument();
  });

  it('muestra mensaje específico si el email ya está registrado', async () => {
    authService.register.mockRejectedValue({
      response: { status: 400, data: { error: 'El email ya está registrado', code: 'VALIDATION_ERROR' } },
    });
    const user = userEvent.setup();
    renderAuthPage(<RegisterPage />, ['/registro']);

    await user.type(screen.getByLabelText('Nombre de usuario'), 'alguien');
    await user.type(screen.getByLabelText('Email'), 'sofia@atelier.test');
    await user.type(screen.getByLabelText('Contraseña'), 'Password123');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText('Ese email ya tiene una cuenta. Probá iniciar sesión.')
    ).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
