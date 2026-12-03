/** Staff CSV import — preview helpers + import response summary. */

import { pickTemplateMeta } from 'src/store/file-response';

export const STAFF_IMPORT_HEADERS = ['name', 'email', 'phone', 'role', 'team', 'branch', 'taxNumber'];

/** Offline fallback only — prefer GET …/staff/import/template → data.url. */
export const STAFF_IMPORT_TEMPLATE_CSV = `${STAFF_IMPORT_HEADERS.join(',')}\n`;

/** Keep the header line only (offline fallback / rare raw-CSV responses). */
export function stripCsvToHeaderOnly(csvText = '') {
  const text = String(csvText || '').replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);
  const header = lines.find((line) => String(line || '').trim());
  return header ? `${header.trim()}\n` : '';
}

/** Save a Blob to disk under `filename`. */
export function saveBlobAsFile(blob, filename = 'download.csv') {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function triggerUrlDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function downloadStaffImportTemplate(filename = 'staff-import-sample.csv') {
  saveBlobAsFile(
    new Blob([STAFF_IMPORT_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' }),
    filename
  );
}

/**
 * Save the template from GET …/staff/import/template.
 * BE returns JSON `{ data: { url, fileName } }` (S3 link) — download that file.
 * Older blob CSV responses are still supported. Returns false when neither shape is present.
 */
export async function saveTemplateResponse(response, fallbackName = 'staff-import-sample.csv') {
  const { url, fileName } = pickTemplateMeta(response?.json, response?.filename || fallbackName);

  // Preferred: hosted template URL from the API (agency / home-care-company).
  if (url) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`template fetch ${res.status}`);
      const blob = await res.blob();
      if (blob?.size) {
        saveBlobAsFile(blob, fileName);
        return true;
      }
    } catch {
      // S3 may block browser CORS — open/download the link directly.
    }
    triggerUrlDownload(url, fileName);
    return true;
  }

  if (response?.blob?.size) {
    const filename = response?.filename || fileName || fallbackName;
    saveBlobAsFile(response.blob, filename);
    return true;
  }

  return false;
}

