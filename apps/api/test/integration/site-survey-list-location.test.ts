/**
 * The location of an open site survey on the list and in the search of the panel (EVM-154; changes EVM-135 AC6 and ADR-0024 pt 2 for the list only): the row
 * of a survey has `site` like an ordinary order (never the postal code, the apartment or the parking spot) and a mark WITHOUT the phone of the requester;
 * the view "Usunięte" keeps the surveys without a location; Read-only gets neither the survey nor its address; the meters of mass reading are unchanged.
 * Synthetic data only: the addresses and the numbers are invented.
 */
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { SITE_DIRECTORY, type SiteDirectory } from '../../src/modules/sites/index.ts';
import type { BulkReadControl } from '../../src/platform/bulk-read/bulk-read-control.ts';
import { BULK_READ_CONTROL } from '../../src/platform/tokens.ts';
import { PANEL_ORIGIN } from '../support/app.ts';
import { insertCustomer } from '../support/customer-fixtures.ts';
import type { IdentityApp } from '../support/identity-app.ts';
import { createSession, createUser, type Role } from '../support/identity-fixtures.ts';
import { PanelClient } from '../support/panel-client.ts';
import { rebuildProjection } from '../support/projection.ts';
import { insertSite } from '../support/site-fixtures.ts';
import { closeStarted, inDays, job, start, survey } from '../support/site-survey-purge-harness.ts';
import { insertWorkOrders, numberOf } from '../support/work-order-fixtures.ts';

const PATH = '/api/v1/work-orders';
const SEARCH = '/api/v1/work-orders/search';

/** Used by the surveys only: none of these may reach Read-only. */
const SURVEY_STREET = 'ul. Lokalizacyjna Wizyjna';
const SURVEY_CITY = 'Wizjolokowo';
const SURVEY_BUILDING = '154W';
const POSTAL = '99-154';
const APARTMENT = '8154';
const SPOT = 'MP-154';
const PHONE = '+48600154001';
/** The location of an ordinary order and of surveys that are deleted (never anonymised: another order uses it). */
const SHARED_STREET = 'ul. Wspolna Synt';
const SHARED_CITY = 'Wspolnogrod';

const SURVEY = numberOf(2026, 1541);
const REJECTED = numberOf(2026, 1542);
const GONE_SITE = numberOf(2026, 1543);
const ORDINARY = numberOf(2026, 1544);
const SECOND_ORDINARY = numberOf(2026, 1545);
const SOFT_DELETED = numberOf(2026, 1546);
const DELETED_ORDINARY = numberOf(2026, 1547);
const SURVEYS = [SURVEY, REJECTED, GONE_SITE];

interface Item {
  readonly id: string;
  readonly number: string;
  readonly status: string;
  readonly customer: unknown;
  readonly site: Record<string, unknown> | null;
  readonly siteSurvey: Record<string, unknown> | null;
}
interface Page {
  readonly items: Item[];
  readonly nextCursor: string | null;
}

let current: IdentityApp;
let surveySite = '';
let sharedSite = '';
let purgedNumber = '';
const ids = new Map<string, string>();

