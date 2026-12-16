import { expect, test } from '@playwright/test';

test('la home carga y se conecta con la API', async ({ page }) => {
  // Errores de consola (hidratación, requests fallidos, excepciones) hacen fallar el test.
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('API: ok')).toBeVisible();
  expect(errors).toEqual([]);
});
