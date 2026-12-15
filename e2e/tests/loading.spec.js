import { test, expect } from '@playwright/test';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test.describe('Estados de carga', () => {
  test('el HTML inicial incluye el loader de arranque antes de montar React', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();
    expect(html).toContain('id="boot-loader"');
    expect(html).toContain('Cargando Atelier Inmobiliario…');
  });

  test('catálogo muestra barra y skeletons mientras la API responde', async ({ page }) => {
    await page.route('**/api/properties?**', async (route) => {
      await delay(1200);
      await route.continue();
    });

    await page.goto('/propiedades');
    await expect(page.getByText('Buscando propiedades…')).toBeVisible();
    await expect(page.locator('.skeleton').first()).toBeVisible();
    await expect(page.getByTestId('property-card').first()).toBeVisible();
    await expect(page.getByText(/\d+ propiedades encontradas/)).toBeVisible();
  });

  test('detalle muestra el estado de carga mientras llega la propiedad', async ({ page }) => {
    await page.route('**/api/properties/*', async (route) => {
      await delay(1200);
      await route.continue();
    });

    await page.goto('/propiedades/507f1f77bcf86cd799439011');
    await expect(page.getByText('Cargando propiedad…')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Esta propiedad ya no está publicada' })
    ).toBeVisible();
  });

  test('login muestra overlay de carga mientras valida credenciales', async ({ page }) => {
    await page.route('**/api/auth/login', async (route) => {
      await delay(900);
      await route.continue();
    });

    await page.goto('/login');
    await page.getByLabel('Email').fill('sofia@atelier.test');
    await page.getByLabel('Contraseña', { exact: true }).fill('Agente1234!');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    const overlay = page.locator('div[role="status"]').filter({
      hasText: 'Estamos validando tus credenciales.',
    });
    await expect(overlay).toBeVisible();
    await expect(overlay).toContainText('Ingresando…');
    await expect(page).toHaveURL(/\/$/);
  });
});
