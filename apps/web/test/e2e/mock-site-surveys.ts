import type { Answer } from './mock-locations.ts';

/**
 * The part of the synthetic API that serves one site survey ("Wizja lokalna", EVM-138): the details of ZL-2026-0049, the assignment of a
 * customer (`PUT …/customer`: `412 version_conflict`, `409 customer_already_set`, `422 customer_unavailable`), the transitions with the rule
 * "Zaakceptowane wymaga klienta" (`409 customer_required`), the rejection with a reason code and the restore (the Administrator with the
 * step-up; the Editor `403`), and the empty reads an ordinary order has (a survey has none of them and the panel must not ask — the spec
 * checks it). The rules of the real server that the browser can feel; the database, the policies and the audit belong to the API tests.
 * Synthetic data only.
 */
export const SURVEY_ID = '01968f3e-0000-7000-8000-00000000d049';
export const SURVEY_NUMBER = 'ZL-2026-0049';
export const SURVEY_PATH = `/work-orders/${SURVEY_ID}`;
const BASE = `/api/v1/work-orders/${SURVEY_ID}`;
const DAY_MS = 86_400_000;

export interface SurveyServer {
  status: 'quoting' | 'on_hold' | 'cancelled' | 'accepted';
  version: number;
  customer: { id: string; displayName: string; phone: string } | null;
  /** A survey while it has a deadline; the assignment ends it (`null`). */
  expiresAt: string | null;
  extensionCount: number;
  requesterPhone: string | null;
  /** The next call of the assignment answers `412` once (somebody changed the order meanwhile). */
  conflictOnce: boolean;
  /** Reasons the rejection was given with, in order. */
  rejections: string[];
  /** The assignment bodies as the server saw them. */
  assignments: Array<{ customerId: string; version: number }>;
  /** The bodies of the extensions (`POST …/site-survey/extensions`, EVM-140 AC6) as the server saw them. */
  extensions: Array<{ reason: string; version: number }>;
  /** EVM-148: the bodies of `POST …/documents` as the server saw them; the answer is `409` with `documentRefusal` as its code (`null` = `500`). */
  documentCreates: Array<Record<string, unknown>>;
  documentRefusal: string | null;
  /** The bodies of POST /site-surveys as the server saw them, with the key of idempotency (EVM-138 AC2). */
  creations: Array<{ body: Record<string, unknown>; key: string | undefined }>;
}

/** Noon UTC of the day `days` from today (a day in Warsaw too): the text "Wygasa za N dni" does not depend on the hour of the run. */
export function deadlineIn(days: number): string {
  const today = new Date().toISOString().slice(0, 10);
  return new Date(Date.parse(`${today}T12:00:00Z`) + days * DAY_MS).toISOString();
}

export function newSurveyServer(daysLeft = 80): SurveyServer {
  return {
    status: 'quoting',
    version: 5,
    customer: null,
    expiresAt: deadlineIn(daysLeft),
    extensionCount: 0,
    requesterPhone: '+48600000002',
    conflictOnce: false,
    rejections: [],
    assignments: [],
    extensions: [],
    creations: [],
    documentCreates: [],
    documentRefusal: null,
  };
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}): Answer => ({
  status,
  headers: { 'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json', 'Cache-Control': 'no-store', ...headers },
  body: JSON.stringify(body),
});

const problem = (status: number, code: string, extra: Record<string, unknown> = {}): Answer =>
  json(status, { type: `/problems/${code}`, title: code, status, code, traceId: 'abcdef0123456789abcdef0123456789', ...extra });

export interface SurveyInput {
  readonly method: string;
  readonly pathname: string;
  readonly body: () => unknown;
  readonly role: 'administrator' | 'editor' | 'read_only';
  readonly csrfOk: boolean;
  readonly stepUpFresh: boolean;
  readonly ifMatch: string | undefined;
  /** The site of the survey as the details carry it, and as the card "Lokalizacja" does. */
  readonly site: Record<string, unknown>;
  readonly siteCard: Record<string, unknown>;
  readonly customerOf: (id: string) => { id: string; displayName: string; phone: string } | undefined;
}

