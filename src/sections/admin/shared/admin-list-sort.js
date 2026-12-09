/**
 * Newest-first ordering for admin dashboard listings.
 * Prefer ISO/date fields; fall back to id (Mongo ObjectIds roughly increase with time).
 */

function toTimestamp(value) {
  if (value == null || value === '') return 0;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function pickTimestamp(item, dateKeys) {
  if (!item || typeof item !== 'object') return 0;
  for (const key of dateKeys) {
    const ts = toTimestamp(item[key]);
    if (ts) return ts;
  }
  // Nested raw payloads sometimes keep createdAt on `raw`.
  if (item.raw && typeof item.raw === 'object') {
    for (const key of dateKeys) {
      const ts = toTimestamp(item.raw[key]);
      if (ts) return ts;
    }
  }
  return 0;
}

const DEFAULT_DATE_KEYS = [
  'registeredAt',
  'createdAt',
  'createdAtRaw',
  'updatedAt',
  'paidAt',
  'payoutAt',
  'submittedAt',
  'date',
];

/** Stable newest → oldest sort (does not mutate). */
export function sortNewestFirst(items, dateKeys = DEFAULT_DATE_KEYS) {
  if (!Array.isArray(items) || items.length < 2) return Array.isArray(items) ? items : [];

  return [...items].sort((a, b) => {
    const tb = pickTimestamp(b, dateKeys);
    const ta = pickTimestamp(a, dateKeys);
    if (tb !== ta) return tb - ta;
    return String(b?.id || b?._id || '').localeCompare(String(a?.id || a?._id || ''));
  });
}

/** Query params many Tempy admin list endpoints accept (extras are ignored if unsupported). */
export function withNewestFirstSortParams(params = {}) {
  return {
    ...params,
    sortBy: params.sortBy || 'createdAt',
    sortOrder: params.sortOrder || 'desc',
    orderBy: params.orderBy || 'createdAt',
    order: params.order || 'desc',
  };
}