function detectDelimiter(headerLine = '') {
  let commas = 0;
  let semicolons = 0;
  let inQuotes = false;

  for (let i = 0; i < headerLine.length; i += 1) {
    const char = headerLine[i];
    if (char === '"') {
      if (inQuotes && headerLine[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (inQuotes) continue;
    if (char === ',') commas += 1;
    if (char === ';') semicolons += 1;
  }

  return semicolons > commas ? ';' : ',';
}

function splitCsvLine(line, delimiter = ',') {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function normalizeHeader(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^\uFEFF/, '')
    .replace(/[\s_-]+/g, '');
}

const HEADER_ALIASES = {
  name: ['name', 'fullname', 'staffname', 'worker', 'displayname'],
  firstName: ['firstname', 'first', 'givenname', 'forename'],
  lastName: ['lastname', 'last', 'surname', 'familyname'],
  email: ['email', 'emailaddress', 'mail'],
  phone: ['phone', 'phonenumber', 'mobile', 'tel', 'telephone', 'mobilenumber'],
  role: ['role', 'jobrole', 'jobtitle', 'specialty', 'speciality', 'position', 'specialities'],
  team: ['team', 'teamname', 'group', 'department', 'unit'],
};

function mapHeaderIndexes(headerCells) {
  const normalized = headerCells.map(normalizeHeader);
  const indexes = {};

  Object.entries(HEADER_ALIASES).forEach(([field, aliases]) => {
    const index = normalized.findIndex((cell) => aliases.includes(cell));
    if (index >= 0) indexes[field] = index;
  });

  return indexes;
}

/**
 * Parse CSV text → { rows, errors }
 * Required for preview: name (or first+last) or email.
 * Role/team are optional — the server template is the source of truth for import.
 */
export function parseStaffImportCsv(text = '') {
  const lines = String(text || '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    return { rows: [], errors: ['File is empty'] };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headerCells = splitCsvLine(lines[0], delimiter);
  const indexes = mapHeaderIndexes(headerCells);

  if (
    indexes.name == null &&
    indexes.email == null &&
    indexes.firstName == null &&
    indexes.lastName == null
  ) {
    return {
      rows: [],
      errors: ['CSV must include a name or email column (or first name + last name)'],
    };
  }

  const rows = [];
  const errors = [];

  lines.slice(1).forEach((line, lineIndex) => {
    const cells = splitCsvLine(line, delimiter);
    const get = (field) => {
      const index = indexes[field];
      return index == null ? '' : String(cells[index] || '').trim();
    };

    const firstName = get('firstName');
    const lastName = get('lastName');
    const combinedName = [firstName, lastName].filter(Boolean).join(' ').trim();
    const name = get('name') || combinedName;
    const email = get('email').toLowerCase();
    const phone = get('phone');
    const role = get('role');
    const team = get('team') || role;

    if (!name && !email) {
      errors.push(`Row ${lineIndex + 2}: missing name and email`);
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(`Row ${lineIndex + 2}: invalid email (${email})`);
      return;
    }

    if (!role && !team) {
      errors.push(
        `Row ${lineIndex + 2}: no role/specialty/team — import may still work if the server template does not require it`
      );
    }

    rows.push({
      name: name || email,
      email,
      phone,
      role: role || team || '',
      team: team || role || 'General',
    });
  });

  return { rows, errors };
}

function toCount(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (Array.isArray(value)) return value.length;
  return null;
}

function collectImportErrorRows(source) {
  if (!source) return [];
  if (typeof source === 'string' && source.trim()) {
    return [{ row: null, email: '', name: '', message: source.trim() }];
  }
  if (!Array.isArray(source)) return [];

  return source
    .map((item) => {
      if (typeof item === 'string') {
        const message = item.trim();
        return message ? { row: null, email: '', name: '', message } : null;
      }
      if (!item || typeof item !== 'object') return null;
      const message = String(item.message || item.msg || item.error || item.reason || '').trim();
      if (!message) return null;
      const rowRaw = item.row ?? item.rowNumber ?? item.line ?? item.index;
      const row =
        typeof rowRaw === 'number' && Number.isFinite(rowRaw)
          ? rowRaw
          : rowRaw != null && String(rowRaw).trim() !== '' && Number.isFinite(Number(rowRaw))
            ? Number(rowRaw)
            : null;
      return {
        row,
        email: String(item.email || item.Email || '').trim(),
        name: String(item.name || item.Name || item.fullName || '').trim(),
        message,
      };
    })
    .filter(Boolean);
}

function formatImportErrorRow(error) {
  if (!error) return '';
  if (typeof error === 'string') return error.trim();
  const bits = [];
  if (error.row != null) bits.push(`Row ${error.row}`);
  if (error.name) bits.push(error.name);
  if (error.email) bits.push(error.email);
  const where = bits.length ? `${bits.join(' · ')}: ` : '';
  return `${where}${error.message || ''}`.trim();
}

function collectImportErrors(source) {
  return collectImportErrorRows(source).map(formatImportErrorRow).filter(Boolean);
}

function countResultsByAction(results = [], action = '') {
  const needle = String(action || '').trim().toLowerCase();
  if (!needle || !Array.isArray(results)) return 0;
  return results.filter((row) => String(row?.action || '').trim().toLowerCase() === needle).length;
}

function formatResultMessage(row) {
  if (!row || typeof row !== 'object') return '';
  const bits = [];
  if (row.row != null) bits.push(`Row ${row.row}`);
  if (row.name) bits.push(row.name);
  if (row.email) bits.push(row.email);
  const where = bits.length ? `${bits.join(' · ')}: ` : '';
  return `${where}${row.message || row.action || ''}`.trim();
}

/**
 * Normalize Tempy staff CSV import payloads:
 * `{ data: { imported, failed, errors, summary: { created, skipped, ... }, results } }`
 * including 201 / 207 multi-status responses.
 */
export function summarizeStaffImportResponse(response) {
  const root = response && typeof response === 'object' ? response : {};
  const data =
    root.data && typeof root.data === 'object' && !Array.isArray(root.data) ? root.data : root;
  const summaryObj =
    data.summary && typeof data.summary === 'object' && !Array.isArray(data.summary)
      ? data.summary
      : root.summary && typeof root.summary === 'object' && !Array.isArray(root.summary)
        ? root.summary
        : {};
  const results = Array.isArray(data.results)
    ? data.results
    : Array.isArray(root.results)
      ? root.results
      : [];

  const createdFromResults = countResultsByAction(results, 'created') + countResultsByAction(results, 'invited');
  const skippedFromResults = countResultsByAction(results, 'skipped');
  const failedFromResults =
    countResultsByAction(results, 'failed') + countResultsByAction(results, 'error');

  let imported = toCount(data.imported ?? data.importedCount ?? data.successCount);
  if (imported == null) imported = toCount(summaryObj.created ?? summaryObj.invited ?? summaryObj.imported);
  if (imported == null && createdFromResults) imported = createdFromResults;
  if (imported == null && Array.isArray(data.createdStaff)) imported = data.createdStaff.length;

  let failed = toCount(data.failed ?? data.failedCount ?? data.errorCount);
  if (failed == null) failed = toCount(summaryObj.failed);
  if (failed == null && failedFromResults) failed = failedFromResults;

  let skipped = toCount(summaryObj.skipped ?? summaryObj.skippedCount ?? data.skipped);
  if (skipped == null && skippedFromResults) skipped = skippedFromResults;

  const total = toCount(summaryObj.total) ?? toCount(data.total);

  const errorRows = [
    ...collectImportErrorRows(data.errors),
    ...collectImportErrorRows(data.failedRows),
    ...collectImportErrorRows(data.failures),
    ...collectImportErrorRows(root.errors),
    ...results
      .filter((row) => {
        const action = String(row?.action || '').trim().toLowerCase();
        return action === 'failed' || action === 'error';
      })
      .map((row) => ({
        row: row.row ?? null,
        email: String(row.email || '').trim(),
        name: String(row.name || '').trim(),
        message: String(row.message || 'Import failed').trim(),
      })),
  ];

  const errors = errorRows.map(formatImportErrorRow).filter(Boolean);
  if (failed == null && errorRows.length) failed = errorRows.length;

  const skipMessages = results
    .filter((row) => String(row?.action || '').trim().toLowerCase() === 'skipped')
    .map(formatResultMessage)
    .filter(Boolean);

  const message = String(root.message || data.message || '').trim();
  const importedCount = imported ?? 0;
  const failedCount = failed ?? 0;
  const skippedCount = skipped ?? 0;
  const hasExplicitCounts = imported != null || failed != null || skipped != null || results.length > 0;

  let outcome = 'unknown';
  if (hasExplicitCounts) {
    if (importedCount > 0 && (failedCount > 0 || skippedCount > 0 || errors.length > 0)) {
      outcome = 'partial';
    } else if (importedCount > 0) {
      outcome = 'success';
    } else if (skippedCount > 0 && failedCount === 0 && errors.length === 0) {
      outcome = 'skipped';
    } else {
      outcome = 'failed';
    }
  } else if (errors.length) {
    outcome = 'failed';
  }

  return {
    imported: importedCount,
    failed: failedCount,
    skipped: skippedCount,
    total: total ?? importedCount + failedCount + skippedCount,
    created: toCount(summaryObj.created) ?? importedCount,
    invited: toCount(summaryObj.invited) ?? 0,
    errors,
    errorRows,
    skipMessages,
    results,
    message,
    hasExplicitCounts,
    outcome,
  };
}

function isSampleTemplateSkip(summary) {
  const haystack = [...(summary.skipMessages || []), summary.message || '']
    .join(' ')
    .toLowerCase();
  return haystack.includes('sample row') || haystack.includes('from the template');
}

/** Shared toasts for agency / HCC staff CSV import. Returns `{ ok, summary }`. */
export function notifyStaffImportSummary(summary, { toast, fallbackRowCount = 0 } = {}) {
  if (!toast || typeof toast.success !== 'function') {
    return { ok: false, summary };
  }

  if (
    summary.outcome === 'failed' ||
    (summary.hasExplicitCounts && summary.imported === 0 && summary.outcome !== 'skipped')
  ) {
    const detail =
      summary.errors[0] ||
      (summary.message && !/completed/i.test(summary.message) ? summary.message : '') ||
      'No staff were imported. Check the errors and upload the file again.';
    toast.error(detail);
    if (summary.errors.length > 1) {
      toast.warning(`${summary.errors.length} row errors — first: ${summary.errors[0]}`);
    }
    return { ok: false, summary };
  }

  if (summary.outcome === 'skipped') {
    if (isSampleTemplateSkip(summary)) {
      toast.warning(
        `0 imported — the server skipped ${summary.skipped} sample template row${
          summary.skipped === 1 ? '' : 's'
        }. Replace them with real staff details (new emails) and import again.`
      );
    } else {
      toast.warning(
        summary.skipMessages[0] ||
          `0 imported — ${summary.skipped} row${summary.skipped === 1 ? '' : 's'} skipped (already on your staff list).`
      );
    }
    return { ok: false, summary };
  }

  if (summary.outcome === 'success' || summary.outcome === 'partial') {
    const failedBit = summary.failed > 0 ? ` · ${summary.failed} failed` : '';
    const skippedBit = summary.skipped > 0 ? ` · ${summary.skipped} skipped` : '';
    toast.success(
      `Imported ${summary.imported} staff${failedBit}${skippedBit}. Imported staff stay Pending until they accept.`
    );
  } else {
    toast.success(
      summary.message ||
        `Import finished for ${fallbackRowCount} row${fallbackRowCount === 1 ? '' : 's'}. Check Staff including Pending.`
    );
  }

  if (summary.errors.length && summary.imported > 0) {
    toast.warning(
      summary.errors.length === 1
        ? summary.errors[0]
        : `${summary.failed || summary.errors.length} failed — ${summary.errors[0]}`
    );
  }

  return { ok: true, summary };
}