const allowed = (server: SurveyServer, role: SurveyInput['role']): string[] => {
  if (server.customer !== null) return ['in_progress', 'on_hold', 'cancelled'];
  switch (server.status) {
    case 'quoting':
      return ['accepted', 'on_hold', 'cancelled'];
    case 'on_hold':
      return ['quoting', 'cancelled'];
    case 'cancelled':
      return role === 'administrator' ? ['on_hold'] : [];
    case 'accepted':
      return ['in_progress'];
  }
};

function details(server: SurveyServer, input: Pick<SurveyInput, 'role' | 'site'>): Answer {
  return json(
    200,
    {
      id: SURVEY_ID,
      number: SURVEY_NUMBER,
      title: 'Wizja lokalna',
      status: server.status,
      customer: server.customer === null ? null : { id: server.customer.id, displayName: server.customer.displayName },
      site: input.site,
      coordinator: { id: '11111111-1111-4111-8111-111111111111', displayName: 'Anna Testowa' },
      allowedTransitions: allowed(server, input.role),
      version: server.version,
      createdAt: '2026-11-03T10:00:00.000Z',
      origin: 'office',
      siteSurvey:
        server.expiresAt === null
          ? null
          : { expiresAt: server.expiresAt, extensionCount: server.extensionCount, requesterPhone: server.requesterPhone },
    },
    { ETag: `"${String(server.version)}"` },
  );
}