beforeAll(async () => {
  current = (await start()).current;
  const admin = current.database.admin;
  surveySite = await insertSite(admin, {
    street: SURVEY_STREET,
    city: SURVEY_CITY,
    buildingNumber: SURVEY_BUILDING,
    apartmentNumber: APARTMENT,
    postalCode: POSTAL,
    siteType: 'multi_family_garage',
    parkingSpotNumber: SPOT,
  });
  sharedSite = await insertSite(admin, { street: SHARED_STREET, city: SHARED_CITY, buildingNumber: '2', postalCode: POSTAL });
  const goneSite = await insertSite(admin, { street: 'ul. Zniknieta Synt', city: SURVEY_CITY, deletedAt: '2026-10-05T08:00:00Z' });
  const customerId = await insertCustomer(admin, {});

  // a survey purged by the job: its location is held by another order, so it is NOT anonymised
  const expired = await survey(current, { deadline: inDays(current, -1), siteId: sharedSite });
  purgedNumber = expired.number;
  ids.set(purgedNumber, expired.id);

  const deadline = inDays(current, 10);
  const inserted = await insertWorkOrders(admin, [
    { number: SURVEY, siteId: surveySite, siteSurveyExpiresAt: deadline },
    { number: REJECTED, siteId: surveySite, siteSurveyExpiresAt: inDays(current, 5), status: 'cancelled', closedAt: inDays(current, -9) },
    { number: GONE_SITE, siteId: goneSite, siteSurveyExpiresAt: inDays(current, 12) },
    { number: ORDINARY, siteId: sharedSite, customerId, status: 'in_progress' },
    { number: SECOND_ORDINARY, siteId: sharedSite, customerId, status: 'new' },
    { number: SOFT_DELETED, siteId: sharedSite, siteSurveyExpiresAt: deadline, deletedAt: inDays(current, -2) },
    { number: DELETED_ORDINARY, siteId: sharedSite, customerId, deletedAt: inDays(current, -2) },
  ]);
  for (const [number, id] of inserted) ids.set(number, id);
  await sql`update work_orders.work_orders set requester_phone = ${PHONE}, site_survey_extensions = 1 where id = ${ids.get(SURVEY) ?? ''}`.execute(
    admin,
  );
  expect(await job(current).run()).toMatchObject({ purged: 1, failed: 0 });
  await rebuildProjection(admin, [...ids.values()]);
});
afterAll(async () => {
  await closeStarted();
});

async function signIn(role: Role = 'editor') {
  const user = await createUser(current.database.admin, current.clock, { role });
  const session = await createSession(current.database.admin, current.clock, user, { channel: 'web' });
  const panel = new PanelClient(current.app.getHttpServer(), PANEL_ORIGIN);
  panel.cookie = session.cookie;
  panel.csrfToken = session.csrfToken;
  return { panel, userId: user.id };
}
const list = async (panel: PanelClient, query = ''): Promise<Page> => {
  const response = await panel.get(`${PATH}${query}`);
  expect(response.status, `${query} ${JSON.stringify(response.body)}`).toBe(200);
  return response.body as Page;
};
const search = async (panel: PanelClient, body: Record<string, unknown>): Promise<Page> => {
  const response = await panel.post(SEARCH, body);
  expect(response.status, JSON.stringify(response.body)).toBe(200);
  return response.body as Page;
};
async function everyPage(read: (cursor: string | null) => Promise<Page>): Promise<Page[]> {
  const pages: Page[] = [];
  let cursor: string | null = null;
  do {
    const next: Page = await read(cursor);
    pages.push(next);
    cursor = next.nextCursor;
  } while (cursor !== null);
  return pages;
}
const withCursor = (query: string, cursor: string | null) => (cursor === null ? query : `${query}&cursor=${cursor}`);
const numbersOf = (pages: readonly Page[]) => pages.flatMap((page) => page.items.map((item) => item.number));
const itemOf = (pages: readonly Page[], number: string): Item => {
  const item = pages.flatMap((page) => page.items).find((candidate) => candidate.number === number);
  expect(item, number).toBeDefined();
  return item as Item;
};
const SITE_KEYS = ['buildingNumber', 'city', 'id', 'siteType', 'street'];
const surveyLine = () => ({
  id: surveySite,
  siteType: 'multi_family_garage',
  city: SURVEY_CITY,
  street: SURVEY_STREET,
  buildingNumber: SURVEY_BUILDING,
});
/** Every way of the list and of the search that returns the open surveys. */
const READS: ReadonlyArray<readonly [string, (panel: PanelClient) => Promise<Page[]>]> = [
  ['default', async (panel) => [await list(panel)]],
  ['siteSurvey=only', async (panel) => [await list(panel, '?siteSurvey=only')]],
  [
    'only, by the deadline, page by page',
    (panel) => everyPage((cursor) => list(panel, withCursor('?siteSurvey=only&sort=siteSurveyExpiresAt&limit=1', cursor))),
  ],
  ['the list, page by page', (panel) => everyPage((cursor) => list(panel, withCursor('?sort=number&limit=1', cursor)))],
  ['search by number', async (panel) => [await search(panel, { query: SURVEY })]],
  ['search by title', async (panel) => [await search(panel, { query: 'Zlecenie syntetyczne' })]],
  [
    'search by street, page by page',
    (panel) => everyPage((cursor) => search(panel, { query: 'Lokalizacyjna', limit: 1, ...(cursor === null ? {} : { cursor }) })),
  ],
];

