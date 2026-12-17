import { format, isValid } from 'date-fns';

/** Active check statuses — another link must not be sent while these are open. */
export const TRUST_ID_IN_FLIGHT_STATUSES = ['link_sent', 'processing', 'in_review'];

/** Statuses where the nurse can start (or restart) verification. */
export const TRUST_ID_RETRY_STATUSES = ['link_expired', 'cancelled', 'failed'];

export function asTrustIdObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

/** Prefer live status payload; fall back to login/profile `accountState.verificationStatus.trustId`. */
export function pickTrustIdFromUser(user) {
  const accountState = asTrustIdObject(user?.accountState);
  const verification = asTrustIdObject(accountState.verificationStatus || user?.verificationStatus);
  return asTrustIdObject(verification.trustId || accountState.trustId || user?.trustId);
}

/**
 * Nurse can bid/work when TrustID is verified.
 * Prefer `trustId.isVerified`; fall back to legacy `cleared`.
 */
export function isTrustIdVerified(trustIdOrUser) {
  if (!trustIdOrUser) return false;

  const looksLikeTrustId =
    typeof trustIdOrUser === 'object' &&
    ('isVerified' in trustIdOrUser ||
      'cleared' in trustIdOrUser ||
      'checkStatus' in trustIdOrUser ||
      'rightToWork' in trustIdOrUser ||
      'dbs' in trustIdOrUser);

  const trustId = looksLikeTrustId
    ? asTrustIdObject(trustIdOrUser)
    : pickTrustIdFromUser(trustIdOrUser);

  if (typeof trustId.isVerified === 'boolean') return trustId.isVerified;
  return Boolean(trustId.cleared);
}

/** @deprecated Prefer `isTrustIdVerified` — kept as alias for existing call sites. */
export function isTrustIdCleared(trustIdOrUser) {
  return isTrustIdVerified(trustIdOrUser);
}

export function pickTrustIdTranslationKey(error) {
  const data = error?.data ?? error?.cause?.data ?? {};
  const nested = data?.data && typeof data.data === 'object' ? data.data : {};
  return String(
    data?.translationKey || nested?.translationKey || data?.error || nested?.error || ''
  )
    .trim()
    .toLowerCase();
}

export function messageForTrustIdError(error, fallback = '') {
  const key = pickTrustIdTranslationKey(error);
  const messages = {
    direct_debit_mandate_required: 'Set up Direct Debit before starting TrustID verification.',
    payment_failed: 'Payment failed. Check your bank details and try again.',
    trustid_check_in_progress: 'A TrustID check is already in progress.',
    trustid_manual_review_pending: 'Your documents are already under review.',
    trustid_already_verified: 'You are already verified.',
    trustid_link_failed:
      'Could not send the TrustID link. Please try again later. Any fee has been refunded.',
    manual_rtw_documents_required: 'Upload at least one Right to Work document.',
    manual_dbs_certificate_required: 'Upload your DBS certificate.',
  };
  return messages[key] || fallback;
}

export function formatTrustIdDate(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? format(date, 'dd MMM yyyy') : String(value);
}

export function formatTrustIdDateTime(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? format(date, 'dd MMM yyyy HH:mm') : String(value);
}

export function formatRightToWorkLabel(rightToWork = {}) {
  const status = String(rightToWork?.status || rightToWork?.outcome || '')
    .trim()
    .toLowerCase();
  if (status === 'continuous') return 'Approved';
  if (status === 'time_limited') {
    const until = formatTrustIdDate(rightToWork.followUpDate);
    return until ? `Approved until ${until}` : 'Approved (time-limited)';
  }
  if (status === 'rejected') return 'Not approved – contact support';
  if (status === 'none' || status === 'not_started' || !status) return 'Not started';
  return 'Pending';
}

export function formatDbsLabel(dbs = {}) {
  const status = String(dbs?.status || dbs?.stage || '')
    .trim()
    .toLowerCase();
  if (status === 'none' || status === 'not_started' || status === 'ready_to_submit' || !status) {
    return status === 'ready_to_submit' ? 'Pending' : 'Not started';
  }
  if (status === 'submitted') return 'In progress';
  if (status === 'clear') return 'Clear';
  if (status === 'not_clear' || status === 'rejected' || status === 'withdrawn') {
    return 'Contact support';
  }
  return 'Pending';
}