/** `null` — the request is not about this survey. */
export function answerSurveyRoute(server: SurveyServer, input: SurveyInput): Answer | null {
  if (!input.pathname.startsWith(BASE)) return null;
  const part = input.pathname.slice(BASE.length);
  // the survey is invisible to Tylko odczyt: one answer, no trace of it
  if (input.role === 'read_only') return problem(404, 'not_found');
  if (input.method === 'GET') {
    switch (part) {
      case '':
        return details(server, input);
      case '/site':
        return json(200, input.siteCard);
      case '/site-orders':
        return json(200, { total: 0, items: [] });
      case '/media-assets':
        return json(200, { items: [], nextCursor: null });
      case '/documents':
        return json(200, { items: [], nextCursor: null, totalCount: 0 });
      case '/timeline':
        return json(200, { items: [], nextCursor: null });
      case '/customer':
        return server.customer === null
          ? problem(404, 'not_found')
          : json(200, { displayName: server.customer.displayName, phone: server.customer.phone, email: null, anonymized: false });
      case '/procedures':
        return json(200, { items: [], openStageCount: 0 });
      case '/deleted-procedures':
        return json(200, { procedures: [], stages: [], truncated: false });
      case '/payment-milestones':
        return json(200, {
          items: [],
          totals: { unpaid: { amountMinor: 0, currency: 'PLN' }, paid: { amountMinor: 0, currency: 'PLN' } },
        });
      case '/scope-items':
        return json(200, { items: [] });
      default:
        return null;
    }
  }
  if (!input.csrfOk) return problem(403, 'csrf_failed');
  if (part === '/customer' && input.method === 'PUT') {
    const sent = input.body() as { customerId: string; version: number };
    server.assignments.push(sent);
    if (server.customer !== null) return problem(409, 'customer_already_set');
    if (server.status === 'cancelled') return problem(409, 'invalid_state_transition');
    if (server.conflictOnce) {
      server.conflictOnce = false;
      server.version += 1;
      return problem(412, 'version_conflict');
    }
    if (sent.version !== server.version) return problem(412, 'version_conflict');
    const customer = input.customerOf(sent.customerId);
    if (customer === undefined) return problem(422, 'customer_unavailable');
    server.customer = customer;
    server.expiresAt = null;
    server.requesterPhone = null;
    server.version += 1;
    return details(server, input);
  }
  if (part === '/documents' && input.method === 'POST') {
    // EVM-148: the creation of a document is refused with the reason the spec sets; the upload itself belongs to the specs of the media
    server.documentCreates.push(input.body() as Record<string, unknown>);
    return server.documentRefusal === null ? problem(500, 'internal_error') : problem(409, server.documentRefusal);
  }
  if (part === '/site-survey/extensions' && input.method === 'POST') {
    // EVM-140 AC2, AC3: an open survey only (a rejected one is restored, one with a customer is an ordinary order), twice at most,
    // 90 days from the present deadline; the version is in the body.
    const sent = input.body() as { reason: string; version: number };
    server.extensions.push(sent);
    if (server.customer !== null || server.status === 'cancelled' || server.expiresAt === null)
      return problem(409, 'invalid_state_transition');
    if (!['awaiting_client_decision', 'awaiting_community_decision', 'second_visit_needed'].includes(sent.reason)) {
      return problem(400, 'validation_failed', { errors: [{ pointer: '/reason', code: 'invalid_value' }] });
    }
    if (server.extensionCount >= 2) return problem(409, 'extension_limit_reached');
    if (sent.version !== server.version) return problem(412, 'version_conflict');
    server.expiresAt = new Date(Date.parse(server.expiresAt) + 90 * DAY_MS).toISOString();
    server.extensionCount += 1;
    server.version += 1;
    return details(server, input);
  }
  if (part === '/transitions' && input.method === 'POST') {
    const sent = input.body() as { to: string; reasonCode?: string };
    if (input.ifMatch !== `"${String(server.version)}"`) return problem(412, 'version_conflict');
    if (sent.to === 'accepted' && server.customer === null) return problem(409, 'customer_required');
    if (sent.to === 'cancelled') {
      if (sent.reasonCode === undefined)
        return problem(400, 'validation_failed', { errors: [{ pointer: '/reasonCode', code: 'required' }] });
      if (sent.reasonCode !== 'offer_rejected' && sent.reasonCode !== 'customer_withdrew') {
        return problem(400, 'validation_failed', { errors: [{ pointer: '/reasonCode', code: 'invalid_value' }] });
      }
      server.rejections.push(sent.reasonCode);
      server.status = 'cancelled';
      const soon = Date.now() + 14 * DAY_MS;
      server.expiresAt = new Date(Math.min(Date.parse(server.expiresAt ?? ''), soon)).toISOString();
    } else if (sent.to === 'on_hold' && server.status === 'cancelled') {
      if (input.role !== 'administrator') return problem(403, 'forbidden');
      if (!input.stepUpFresh) return problem(403, 'step_up_required');
      server.status = 'on_hold';
      server.expiresAt = new Date(Math.max(Date.parse(server.expiresAt ?? ''), Date.now() + 14 * DAY_MS)).toISOString();
    } else if (allowed(server, input.role).includes(sent.to)) {
      server.status = sent.to as SurveyServer['status'];
    } else {
      return problem(409, 'invalid_state_transition');
    }
    server.version += 1;
    return details(server, input);
  }
  return null;
}

export interface CreateSurveyInput {
  readonly body: () => unknown;
  readonly role: SurveyInput['role'];
  readonly csrfOk: boolean;
  /** `CurrentSession.features.siteSurveys` of the synthetic server. */
  readonly on: boolean;
  readonly key: string | undefined;
  readonly site: Record<string, unknown>;
  readonly siteExists: (id: string) => boolean;
}

const PHONE = /^[0-9+() -]{7,32}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** E.164 of a Polish number as the API saves it: nine digits, `+48…` or `0048…`. */
const normalizePhone = (text: string): string => `+48${text.replace(/\D/g, '').slice(-9)}`;

