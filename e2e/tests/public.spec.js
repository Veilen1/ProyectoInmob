import { test, expect } from '@playwright/test';

test.describe('Catálogo público', () => {
  test('la home muestra hero, buscador y selección de propiedades reales', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Tu próxima');
    await expect(page.getByRole('heading', { name: 'Selección de la semana' })).toBeVisible();
    const cards = page.getByTestId('property-card');
    await expect(cards.first()).toBeVisible();
    await expect.poll(async () => cards.count()).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole('link', { name: 'Ver todas las propiedades' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Explorá por tipo' })).toBeVisible();
  });

  test('buscar desde la home aplica filtros y actualiza la URL del catálogo', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Comprar', exact: true }).click();
    await page.getByLabel('Ubicación o barrio').fill('Palermo');
    await page.getByRole('button', { name: 'Buscar propiedades' }).click();

    await expect(page).toHaveURL(/\/propiedades\?.*operacion=venta/);
    await expect(page).toHaveURL(/busqueda=Palermo/);
    await expect(
      page.getByRole('heading', { name: 'Propiedades en venta para “Palermo”' })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Departamento luminoso en Palermo Soho', exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Casa con jardín y pileta en Belgrano', exact: true })
    ).toHaveCount(0);
  });

  test('el catálogo filtra, ordena, pagina y permite limpiar filtros', async ({ page }) => {
    await page.goto('/propiedades');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Propiedades');
    await expect(page.getByText(/\d+ propiedades encontradas/)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Paginación de propiedades' })).toBeVisible();

    await page.getByRole('button', { name: 'Página 2' }).click();
    await expect(page).toHaveURL(/pagina=2/);
    await page.getByRole('button', { name: 'Página anterior' }).click();
    await expect(page).not.toHaveURL(/pagina=2/);

    await page.getByLabel('Operación').selectOption('alquiler');
    await expect(page).toHaveURL(/operacion=alquiler/);
    await expect(page.getByRole('button', { name: /Quitar filtro Operación: Alquiler/ })).toBeVisible();
    const cards = page.getByTestId('property-card');
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card.getByText('Alquiler', { exact: true })).toBeVisible();
    }

    await page.getByLabel('Tipo de propiedad').selectOption('departamento');
    await expect(page).toHaveURL(/tipo=departamento/);
    await expect(page.getByRole('button', { name: /Quitar filtro Tipo: Departamento/ })).toBeVisible();

    await page.getByRole('button', { name: /Quitar filtro Operación: Alquiler/ }).click();
    await expect(page).not.toHaveURL(/operacion=alquiler/);
    await expect(page).toHaveURL(/tipo=departamento/);

    await page.getByRole('button', { name: 'Limpiar todo' }).click();
    await expect(page).toHaveURL(/\/propiedades$/);

    const searchInput = page.locator('#desktop-busqueda');
    await searchInput.fill('zzzz-no-existe-zzzz');
    await expect(
      page.getByRole('heading', { name: 'No encontramos propiedades con esos filtros' })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Limpiar filtros' }).last().click();
    await expect(page).not.toHaveURL(/busqueda=/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Propiedades');
    await expect(cards.first()).toBeVisible();

    await page.locator('#orden-desktop').selectOption('price');
    await expect(page).toHaveURL(/orden=price/);
    await expect(cards.first()).toContainText('Oficina en torre corporativa Recoleta');
  });

  test('detalle muestra ficha completa, galería, CTA WhatsApp y favoritos persistentes', async ({ page }) => {
    await page.goto('/propiedades?busqueda=Palermo&operacion=venta');
    await page
      .getByRole('link', { name: 'Departamento luminoso en Palermo Soho', exact: true })
      .click();

    await expect(page).toHaveURL(/\/propiedades\/[a-f0-9]{24}$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Departamento luminoso en Palermo Soho'
    );
    await expect(page.getByRole('heading', { name: 'Ficha técnica' })).toBeVisible();
    await expect(page.getByText('USD 245.000').first()).toBeVisible();
    await expect(page.getByText('2 dorm. · 2 baños · 1 cochera · 78 m²').first()).toBeVisible();

    const whatsapp = page.getByRole('link', { name: 'Consultar por WhatsApp' });
    await expect(whatsapp).toHaveAttribute('href', /https:\/\/wa\.me\/5491155550101\?text=/);

    const maps = page.getByRole('link', { name: 'Ver en Google Maps' });
    await expect(maps).toHaveAttribute('href', /google\.com\/maps\/search/);

    await page.getByRole('button', { name: 'Ver todas las fotos (3)' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /Foto 1 de 3/ })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByRole('heading', { name: /Foto 2 de 3/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.getByRole('button', { name: 'Guardar en favoritos' }).first().click();
    await expect(page.getByRole('button', { name: 'Guardado en favoritos' }).first()).toBeVisible();
    await expect(page.getByText(/Guardamos “Departamento luminoso en Palermo Soho”/)).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Guardado en favoritos' }).first()).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: /^Favoritos/ }).click();
    await expect(page).toHaveURL(/\/favoritos$/);
    await expect(page.getByRole('heading', { name: 'Tus favoritos' })).toBeVisible();
    await expect(page.getByTestId('property-card')).toHaveCount(1);
    await expect(page.getByTestId('property-card')).toContainText('Departamento luminoso en Palermo Soho');

    await page.getByRole('button', { name: /Quitar “Departamento luminoso en Palermo Soho” de favoritos/ }).click();
    await expect(
      page.getByRole('heading', { name: 'Todavía no guardaste propiedades' })
    ).toBeVisible();
  });

  test('página 404 y propiedad inexistente tienen estados claros', async ({ page }) => {
    await page.goto('/una-ruta-que-no-existe');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página se mudó.');
    await page.getByRole('link', { name: 'Ir al inicio', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/propiedades/507f1f77bcf86cd799439011');
    await expect(
      page.getByRole('heading', { name: 'Esta propiedad ya no está publicada' })
    ).toBeVisible();
    await page.getByRole('link', { name: 'Ver propiedades' }).click();
    await expect(page).toHaveURL(/\/propiedades$/);
  });

  test('mobile: menú accesible, filtros en bottom sheet y barra de contacto en detalle @mobile', async ({ page }) => {
    await page.goto('/propiedades');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(page.locator('#menu-movil')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu-movil')).toHaveCount(0);

    await page.getByRole('button', { name: /^Filtros/ }).click();
    const sheet = page.getByRole('dialog');
    await expect(sheet).toBeVisible();
    await sheet.getByLabel('Operación').selectOption('alquiler');
    await sheet.getByRole('button', { name: /Ver \d+ propiedades/ }).click();
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(/operacion=alquiler/);
    await expect(page.getByTestId('property-card').first()).toContainText('Alquiler');

    await page
      .getByRole('link', { name: 'Departamento premium en Puerto Madero', exact: true })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Departamento premium en Puerto Madero'
    );
    const mobileBar = page.locator('div.fixed.inset-x-0.bottom-0');
    await expect(mobileBar.getByRole('link', { name: 'WhatsApp' })).toBeVisible();
  });
});