export function formatCheckStatusLabel(status = '') {
  const key = String(status || '')
    .trim()
    .toLowerCase();
  const labels = {
    none: 'Not started',
    link_sent: 'Link sent',
    processing: 'Processing',
    in_review: 'In review',
    completed: 'Completed',
    link_expired: 'Link expired',
    cancelled: 'Cancelled',
    failed: 'Failed',
  };
  return labels[key] || (key ? key.replace(/_/g, ' ') : '—');
}

/**
 * Nurse verification page mode from status payload.
 * @returns {'verified'|'verify'|'link_sent'|'processing'|'manual_review'|'results'}
 */
export function resolveNurseVerificationMode({
  trustId,
  latestCheck,
  manualReviewPending,
} = {}) {
  if (isTrustIdVerified(trustId)) return 'verified';
  if (manualReviewPending) return 'manual_review';

  const status = String(latestCheck?.status || trustId?.checkStatus || '')
    .trim()
    .toLowerCase();

  if (status === 'link_sent') return 'link_sent';
  if (status === 'processing') return 'processing';
  if (status === 'in_review') return 'manual_review';
  if (status === 'completed') return 'results';
  if (!status || status === 'none' || TRUST_ID_RETRY_STATUSES.includes(status)) return 'verify';
  return 'verify';
}

export function isTrustIdVerificationError(message = '') {
  return /right to work|dbs check|trust\s*id|not complete yet/i.test(String(message || ''));
}

/** Normalize one check / verification row from admin or nurse TrustID payloads. */
export function mapTrustIdCheckFromApi(check = {}) {
  const source = asTrustIdObject(check);
  if (!Object.keys(source).length) return {};

  const rtw = asTrustIdObject(source.rightToWork || source.rtw);
  const dbs = asTrustIdObject(source.dbs);
  const guestLink = asTrustIdObject(source.guestLink);
  const manual = asTrustIdObject(source.manual);
  const outcome = String(rtw.outcome || rtw.status || '').trim();
  const stage = String(dbs.stage || dbs.status || '').trim();

  return {
    ...source,
    _id: source._id || source.id || '',
    id: source._id || source.id || '',
    provider: String(source.provider || '').trim(),
    status: String(source.status || source.overallStatus || '').trim(),
    containerId: source.containerId || null,
    needsAdminReview: Boolean(source.needsAdminReview),
    sentAt: guestLink.sentAt || source.sentAt || source.createdAt || null,
    expiresAt: guestLink.expiresAt || source.expiresAt || null,
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
    rightToWork: {
      ...rtw,
      status: outcome || String(rtw.status || '').trim(),
      outcome: outcome || String(rtw.outcome || '').trim(),
      followUpDate: rtw.followUpDate ?? null,
      valid: rtw.valid,
      decidedAt: rtw.decidedAt || null,
      restrictions: rtw.restrictions || '',
      notes: rtw.notes || '',
    },
    dbs: {
      ...dbs,
      status: stage || String(dbs.status || '').trim(),
      stage: stage || String(dbs.stage || '').trim(),
      certificateNumber: dbs.certificateNumber ?? null,
      completedAt: dbs.completedAt || null,
      reference: dbs.reference || null,
      submittedAt: dbs.submittedAt || null,
      submissionError: dbs.submissionError || '',
      trustIdStatus: dbs.trustIdStatus || null,
    },
    manual,
    guestLink,
    payment: asTrustIdObject(source.payment),
  };
}

function normalizeTrustIdSummary(raw = {}) {
  const trustId = asTrustIdObject(raw);
  const isVerified =
    typeof trustId.isVerified === 'boolean' ? trustId.isVerified : Boolean(trustId.cleared);

  return {
    ...trustId,
    isVerified,
    cleared: typeof trustId.cleared === 'boolean' ? trustId.cleared : isVerified,
  };
}

