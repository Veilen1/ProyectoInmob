import { test, expect } from '@playwright/test';

const API_URL = 'http://127.0.0.1:3100/api';

test.describe('Administración', () => {
  test('admin edita y elimina la propiedad de otro usuario', async ({ page, request }) => {
    const suffix = Date.now();
    const title = `Depto para admin ${suffix}`;

    // Preparamos una propiedad de Sofía vía API para probar permisos de admin.
    const loginResponse = await request.post(`${API_URL}/auth/login`, {
      data: { email: 'sofia@atelier.test', password: 'Agente1234!' },
    });
    expect(loginResponse.ok()).toBeTruthy();
    const { token } = await loginResponse.json();

    const createResponse = await request.post(`${API_URL}/properties`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        title,
        description:
          'Propiedad creada por API para verificar que una cuenta administradora puede gestionar publicaciones ajenas.',
        operation: 'venta',
        propertyType: 'departamento',
        currency: 'USD',
        price: 210000,
        expenses: 0,
        bedrooms: 2,
        bathrooms: 1,
        parking: 1,
        area: 70,
        location: 'Almagro, CABA',
        address: 'Av. Rivadavia 4000',
        whatsapp: '+54 9 11 5555 0101',
        amenities: ['balcon'],
        featured: false,
        images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688'],
      },
    });
    expect(createResponse.status()).toBe(201);
    const property = await createResponse.json();

    await page.goto('/login');
    await page.getByLabel('Email').fill('admin@atelier.test');
    await page.getByLabel('Contraseña', { exact: true }).fill('Admin1234!');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto(`/propiedades/${property._id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByRole('link', { name: 'Editar' })).toBeVisible();

    await page.getByRole('link', { name: 'Editar' }).click();
    await page.getByLabel('Título').fill(`${title} actualizado por admin`);
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title} actualizado por admin`);

    await page.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Eliminar propiedad' }).click();
    await expect(page).toHaveURL(/\/mis-propiedades$/);
    await expect(page.getByRole('heading', { name: 'Todavía no publicaste ninguna propiedad' })).toBeVisible();

    await page.goto(`/propiedades/${property._id}`);
    await expect(
      page.getByRole('heading', { name: 'Esta propiedad ya no está publicada' })
    ).toBeVisible();
  });
});
