import { expect, test } from '@playwright/test';

async function login(page, email, parola) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Parola').fill(parola);
  await page.getByRole('button', { name: 'Intra in cont' }).click();
}

const loginAnalist = (page) => login(page, 'analist@test.ro', 'analist-e2e');
const loginAdmin = (page) => login(page, 'admin@test.ro', 'admin-e2e');
const apasa = (zona, nume) => zona.getByRole('button', { name: nume, exact: true }).click();

test('parola gresita este refuzata', async ({ page }) => {
  await page.goto('/');
  await login(page, 'analist@test.ro', 'gresita');
  await expect(page.getByRole('alert')).toHaveText('Email sau parola gresita');
});

test('fluxul complet: filtrare, salvare, trimitere, aprobare', async ({ page }) => {
  await page.goto('/');
  await loginAnalist(page);
  await expect(page.getByText('100.000 vanzari')).toBeVisible();

  await page.locator('select[name=region]').selectOption('Cluj');
  await page.locator('select[name=category]').selectOption('Electronice');
  await expect(page.getByText('4.135 vanzari')).toBeVisible();

  await page.getByLabel('Numele analizei').fill('Electronice in Cluj');
  await apasa(page, 'Salveaza analiza');
  await expect(page.getByText('Analiza a fost salvata')).toBeVisible();

  const rand = page.getByRole('row', { name: 'Electronice in Cluj' });
  await apasa(page, 'Analize');
  await expect(rand).toContainText('ciorna');
  await apasa(rand, 'Trimite');
  await expect(rand).toContainText('trimisa');
  await apasa(page, 'Iesire');

  await loginAdmin(page);
  await apasa(page, 'Analize');
  await apasa(rand, 'Aproba');
  await expect(rand).toContainText('aprobata');
  await apasa(page, 'Iesire');

  await loginAnalist(page);
  await apasa(page, 'Analize');
  await expect(rand).toContainText('aprobata');
  await expect(rand.getByRole('button', { name: 'Trimite' })).toHaveCount(0);
});

test('analistul vede doar setul publicat', async ({ page }) => {
  await page.goto('/');
  await loginAnalist(page);
  await expect(page.getByLabel('Set de date').getByRole('option')).toHaveText(['Vanzari retail 2025']);
});

test('INVARIANTA: Web Worker da acelasi rezultat ca firul principal, fara sa blocheze pagina', async ({ page }) => {
  await page.goto('/');
  await loginAnalist(page);

  const randPrincipal = page.getByRole('row', { name: 'Firul principal' });
  const randWorker = page.getByRole('row', { name: 'Web Worker' });
  await apasa(page, 'Calculeaza pe firul principal');
  await expect(randPrincipal).toBeVisible({ timeout: 30_000 });
  await apasa(page, 'Calculeaza in Web Worker');
  await expect(randWorker).toBeVisible({ timeout: 30_000 });

  const principal = await randPrincipal.getByRole('cell').allTextContents();
  const worker = await randWorker.getByRole('cell').allTextContents();
  expect(worker.slice(1, 3)).toEqual(principal.slice(1, 3));
  expect(parseInt(worker[4])).toBeLessThan(parseInt(principal[4]) / 5);
});
