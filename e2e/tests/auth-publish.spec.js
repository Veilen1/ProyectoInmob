import { test, expect } from '@playwright/test';

const PASSWORD = 'Password123';

test.describe('Autenticación y publicación', () => {
  test('registro crea una cuenta invitado, inicia sesión y muestra los límites de rol', async ({ page }) => {
    const suffix = Date.now();
    const username = `visitante_${suffix}`;
    const email = `visitante_${suffix}@atelier.test`;

    await page.goto('/registro');
    await page.getByLabel('Nombre de usuario').fill(username);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(new RegExp(`Creamos tu cuenta, ${username}`))).toBeVisible();

    await page.getByRole('button', { name: new RegExp(username) }).click();
    await expect(page.getByRole('menu')).toContainText('Visitante');
    await page.keyboard.press('Escape');

    await page.goto('/mis-propiedades');
    await expect(
      page.getByRole('heading', { name: 'Tu cuenta todavía no tiene permiso para publicar' })
    ).toBeVisible();

    await page.goto('/mis-propiedades/nueva');
    await expect(
      page.getByRole('heading', { name: 'Tu cuenta todavía no puede publicar' })
    ).toBeVisible();

    await page.getByRole('button', { name: new RegExp(username) }).click();
    await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Ingresar' })).toBeVisible();
  });

  test('ruta protegida redirige al login y vuelve al destino original', async ({ page }) => {
    await page.goto('/mis-propiedades');
    await expect(page).toHaveURL(/\/login\?next=%2Fmis-propiedades/);
    await page.getByLabel('Email').fill('sofia@atelier.test');
    await page.getByLabel('Contraseña', { exact: true }).fill('Agente1234!');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).toHaveURL(/\/mis-propiedades$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mis propiedades');
  });

  test('inmobiliaria publica, edita y elimina una propiedad con wizard y borrador', async ({ page }) => {
    const suffix = Date.now();
    const title = `Depto E2E ${suffix}`;
    const editedTitle = `${title} editado`;

    await page.goto('/login');
    await page.getByLabel('Email').fill('sofia@atelier.test');
    await page.getByLabel('Contraseña', { exact: true }).fill('Agente1234!');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/mis-propiedades');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mis propiedades');
    await page.getByRole('main').getByRole('link', { name: 'Publicar propiedad' }).click();
    await expect(page).toHaveURL(/\/mis-propiedades\/nueva$/);

    // Paso 1: validación y datos básicos
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await expect(page.getByText('Ingresá un título de al menos 5 caracteres')).toBeVisible();

    await page.getByLabel('Título').fill(title);
    await page.getByLabel('Ubicación', { exact: true }).fill('Palermo, CABA');
    await page.getByLabel('Ubicación', { exact: true }).press('Tab');
    await page.getByLabel('Dirección').fill('Gorriti 4800');
    await page.getByLabel(/WhatsApp de contacto/).fill('+54 9 11 5555 0101');
    await page.getByLabel('Precio', { exact: true }).fill('180000');
    await page.getByLabel('Dormitorios').fill('2');
    await page.getByLabel('Baños', { exact: true }).fill('1');
    await page.getByLabel(/Cocheras/).fill('1');
    await page.getByLabel(/Superficie/).fill('65');
    await page.getByLabel('Balcón').check();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Paso 2: fotos por URL (Cloudinary no configurado en E2E)
    await expect(page.getByRole('heading', { name: 'Fotos de la propiedad' })).toBeVisible();
    await expect(page.getByText(/subida directa a Cloudinary no está disponible/)).toBeVisible();
    await page
      .getByLabel('Agregar imagen por URL')
      .fill('https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80');
    await page.getByRole('button', { name: 'Agregar URL' }).click();
    await expect(page.getByAltText('Foto 1 de la propiedad')).toBeVisible();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Paso 3: descripción y publicación
    await expect(page.getByRole('heading', { name: 'Descripción y vista previa' })).toBeVisible();
    await expect(page.getByText('Vista previa', { exact: true })).toBeVisible();
    await page
      .getByRole('textbox', { name: 'Descripción' })
      .fill('Departamento luminoso con balcón corrido, cocina integrada y excelente ubicación en Palermo.');
    await page.getByRole('button', { name: 'Publicar propiedad' }).click();

    await expect(page).toHaveURL(/\/propiedades\/[a-f0-9]{24}$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText('USD 180.000').first()).toBeVisible();
    await expect(page.getByText(/Publicaste “Depto E2E/)).toBeVisible();
    const detailUrl = page.url();

    // Edición
    await page.getByRole('link', { name: 'Editar' }).click();
    await expect(page).toHaveURL(/\/mis-propiedades\/[a-f0-9]{24}\/editar$/);
    await expect(page.getByLabel('Título')).toHaveValue(title);
    await page.getByLabel('Título').fill(editedTitle);
    await page.getByLabel('Precio', { exact: true }).fill('190000');
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await expect(page.getByRole('heading', { name: 'Fotos de la propiedad' })).toBeVisible();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: 'Guardar cambios' }).click();

    await expect(page).toHaveURL(detailUrl);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(editedTitle);
    await expect(page.getByText('USD 190.000').first()).toBeVisible();
    await expect(page.getByText('Guardamos los cambios.')).toBeVisible();

    // Eliminación con confirmación accesible
    await page.getByRole('button', { name: 'Eliminar' }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText(editedTitle);
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(confirm).toHaveCount(0);

    await page.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Eliminar propiedad' }).click();
    await expect(page).toHaveURL(/\/mis-propiedades$/);
    await expect(page.getByText(new RegExp(`Eliminaste “${editedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}”`))).toBeVisible();
    await expect(page.getByRole('link', { name: editedTitle })).toHaveCount(0);

    await page.goto(detailUrl);
    await expect(
      page.getByRole('heading', { name: 'Esta propiedad ya no está publicada' })
    ).toBeVisible();
  });

  test('el borrador de publicación se restaura al recargar', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('martin@atelier.test');
    await page.getByLabel('Contraseña', { exact: true }).fill('Agente1234!');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/mis-propiedades/nueva');
    await page.getByLabel('Título').fill('Borrador que debe persistir');
    await expect(page.getByText('Borrador guardado en este dispositivo.')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Título')).toHaveValue('Borrador que debe persistir');
    await expect(page.getByText(/Restauramos el borrador/)).toBeVisible();
    await page.getByRole('button', { name: 'Descartar borrador' }).click();
    await expect(page.getByLabel('Título')).toHaveValue('');
  });
});
