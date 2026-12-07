/**
 * Defer AWS uploads until Save: keep File / pending markers in form state,
 * preview locally, upload only when flushing before API submit.
 */

export function isPendingUploadFile(value) {
  if (!value) return false;
  if (typeof File !== 'undefined' && value instanceof File) return true;
  if (typeof File !== 'undefined' && value?.pendingFile instanceof File) return true;
  if (typeof File !== 'undefined' && value?.file instanceof File) return true;
  return Boolean(value?.pending);
}

export function getPendingUploadFile(value) {
  if (!value) return null;
  if (typeof File !== 'undefined' && value instanceof File) return value;
  if (typeof File !== 'undefined' && value?.pendingFile instanceof File) return value.pendingFile;
  if (typeof File !== 'undefined' && value?.file instanceof File) return value.file;
  return null;
}

export function createPendingUpload(file, extras = {}) {
  if (!file) return null;
  const preview =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
      ? URL.createObjectURL(file)
      : '';
  const name = String(file.name || extras.name || 'file').trim() || 'file';

  return {
    pending: true,
    pendingFile: file,
    preview,
    name,
    originalName: name,
    fileName: name,
    // Keep File metadata so MultiFilePreview / fileData work without unwrapping.
    size: Number(file.size) || 0,
    type: String(file.type || ''),
    path: String(file.name || name),
    lastModified: file.lastModified,
    ...extras,
  };
}

/** Safe preview URL for File, pending upload marker, remote url, or plain string. */
export function getUploadPreviewUrl(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value?.preview === 'string' && value.preview) return value.preview;
  const file = getPendingUploadFile(value);
  if (file && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      return URL.createObjectURL(file);
    } catch {
      return '';
    }
  }
  return String(value?.fileUrl || value?.url || '').trim();
}

export function revokePendingUploadPreview(value) {
  const preview =
    typeof value === 'object' && value && !(value instanceof File) ? value.preview : '';
  if (typeof preview === 'string' && preview.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(preview);
    } catch {
      // ignore
    }
  }
}

function mapUploadResult(result, file) {
  const url = String(result?.fileUrl || result?.url || result?.file || '').trim();
  const key = String(
    (typeof result?.file === 'string' && !/^https?:\/\//i.test(result.file) ? result.file : '') ||
      result?.file ||
      url
  ).trim();
  const name = String(result?.name || result?.originalName || file?.name || 'file').trim();

  return {
    file: key || url,
    fileUrl: url || key,
    url: url || key,
    name,
    originalName: name,
    fileName: name,
  };
}

/**
 * Upload a single pending value; leave already-remote values unchanged.
 * @param {any} value
 * @param {(file: File) => { unwrap: () => Promise<any> }} uploadAwsFile RTK mutation trigger
 */
export async function flushPendingUpload(value, uploadAwsFile) {
  const file = getPendingUploadFile(value);
  if (!file) return value;

  if (typeof uploadAwsFile !== 'function') {
    throw new Error('Upload is not available.');
  }

  const result = await uploadAwsFile(file).unwrap();
  const mapped = mapUploadResult(result, file);
  if (!mapped.file && !mapped.fileUrl) {
    throw new Error('Upload succeeded but no file URL was returned.');
  }

  revokePendingUploadPreview(value);
  return mapped;
}

export async function flushPendingUploadList(values, uploadAwsFile) {
  const list = Array.isArray(values) ? values : [];
  const next = [];
  for (const item of list) {
    next.push(await flushPendingUpload(item, uploadAwsFile));
  }
  return next;
}

/** Prefer a displayable URL/string from flushed or remote media. */
export function toUploadedUrlString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (isPendingUploadFile(value)) return '';
  return String(value.fileUrl || value.url || value.file || value.preview || '').trim();
}

/**
 * Flush common media fields on a form/draft object before API submit.
 * Returns a shallow copy — original form state is preserved on failure.
 */
export async function flushPendingMediaFields(data = {}, uploadAwsFile, fieldNames = []) {
  const next = { ...data };
  for (const field of fieldNames) {
    if (!(field in next)) continue;
    const current = next[field];
    if (Array.isArray(current)) {
      next[field] = await flushPendingUploadList(current, uploadAwsFile);
    } else {
      next[field] = await flushPendingUpload(current, uploadAwsFile);
    }
  }
  return next;
}

/** Job draft: upload queued image + care docs, keep draft intact if upload fails. */
export async function flushJobDraftMedia(draft = {}, uploadAwsFile) {
  const next = { ...draft };

  if (isPendingUploadFile(next.image)) {
    const uploaded = await flushPendingUpload(next.image, uploadAwsFile);
    next.image = toUploadedUrlString(uploaded) || uploaded?.fileUrl || uploaded?.file || '';
  }

  if (Array.isArray(next.careDocuments) && next.careDocuments.length) {
    const docs = await flushPendingUploadList(next.careDocuments, uploadAwsFile);
    next.careDocuments = docs.map((doc, index) => ({
      id: doc.id || `doc-${index}`,
      name: doc.name || doc.originalName || doc.fileName || 'file',
      url: toUploadedUrlString(doc) || doc.url || '',
      fileUrl: doc.fileUrl || toUploadedUrlString(doc) || '',
      uploadedAt: doc.uploadedAt || new Date().toISOString(),
    }));
  }

  return next;
}