/**
 * GET status / admin user payload, and POST manual `{ verification, trustId }` shape.
 * Always surfaces `verification` inside `checks` so the UI can render the new row immediately.
 */
export function mapTrustIdStatusPayload(response) {
  const payload = response?.data && typeof response.data === 'object' ? response.data : response || {};
  let checks = Array.isArray(payload.checks) ? payload.checks.map(mapTrustIdCheckFromApi) : [];

  const verification = mapTrustIdCheckFromApi(payload.verification);
  if (verification._id) {
    const exists = checks.some((row) => String(row._id || row.id) === String(verification._id));
    if (!exists) checks = [verification, ...checks];
    else {
      checks = checks.map((row) =>
        String(row._id || row.id) === String(verification._id) ? verification : row
      );
    }
  }

  const latestRaw = payload.latestCheck || (verification._id ? verification : null) || checks[0] || null;
  const latestCheck = mapTrustIdCheckFromApi(latestRaw);
  const feeRaw = payload.fee;
  const feeAmount =
    feeRaw && typeof feeRaw === 'object'
      ? Number(feeRaw.amount ?? feeRaw.fee ?? 0)
      : Number(feeRaw ?? 0);

  return {
    trustId: normalizeTrustIdSummary(payload.trustId),
    latestCheck,
    checks,
    verification: verification._id ? verification : null,
    fee: Number.isFinite(feeAmount) ? feeAmount : 0,
    isDirectDebitSetup: Boolean(payload.isDirectDebitSetup),
    manualReviewPending: Boolean(payload.manualReviewPending),
    message: String(response?.message || payload.message || '').trim(),
  };
}

export function mapTrustIdFeePayload(response) {
  const payload = response?.data && typeof response.data === 'object' ? response.data : response || {};
  const fee = asTrustIdObject(payload.fee);
  const amount = Number(fee.amount ?? payload.amount ?? payload.fee ?? 0);
  return {
    amount: Number.isFinite(amount) ? amount : 0,
    source: String(fee.source || payload.source || '').trim(),
    message: String(response?.message || payload.message || '').trim(),
  };
}

export function canAdminSendTrustIdLink(checks = []) {
  return !checks.some((check) => TRUST_ID_IN_FLIGHT_STATUSES.includes(String(check?.status || '').toLowerCase()));
}

export function isManualTrustIdCheck(check) {
  return String(check?.provider || '')
    .trim()
    .toLowerCase() === 'manual';
}

export function canAdminReviewManualCheck(check) {
  if (!check) return false;
  const status = String(check.status || '')
    .trim()
    .toLowerCase();
  if (check.needsAdminReview) return true;
  if (status !== 'in_review') return false;
  return isManualTrustIdCheck(check) || Boolean(check?.manual?.rightToWork || check?.manual?.dbs);
}

export function canAdminRefreshCheck(check) {
  if (isManualTrustIdCheck(check)) return false;
  const status = String(check?.status || '')
    .trim()
    .toLowerCase();
  return status === 'processing' || status === 'in_review' || status === 'completed';
}

export function canAdminCancelCheck(check) {
  return String(check?.status || '')
    .trim()
    .toLowerCase() === 'link_sent';
}

export function canAdminDownloadReport(check) {
  return Boolean(check?.containerId);
}

/**
 * Submit DBS only after a real TrustID check finished and DBS is waiting.
 * Manual records / checks the worker never started → BE 409
 * "The worker has not started this verification yet."
 */
export function canAdminSubmitDbs(check) {
  if (isManualTrustIdCheck(check)) return false;
  if (!check?.containerId) return false;

  const status = String(check?.status || '')
    .trim()
    .toLowerCase();
  const stage = String(check?.dbs?.stage || check?.dbs?.status || '')
    .trim()
    .toLowerCase();
  return status === 'completed' && (stage === 'ready_to_submit' || stage === 'not_started');
}

export const DEFAULT_DBS_SUBMIT_BODY = {
  applicationConsent: true,
  positionAppliedFor: 'Healthcare Assistant',
  workingWithAdults: true,
  workingWithChildren: false,
  vulnerableGroupsAtPrivateHomeAddress: false,
  selfDeclarationCheck: true,
};