/**
 * `POST /site-surveys` (EVM-138 AC2): the function off is `404` before the body is read; Tylko odczyt `403`; a site that does not exist
 * `404`; a phone or a keeper that does not fit `400` with a pointer and a code. The synthetic server holds one survey, so a created one
 * is ZL-2026-0049 anew (the browser then opens its details); the identifier the browser sent is kept in `creations`.
 */
export function answerCreateSurvey(server: SurveyServer, input: CreateSurveyInput): Answer {
  if (!input.on) return problem(404, 'not_found');
  if (!input.csrfOk) return problem(403, 'csrf_failed');
  if (input.role === 'read_only') return problem(403, 'forbidden');
  const sent = input.body() as { id?: string; siteId?: string; requesterPhone?: string; assigneeUserId?: string };
  const errors: Array<{ pointer: string; code: string }> = [];
  if (sent.requesterPhone !== undefined && !PHONE.test(sent.requesterPhone))
    errors.push({ pointer: '/requesterPhone', code: 'invalid_format' });
  if (sent.assigneeUserId !== undefined && !UUID.test(sent.assigneeUserId))
    errors.push({ pointer: '/assigneeUserId', code: 'assignee_unavailable' });
  if (errors.length > 0) return problem(400, 'validation_failed', { errors });
  if (sent.siteId === undefined || !input.siteExists(sent.siteId)) return problem(404, 'not_found');
  server.creations.push({ body: sent, key: input.key });
  server.status = 'quoting';
  server.version = 1;
  server.customer = null;
  server.expiresAt = deadlineIn(90);
  server.extensionCount = 0;
  server.requesterPhone = sent.requesterPhone === undefined ? null : normalizePhone(sent.requesterPhone);
  const answered = details(server, { role: input.role, site: input.site });
  return { ...answered, status: 201, headers: { ...answered.headers, Location: `/api/v1/work-orders/${SURVEY_ID}` } };
}

/** The location of a survey in a row of the list (EVM-154): the fields of `WorkOrderListSite` only. */
export const SURVEY_ROW_SITE = {
  id: '01968f3e-0000-7000-8000-00000000bb01',
  siteType: 'multi_family_garage',
  street: 'ul. Wizyjna',
  buildingNumber: '3',
  city: 'Gdańsk',
};

/**
 * A survey as a row of the list of W-10: no customer, its location (`null` — hidden or removed), a deadline `days` from today;
 * `rejected` — "Anulowane". As in the contract, the row has no phone of the requester (`WorkOrderListSiteSurvey`).
 */
export function surveyListRow(
  index: number,
  days: number,
  rejected = false,
  site: typeof SURVEY_ROW_SITE | null = SURVEY_ROW_SITE,
): Record<string, unknown> {
  return {
    id: `01968f3e-0000-7000-8000-0000000d${String(index).padStart(4, '0')}`,
    number: `ZL-2026-${String(index).padStart(4, '0')}`,
    title: 'Wizja lokalna',
    status: rejected ? 'cancelled' : 'quoting',
    customer: null,
    site,
    coordinator: { id: '11111111-1111-4111-8111-111111111111', displayName: 'Anna Testowa' },
    createdAt: '2026-11-03T10:00:00.000Z',
    waiting: null,
    nextDueDate: null,
    hasOverdueStage: false,
    payment: {
      state: 'none',
      invoicedCount: 0,
      invoicedTotal: { amountMinor: 0, currency: 'PLN' },
      overdueTotal: { amountMinor: 0, currency: 'PLN' },
    },
    siteSurvey: { expiresAt: deadlineIn(days), extensionCount: 0 },
  };
}

/** The surveys of the list in the order the API gives: by the deadline with `sort=siteSurveyExpiresAt`, otherwise as they are. */
export function surveysOfList(rows: object[], sort: string | null): object[] {
  if (sort !== 'siteSurveyExpiresAt') return [...rows];
  const at = (row: object): number => Date.parse((row as { siteSurvey: { expiresAt: string } }).siteSurvey.expiresAt);
  return rows.toSorted((a, b) => at(a) - at(b));
}