describe('the row of a survey on the list and in the search (EVM-154 AC2; SR-DATA-03, TM-150)', () => {
  it('EVM-154 AC2 the Administrator and the Editor get the location of the survey in every read, with exactly the fields of an ordinary order and a mark without the phone', async () => {
    for (const role of ['administrator', 'editor'] as const) {
      const { panel } = await signIn(role);
      for (const [name, read] of READS) {
        const pages = await read(panel);
        expect(numbersOf(pages), `${role} ${name}`).toContain(SURVEY);
        const item = itemOf(pages, SURVEY);
        expect(item.site, `${role} ${name}`).toStrictEqual(surveyLine());
        expect(Object.keys(item.site ?? {}).sort()).toEqual(SITE_KEYS);
        expect(Object.keys(item.siteSurvey ?? {}).sort(), `${role} ${name}`).toEqual(['expiresAt', 'extensionCount']);
        expect(item.siteSurvey?.['extensionCount']).toBe(1);
        expect(item.customer).toBeNull();
        const text = JSON.stringify(pages);
        for (const hidden of [POSTAL, APARTMENT, SPOT, PHONE, 'requesterPhone', 'postalCode', 'apartmentNumber', 'parkingSpot'])
          expect(text, `${role} ${name} ${hidden}`).not.toContain(hidden);
      }
    }
  });

  it('EVM-154 AC1 AC2 AC5 a street and a city with Polish letters come back unchanged, found with and without the diacritics; Read-only finds nothing', async () => {
    const siteId = await insertSite(current.database.admin, { street: 'ul. Źródlana Łąkowa', city: 'Gęślikowo', buildingNumber: '7Ż' });
    const number = numberOf(2026, 1549);
    const extra = await insertWorkOrders(current.database.admin, [{ number, siteId, siteSurveyExpiresAt: inDays(current, 30) }]);
    await rebuildProjection(current.database.admin, [extra.get(number) ?? '']);
    const editor = (await signIn()).panel;
    const readOnly = (await signIn('read_only')).panel;
    for (const query of ['Źródlana Łąkowa', 'zrodlana lakowa', 'GĘŚLIKOWO']) {
      const found = await search(editor, { query });
      expect(itemOf([found], number).site, query).toMatchObject({
        street: 'ul. Źródlana Łąkowa',
        city: 'Gęślikowo',
        buildingNumber: '7Ż',
      });
      expect(await search(readOnly, { query }), query).toStrictEqual({ items: [], nextCursor: null });
    }
  });

  it('EVM-154 AC2 a survey with a location that is deleted has an empty site; an ordinary order is unchanged', async () => {
    const { panel } = await signIn();
    const pages = [await list(panel, '?limit=100')];
    expect(itemOf(pages, GONE_SITE)).toMatchObject({ site: null, siteSurvey: { extensionCount: 0 } });
    expect(itemOf(pages, ORDINARY)).toMatchObject({
      siteSurvey: null,
      site: { id: sharedSite, city: SHARED_CITY, street: SHARED_STREET, buildingNumber: '2' },
    });
    expect(Object.keys(itemOf(pages, ORDINARY).site ?? {}).sort()).toEqual(SITE_KEYS);
  });

  it('EVM-154 AC2 the detail keeps the phone of the requester', async () => {
    const { panel } = await signIn();
    const details = await panel.get(`${PATH}/${ids.get(SURVEY) ?? ''}`);
    expect(details.status).toBe(200);
    expect((details.body as Item).siteSurvey).toMatchObject({ requesterPhone: PHONE, extensionCount: 1 });
  });
});

