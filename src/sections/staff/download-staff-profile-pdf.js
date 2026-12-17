import { API_ROUTES } from 'src/store/apiRoutes';
import { readAuthCookie } from 'src/auth/utils/auth-token-storage';

// ----------------------------------------------------------------------

function safeFilename(name) {
  const base = String(name || 'staff-profile')
    .trim()
    .replace(/[^\w\s.-]+/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80);
  const cleaned = base || 'staff-profile';
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function filenameFromDisposition(header) {
  if (!header) return '';
  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim().replace(/"/g, ''));
    } catch {
      return utfMatch[1].trim().replace(/"/g, '');
    }
  }
  const plainMatch = /filename="?([^";]+)"?/i.exec(header);
  return plainMatch?.[1]?.trim() || '';
}

function authToken() {
  try {
    return (
      sessionStorage.getItem('jwt_access_token') ||
      localStorage.getItem('jwt_access_token') ||
      readAuthCookie() ||
      ''
    );
  } catch {
    return '';
  }
}

function apiBaseUrl() {
  return String(import.meta.env.VITE_BASE_URL || '').replace(/\/$/, '');
}

/**
 * S3 has no CORS headers, so the browser cannot read the file for a Downloads
 * save. Route bucket URLs through the Vite `/s3-media` proxy (same as voice notes)
 * so fetch is same-origin and we can build a blob download.
 */
function toSameOriginS3Url(url = '') {
  try {
    const assetBase = String(import.meta.env.VITE_ASSET_URL || '').replace(/\/$/, '');
    const parsed = new URL(url, window.location.origin);
    const assetHost = assetBase
      ? new URL(assetBase).host
      : 'tempys3-bucket.s3.eu-west-2.amazonaws.com';
    if (parsed.host !== assetHost && !/amazonaws\.com$/i.test(parsed.host)) {
      return url;
    }
    return `/s3-media${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

/** Save a Blob so it always appears under the browser Downloads list. */
function savePdfBlob(blob, filename) {
  const pdfBlob =
    blob.type && String(blob.type).includes('pdf')
      ? blob
      : new Blob([blob], { type: 'application/pdf' });

  const objectUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename || 'staff-profile.pdf';
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }, 1500);
}

/**
 * Fetch remote file bytes and save to Downloads.
 * Returns true on success.
 */
async function trySaveRemotePdf(url, filename) {
  const fetchUrl = toSameOriginS3Url(url);
  const response = await fetch(fetchUrl, {
    method: 'GET',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Could not download PDF (${response.status})`);
  }

  const blob = await response.blob();
  if (!blob || blob.size === 0) {
    throw new Error('PDF file was empty.');
  }

  savePdfBlob(blob, filename);
  return true;
}

/**
 * Download a file URL (S3 or absolute) into the browser Downloads folder.
 */
export async function downloadStaffProfilePdfFromUrl(pdfUrl, { name, fileName } = {}) {
  const url = String(pdfUrl || '').trim();
  if (!url) {
    throw new Error('PDF link is not available yet.');
  }

  const filename = fileName || safeFilename(name);

  // Must fetch → blob → object URL so the file lands in Downloads.
  // Plain <a target=_blank> only opens a tab and skips the Downloads list.
  try {
    await trySaveRemotePdf(url, filename);
    return;
  } catch (error) {
    // Same-origin / API URLs may need auth
    const token = authToken();
    if (token && !/amazonaws\.com/i.test(url)) {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(error?.message || `Could not download PDF (${response.status})`);
      }
      const blob = await response.blob();
      savePdfBlob(blob, filenameFromDisposition(response.headers.get('Content-Disposition')) || filename);
      return;
    }
    throw error;
  }
}

/**
 * Nurse → pass userId. Agency / Home Care Company → pass staff (nurse) id.
 * GET /profile-sheet/:id/pdf → { data: { url, fileName } } then save file to Downloads.
 */
export async function downloadProfileSheetById(profileId, { name } = {}) {
  const id = String(profileId || '').trim();
  if (!id) {
    throw new Error('Missing profile id for PDF download.');
  }

  const base = apiBaseUrl();
  if (!base) {
    throw new Error('API base URL is not configured.');
  }

  const endpoint = `${base}${API_ROUTES.PROFILE_SHEET_PDF(id)}`;
  const headers = {
    Accept: 'application/pdf, application/octet-stream, application/json',
  };
  const token = authToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    method: 'GET',
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Could not create profile PDF (${response.status})`;
    try {
      const errJson = await response.json();
      message = errJson?.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  const contentType = String(response.headers.get('content-type') || '').toLowerCase();
  const fallbackName = safeFilename(name);

  // Prefer direct PDF bytes from our API (always lands in Downloads)
  if (
    contentType.includes('application/pdf') ||
    contentType.includes('application/octet-stream') ||
    contentType.includes('binary')
  ) {
    const blob = await response.blob();
    savePdfBlob(
      blob,
      filenameFromDisposition(response.headers.get('Content-Disposition')) || fallbackName
    );
    return;
  }

  const json = await response.json();
  const fileUrl = String(json?.data?.url || json?.url || '').trim();
  const fileName = String(json?.data?.fileName || json?.fileName || '').trim() || fallbackName;

  if (!fileUrl) {
    throw new Error(json?.message || 'PDF link was not returned by the server.');
  }

  // S3 URL → /s3-media proxy → blob → Downloads (avoids S3 CORS + blank tab)
  await trySaveRemotePdf(fileUrl, fileName);
}

/**
 * Resolve which id to send: nurse uses userId; agency/HCC use staff (nurse) id.
 */
export function resolveProfileSheetId({ role, userId, staffId, staff }) {
  const nurseId = String(
    staffId || staff?.staffId || staff?.nurseId || staff?.userId || ''
  ).trim();
  const selfId = String(userId || '').trim();
  const membershipId = String(staff?.id || staff?.membershipId || '').trim();

  const normalized = String(role || '').toLowerCase();
  const isNurse =
    normalized === 'nurse' ||
    normalized === 'staff_member' ||
    normalized === 'staff-member' ||
    normalized === 'staff';

  if (isNurse) {
    return selfId || nurseId;
  }

  return nurseId || membershipId || selfId;
}

export async function downloadStaffProfilePdf(options = {}) {
  if (options.profileId) {
    return downloadProfileSheetById(options.profileId, { name: options.name });
  }
  if (options.pdfUrl) {
    return downloadStaffProfilePdfFromUrl(options.pdfUrl, {
      name: options.name,
      fileName: options.fileName,
    });
  }
  throw new Error('PDF link is not available yet.');
}
