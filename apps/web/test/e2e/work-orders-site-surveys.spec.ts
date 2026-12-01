import type { MockApi } from './mock-api.ts';
import { expect, test } from './fixtures.ts';
import { surveyListRow } from './mock-site-surveys.ts';

// W-10 and the site surveys in a real browser against the synthetic API (EVM-138 AC1, AC6): the marks, "Brak klienta", the deadline with an
// icon and text, the filters "Wizje lokalne", the view "Wygasające wizje (n)", the sort "Termin wygaśnięcia", the roles. The deadlines are
// counted from today (the rows are made for "N days from now"). The rules of the server (the filters, the policies) belong to the API tests.
// EVM-154: the rows of surveys carry the location (the street, the number, the city) at every width and never a phone.
test.use({ session: 'active' });

/** 12 days (a warning), 80 days, 15 days (the boundary), 16 days (out of the view), a rejected one with 9 days to the deletion. */
const SOON = 12;
function withSurveys(api: MockApi) {
  api.siteSurveysOn = true;
  api.surveyRows = [
    surveyListRow(2049, 80),
    surveyListRow(2050, SOON),
    surveyListRow(2051, 15),
    surveyListRow(2052, 16),
    surveyListRow(2047, 9, true),
  ];
}
const link = (page: import('@playwright/test').Page, number: string) => page.getByRole('link', { name: new RegExp(number) });