describe('a rejected survey and an assigned customer (EVM-154 AC3)', () => {
  it('EVM-154 AC3 a rejected (cancelled, not yet deleted) survey shows its location on the list and in the search', async () => {
    const { panel } = await signIn();
    const pages = [await list(panel, '?status=cancelled'), await search(panel, { query: 'Lokalizacyjna' })];
    for (const page of pages) {
      expect(itemOf([page], REJECTED)).toMatchObject({ status: 'cancelled', site: surveyLine(), siteSurvey: { extensionCount: 0 } });
    }
  });

  it('EVM-154 AC3 once a customer is assigned the order is an ordinary one: siteSurvey null, the same location', async () => {
    const { panel } = await signIn();
    const site = await insertSite(current.database.admin, { street: 'ul. Przypisana Synt', city: SHARED_CITY });
    const number = numberOf(2026, 1548);
    const extra = await insertWorkOrders(current.database.admin, [{ number, siteId: site, siteSurveyExpiresAt: inDays(current, 20) }]);
    const id = extra.get(number) ?? '';
    await rebuildProjection(current.database.admin, [id]);
    const customerId = await insertCustomer(current.database.admin, { lastName: 'Przypisany', phone: '+48600154009' });
    const assigned = await panel.put(`${PATH}/${id}/customer`, { customerId, version: 1 });
    expect(assigned.status, JSON.stringify(assigned.body)).toBe(200);
    await rebuildProjection(current.database.admin, [id]);
    const found = await search(panel, { query: 'Przypisana' });
    expect(itemOf([found], number)).toMatchObject({ siteSurvey: null, customer: { id: customerId }, site: { id: site } });
  });
});

describe('the view "Usunięte" shows no location of a survey (EVM-154 AC4; ASVS V8.2.2)', () => {
  it('EVM-154 AC4 a soft deleted and a purged survey have no location, also when a deleted ordinary order on the same page shows that very location', async () => {
    const { panel } = await signIn('administrator');
    const shared = await sql<{ anonymized_at: Date | null; deleted_at: Date | null }>`
      select anonymized_at, deleted_at from sites.sites where id = ${sharedSite}`.execute(current.database.admin);
    expect(shared.rows).toEqual([{ anonymized_at: null, deleted_at: null }]);
    const page = await list(panel, '?view=deleted&limit=100');
    expect(numbersOf([page])).toEqual(expect.arrayContaining([SOFT_DELETED, purgedNumber, DELETED_ORDINARY]));
    for (const number of [SOFT_DELETED, purgedNumber]) {
      const item = itemOf([page], number);
      expect(item.site, number).toBeNull();
      expect(item.siteSurvey, number).toBeNull();
      expect(JSON.stringify(item), number).not.toContain(SHARED_STREET);
    }
    expect(itemOf([page], DELETED_ORDINARY).site).toStrictEqual({
      id: sharedSite,
      siteType: 'single_family_house',
      city: SHARED_CITY,
      street: SHARED_STREET,
      buildingNumber: '2',
    });
    // a page with the surveys only names no location at all
    const single = await everyPage((cursor) => list(panel, withCursor('?view=deleted&sort=number&limit=1', cursor)));
    for (const number of [SOFT_DELETED, purgedNumber]) expect(itemOf(single, number).site, number).toBeNull();
  });

  it('EVM-154 AC4 the Editor and Read-only are 403 for the view; no other view and no search finds a deleted survey', async () => {
    for (const role of ['editor', 'read_only'] as const) {
      const { panel } = await signIn(role);
      const refused = await panel.get(`${PATH}?view=deleted`);
      expect(refused.status, role).toBe(403);
      expect(JSON.stringify(refused.body), role).not.toContain(SHARED_STREET);
    }
    const { panel } = await signIn('administrator');
    for (const query of ['?limit=100', '?view=all_open&limit=100', '?siteSurvey=only&limit=100']) {
      const numbers = numbersOf([await list(panel, query)]);
      expect(numbers, query).not.toContain(SOFT_DELETED);
      expect(numbers, query).not.toContain(purgedNumber);
    }
    const found = numbersOf([await search(panel, { query: 'Wspolna' })]);
    expect(found).toContain(ORDINARY);
    expect(found).not.toContain(SOFT_DELETED);
    expect(found).not.toContain(purgedNumber);
  });
});

