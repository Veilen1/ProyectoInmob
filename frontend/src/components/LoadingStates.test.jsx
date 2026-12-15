import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingBar, LoadingOverlay, LoadingScreen } from './ui/Feedback.jsx';

describe('estados de carga', () => {
  it('LoadingScreen muestra un estado accesible con label y ayuda', () => {
    render(<LoadingScreen label="Cargando pantalla…" hint="Estamos preparando el contenido." />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveTextContent('Cargando pantalla…');
    expect(status).toHaveTextContent('Estamos preparando el contenido.');
  });

  it('LoadingBar anuncia la actualización en curso', () => {
    render(<LoadingBar label="Actualizando resultados…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Actualizando resultados…');
  });

  it('LoadingOverlay no se renderiza cerrado y bloquea visualmente cuando está abierto', () => {
    const { rerender } = render(<LoadingOverlay open={false} label="Ingresando…" />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    rerender(<LoadingOverlay open label="Ingresando…" hint="Validando credenciales." />);
    const status = screen.getByRole('status');
    expect(status).toHaveClass('fixed');
    expect(status).toHaveTextContent('Ingresando…');
    expect(status).toHaveTextContent('Validando credenciales.');
  });
});