test.describe('site surveys in W-10 (EVM-138)', () => {
  test('EVM-138 AC1, EVM-154 AC1 AC3 the rows: the mark, "Brak klienta", the location, the deadline with an icon and text, "Odrzucona" with "Usunięcie za 9 dni"', async ({
    page,
    api,
  }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    await expect(link(page, 'ZL-2026-2050')).toBeVisible();
    const soon = page.getByRole('row').filter({ has: link(page, 'ZL-2026-2050') });
    await expect(soon.getByText('Wygasa za 12 dni', { exact: true })).toBeVisible();
    await expect(soon.getByText('Brak klienta').locator('visible=true').first()).toBeVisible();
    await expect(soon.locator('svg.lucide-binoculars')).toBeVisible();
    await expect(soon.locator('svg.lucide-triangle-alert')).toBeVisible();
    expect(await link(page, 'ZL-2026-2050').getAttribute('aria-label')).toMatch(
      /^ZL-2026-2050, Wizja lokalna, brak klienta, ul\. Wizyjna 3, Gdańsk, status: Wycena, .*wygasa za 12 dni, dnia \d{2}\.\d{2}\.\d{4} — wymaga decyzji$/,
    );
    const rejected = page.getByRole('row').filter({ has: link(page, 'ZL-2026-2047') });
    await expect(rejected.getByText('Odrzucona')).toBeVisible();
    await expect(rejected.getByText('Usunięcie za 9 dni', { exact: true })).toBeVisible();
    await expect(rejected.getByText(/ul\. Wizyjna 3/).locator('visible=true')).toHaveCount(1);
    expect(await link(page, 'ZL-2026-2047').getAttribute('aria-label')).toContain('ul. Wizyjna 3, Gdańsk');
    await expect(
      page
        .getByRole('row')
        .filter({ has: link(page, 'ZL-2026-2049') })
        .getByText('Wygasa za 80 dni', { exact: true }),
    ).toBeVisible();
    // the row has no phone of the requester and nothing of the address goes to the address of the page or the title of the tab (EVM-154 AC6)
    await expect(page.getByText(/600 000 002|\+48/)).toHaveCount(0);
    expect(page.url()).not.toMatch(/600|Wizyjna|Gda/);
    await expect(page).not.toHaveTitle(/Wizyjna|Gdańsk/);
  });

  // The breakpoints of the panel: compact (cards), medium, expanded (the customer cell) and wide (the column "Lokalizacja").
  for (const width of [360, 768, 1280, 1440]) {
    test(`EVM-154 AC1 AC2 at ${String(width)} px the location of a survey is seen once, a survey without it shows none ("—" in the column from wide)`, async ({
      page,
      api,
    }) => {
      api.siteSurveysOn = true;
      api.surveyRows = [surveyListRow(2050, SOON), surveyListRow(2049, 80, false, null)];
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/work-orders');
      const located = page.getByRole('row').filter({ has: link(page, 'ZL-2026-2050') });
      await expect(located.getByText(/ul\. Wizyjna 3/).locator('visible=true')).toHaveCount(1);
      await expect(located.getByText(/Gdańsk/).locator('visible=true')).toHaveCount(1);
      await expect(link(page, 'ZL-2026-2050')).toHaveAttribute('aria-label', /brak klienta, ul\. Wizyjna 3, Gdańsk, status: /);
      const bare = page.getByRole('row').filter({ has: link(page, 'ZL-2026-2049') });
      await expect(bare.getByText(/Wizyjna|Gdańsk/)).toHaveCount(0);
      await expect(bare.getByText('Brak lokalizacji')).toHaveCount(1);
      // the column of its own exists from `wide` only
      await expect(page.getByRole('columnheader', { name: 'Lokalizacja' })).toHaveCount(width >= 1440 ? 1 : 0);
      await expect(page.getByText(/\+48|600 000 002/)).toHaveCount(0);
    });
  }

  test('EVM-154 AC1 AC6 the search by the street finds the survey with its location; the street is not in the address of the page nor the title of the tab', async ({
    page,
    api,
  }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    await page.getByRole('searchbox', { name: 'Szukaj: numer, tytuł, klient, adres…' }).fill('Wizyjna');
    await expect.poll(() => api.seen.some((entry) => entry.url.endsWith('/api/v1/work-orders/search'))).toBe(true);
    await expect(link(page, 'ZL-2026-2050')).toHaveAttribute('aria-label', /ul\. Wizyjna 3, Gdańsk/);
    expect(page.url()).not.toContain('Wizyjna');
    await expect(page).not.toHaveTitle(/Wizyjna|Gdańsk/);
    expect(api.seen.filter((entry) => entry.url.includes('Wizyjna'))).toEqual([]);
  });

  test('EVM-138 AC1 "Tylko wizje" and "Bez wizji" (the radio group, the arrows), the address carries siteSurvey, "Usuń filtr" clears it', async ({
    page,
    api,
  }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    const group = page.getByRole('group', { name: 'Wizje lokalne' });
    await expect(group).toBeVisible();
    await group.getByRole('radio', { name: 'Wszystkie zlecenia' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(group.getByRole('radio', { name: 'Tylko wizje' })).toBeChecked();
    await expect(page).toHaveURL(/siteSurvey=only/);
    await expect(link(page, 'ZL-2026-2049')).toBeVisible();
    await expect(page.getByRole('link', { name: /Garaż|ZL-2026-0001/ })).toHaveCount(0);
    await group.getByRole('radio', { name: 'Bez wizji' }).check();
    await expect(page).toHaveURL(/siteSurvey=exclude/);
    await expect(link(page, 'ZL-2026-2049')).toHaveCount(0);
    await page.getByRole('button', { name: 'Usuń filtr Bez wizji' }).click();
    await expect(page).not.toHaveURL(/siteSurvey/);
    await expect(link(page, 'ZL-2026-2049')).toBeVisible();
  });

  test('EVM-138 AC1 "Termin wygaśnięcia" is in "Sortuj" only with "Tylko wizje" and puts the soonest first', async ({ page, api }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    const sort = page.getByRole('combobox', { name: 'Sortuj' });
    await expect(sort.locator('option', { hasText: 'Termin wygaśnięcia' })).toHaveCount(0);
    await page.getByRole('group', { name: 'Wizje lokalne' }).getByRole('radio', { name: 'Tylko wizje' }).check();
    await sort.selectOption({ label: 'Termin wygaśnięcia' });
    const first = page.getByRole('table', { name: 'Lista zleceń' }).getByRole('link').first();
    await expect(first).toHaveAttribute('aria-label', /^ZL-2026-2047, /);
  });

  test('EVM-138 AC1 "Wygasające wizje (2)": the surveys of 15 days or fewer, not the rejected, with "2 wizje do rozstrzygnięcia" and the polite line', async ({
    page,
    api,
  }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    const chip = page.getByRole('button', { name: 'Wygasające wizje (2)' });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page).toHaveURL(/view=expiring_site_surveys/);
    await expect(page.getByText('2 wizje do rozstrzygnięcia — wygasają w ciągu 15 dni')).toHaveAttribute('aria-live', 'polite');
    await expect(link(page, 'ZL-2026-2050')).toBeVisible();
    await expect(link(page, 'ZL-2026-2051')).toBeVisible();
    await expect(link(page, 'ZL-2026-2052')).toHaveCount(0);
    await expect(link(page, 'ZL-2026-2047')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Sortuj' })).toHaveValue('siteSurveyExpiresAt');
    await page.getByRole('button', { name: 'Usuń filtr Wygasają w ciągu 15 dni' }).click();
    await expect(page).not.toHaveURL(/view=expiring/);
  });

  test('EVM-138 AC1 no survey of 15 days or fewer: "Żadna wizja nie wygasa w ciągu 15 dni." and "Pokaż wszystkie wizje"', async ({
    page,
    api,
  }) => {
    api.siteSurveysOn = true;
    api.surveyRows = [surveyListRow(2049, 80)];
    await page.goto('/work-orders?view=expiring_site_surveys');
    await expect(page.getByRole('heading', { name: 'Żadna wizja nie wygasa w ciągu 15 dni.' })).toBeVisible();
    await page.getByRole('button', { name: 'Pokaż wszystkie wizje' }).click();
    await expect(link(page, 'ZL-2026-2049')).toBeVisible();
  });

  test('EVM-138 AC1 "Tylko wizje" without a survey: "Brak wizji lokalnych." and "Nowa wizja lokalna" leads to the form of a survey', async ({
    page,
    api,
  }) => {
    api.siteSurveysOn = true;
    await page.goto('/work-orders?siteSurvey=only');
    await expect(page.getByRole('heading', { name: 'Brak wizji lokalnych.' })).toBeVisible();
    await page.getByRole('button', { name: 'Nowa wizja lokalna' }).click();
    await expect(page).toHaveURL(/\/work-orders\/new\?rodzaj=wizja$/);
    await expect(page.getByRole('button', { name: 'Załóż wizję lokalną' })).toBeVisible();
  });

  test('EVM-138 AC1 the list of surveys fails: the alert of the list with "Spróbuj ponownie"', async ({ page, api }) => {
    withSurveys(api);
    await page.goto('/work-orders');
    await expect(link(page, 'ZL-2026-2049')).toBeVisible();
    api.failNext.set('GET /api/v1/work-orders', { status: 500, code: 'internal_error' });
    await page.getByRole('group', { name: 'Wizje lokalne' }).getByRole('radio', { name: 'Tylko wizje' }).check();
    await expect(page.getByRole('heading', { name: 'Nie udało się wczytać zleceń.' })).toBeVisible();
    await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
    await expect(link(page, 'ZL-2026-2049')).toBeVisible();
  });

  test('EVM-138 AC6 Tylko odczyt: no group, no view, no survey in the list and no siteSurvey in any request — even from the address', async ({
    page,
    api,
  }) => {
    withSurveys(api);
    api.role = 'read_only';
    api.workOrders = 3;
    await page.goto('/work-orders?siteSurvey=only');
    await expect(page.getByRole('table', { name: 'Lista zleceń' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Wizje lokalne' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Wygasające wizje/ })).toHaveCount(0);
    await expect(link(page, 'ZL-2026-2049')).toHaveCount(0);
    expect(api.seen.filter((entry) => entry.url.includes('siteSurvey'))).toEqual([]);
    await page.goto('/work-orders?view=expiring_site_surveys');
    await expect(page.getByRole('heading', { name: 'Nie znaleziono widoku.' })).toBeVisible();
    await page.goto('/work-orders/01968f3e-0000-7000-8000-00000000d049');
    await expect(page).toHaveTitle('Nie znaleziono · EVia Manager');
  });

  test('EVM-138 AC6 the function off and no survey in the list: neither the group nor the view', async ({ page, api }) => {
    api.workOrders = 3;
    await page.goto('/work-orders');
    await expect(page.getByRole('table', { name: 'Lista zleceń' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Wizje lokalne' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Wygasające wizje/ })).toHaveCount(0);
    expect(api.seen.filter((entry) => entry.url.includes('siteSurvey'))).toEqual([]);
  });
});