describe('Read-only and nobody signed in (EVM-154 AC5; SR-AUTHZ-03, SR-AUTHZ-13)', () => {
  const QUERIES = [
    '',
    '?siteSurvey=only',
    '?siteSurvey=only&sort=siteSurveyExpiresAt',
    '?siteSurvey=exclude',
    '?view=all_open',
    '?status=cancelled',
    '?siteType=multi_family_garage',
    '?sort=number&limit=1',
  ];

  it('EVM-154 AC5 Read-only gets no survey, no address of it and no trace in the paging: the pages are those of a list without surveys', async () => {
    const { panel } = await signIn('read_only');
    for (const query of QUERIES) {
      const pages = await everyPage((cursor) =>
        list(panel, cursor === null ? query : `${query === '' ? '?' : `${query}&`}cursor=${cursor}`),
      );
      const text = JSON.stringify(pages);
      for (const hidden of [SURVEY_STREET, SURVEY_CITY, SURVEY_BUILDING, ...SURVEYS, surveySite, PHONE])
        expect(text, `${query} ${hidden}`).not.toContain(hidden);
      for (const page of pages) expect(Object.keys(page).sort()).toEqual(['items', 'nextCursor']);
    }
    // one order per page: as many pages as visible orders, none of them empty or announced for a survey
    const single = await everyPage((cursor) => list(panel, withCursor('?sort=number&limit=1', cursor)));
    const editor = (await signIn('editor')).panel;
    const ordinary = numbersOf([await list(editor, '?siteSurvey=exclude&sort=number&limit=100')]);
    expect(ordinary).toEqual(expect.arrayContaining([ORDINARY, SECOND_ORDINARY]));
    expect(numbersOf(single)).toEqual(ordinary);
    expect(single).toHaveLength(ordinary.length);
    expect(await list(panel, '?siteSurvey=only&limit=1')).toStrictEqual({ items: [], nextCursor: null });
    expect(await list(panel, '?siteType=multi_family_garage&limit=1')).toStrictEqual({ items: [], nextCursor: null });
    // an ordinary order is unchanged
    expect(itemOf(single, ORDINARY).site).toMatchObject({ street: SHARED_STREET });
  });

  it('EVM-154 AC5 Read-only searching by the address, the city or the number of a survey gets nothing', async () => {
    const { panel } = await signIn('read_only');
    for (const query of ['Lokalizacyjna', SURVEY_CITY, SURVEY]) {
      expect(await search(panel, { query, limit: 1 }), query).toStrictEqual({ items: [], nextCursor: null });
    }
    const shared = await search(panel, { query: 'Wspolna' });
    expect(numbersOf([shared]).sort()).toEqual([ORDINARY, SECOND_ORDINARY]);
  });

  it('EVM-154 AC5 without a session the list and the search are 401 without data; a token of the phone is 403', async () => {
    const anonymous = new PanelClient(current.app.getHttpServer(), PANEL_ORIGIN);
    const user = await createUser(current.database.admin, current.clock, { role: 'editor' });
    const mobile = await createSession(current.database.admin, current.clock, user, { channel: 'mobile' });
    const phone = new PanelClient(current.app.getHttpServer(), PANEL_ORIGIN);
    phone.cookie = mobile.cookie;
    phone.csrfToken = mobile.csrfToken;
    const calls = [
      [() => anonymous.get(PATH), 401],
      [() => anonymous.get(`${PATH}?siteSurvey=only`), 401],
      [() => anonymous.post(SEARCH, { query: 'Lokalizacyjna' }), 401],
      [() => phone.get(PATH), 403],
      [() => phone.get(`${PATH}?siteSurvey=only`), 403],
      [() => phone.post(SEARCH, { query: 'Lokalizacyjna' }), 403],
    ] as const;
    for (const [call, status] of calls) {
      const response = await call();
      expect(response.status).toBe(status);
      const text = JSON.stringify(response.body);
      for (const hidden of [SURVEY_STREET, SURVEY_CITY, SURVEY, 'items']) expect(text, hidden).not.toContain(hidden);
    }
  });
});

describe('the limits and the borders of disclosure (EVM-154 AC6; SR-LOG-02, SR-API-02)', () => {
  const control = () => current.app.get<BulkReadControl>(BULK_READ_CONTROL, { strict: false });

  it('EVM-154 AC6 a page with surveys counts every item once and only the customers as different objects', async () => {
    const { panel, userId } = await signIn();
    const after = vi.spyOn(control(), 'after');
    const distinct = vi.spyOn(control(), 'afterDistinct');
    try {
      const page = await list(panel, '?siteSurvey=only&limit=100');
      expect(page.items.length).toBeGreaterThanOrEqual(3);
      expect(after.mock.calls).toEqual([[userId, page.items.length]]);
      expect(distinct.mock.calls.map((call) => call[2])).toEqual([[]]);
    } finally {
      after.mockRestore();
      distinct.mockRestore();
    }
  });

  it('EVM-154 AC6 a refused request (400, 403, 429) discloses no address and counts nothing', async () => {
    const editor = await signIn();
    const blocked = await signIn();
    control().after(blocked.userId, 10_000);
    const after = vi.spyOn(control(), 'after');
    const distinct = vi.spyOn(control(), 'afterDistinct');
    try {
      const refusals = [
        [await editor.panel.get(`${PATH}?siteSurvey=all`), 400],
        [await editor.panel.post(SEARCH, { query: `${SURVEY_STREET} ${'x'.repeat(100)}` }), 400],
        [await editor.panel.post(SEARCH, { query: SURVEY_STREET, sort: 'siteSurveyExpiresAt' }), 400],
        [await editor.panel.get(`${PATH}?view=deleted`), 403],
        [await blocked.panel.get(`${PATH}?siteSurvey=only`), 429],
        [await blocked.panel.post(SEARCH, { query: SURVEY_STREET }), 429],
      ] as const;
      for (const [response, status] of refusals) {
        expect(response.status, JSON.stringify(response.body)).toBe(status);
        const text = JSON.stringify(response.body);
        for (const hidden of [SURVEY_STREET, 'Lokalizacyjna', SURVEY_CITY, PHONE]) expect(text, hidden).not.toContain(hidden);
      }
      expect(after).not.toHaveBeenCalled();
      expect(distinct).not.toHaveBeenCalled();
    } finally {
      after.mockRestore();
      distinct.mockRestore();
    }
  });

  it('EVM-154 AC6 an answer that fails the contract is 500 without the address, and neither it nor any read above is in the log', async () => {
    const { panel } = await signIn();
    const sites = current.app.get<SiteDirectory>(SITE_DIRECTORY, { strict: false });
    const after = vi.spyOn(control(), 'after');
    const lines = vi
      .spyOn(sites, 'linesOf')
      .mockResolvedValue(new Map([[surveySite, { ...surveyLine(), siteType: 'not-a-type' as never }]]));
    try {
      const failed = await panel.get(`${PATH}?siteSurvey=only`);
      expect(failed.status).toBe(500);
      for (const hidden of [SURVEY_STREET, SURVEY_CITY]) expect(JSON.stringify(failed.body), hidden).not.toContain(hidden);
      expect(after).not.toHaveBeenCalled();
    } finally {
      lines.mockRestore();
      after.mockRestore();
    }
    for (const hidden of [SURVEY_STREET, 'Lokalizacyjna', SURVEY_CITY, SHARED_STREET, PHONE])
      expect(current.logs.text, hidden).not.toContain(hidden);
  });
});
