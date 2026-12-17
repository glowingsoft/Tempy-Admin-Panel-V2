import { fCurrency } from 'src/utils/format-number';
import { getStaffSpecialtyLabel, getStaffStatusLabel } from 'src/_mock/_staff';

// ----------------------------------------------------------------------

function dash(value) {
  if (value == null) return '—';
  const text = String(value).trim();
  return text || '—';
}

function formatDobLabel(value) {
  if (!value) return '—';
  const raw = String(value).trim();
  if (!raw) return '—';
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const date = new Date(raw);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  }
  return raw;
}

function formatPhone(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    return `${value.code || ''}${value.number || ''}`.trim();
  }
  return String(value);
}

function specialtyLabel(staff) {
  const values = Array.isArray(staff?.specialities)
    ? staff.specialities
    : Array.isArray(staff?.specialty)
      ? staff.specialty
      : Array.isArray(staff?.speciality)
        ? staff.speciality
        : [staff?.specialty || staff?.speciality];
  const labels = values
    .flat()
    .filter(Boolean)
    .map((value) => getStaffSpecialtyLabel(value))
    .filter(Boolean);
  return labels.join(', ') || '—';
}

function pickFirst(...values) {
  for (const value of values) {
    if (value == null) continue;
    if (typeof value === 'string' && !value.trim()) continue;
    return value;
  }
  return '';
}

function mapRightToWork(source) {
  if (!source || typeof source !== 'object') {
    return {
      basis: '—',
      statusNote: '—',
      shareCode: '—',
      checkedBy: '—',
      expiry: '—',
    };
  }

  return {
    basis: dash(
      pickFirst(source.basis, source.basisOfRightToWork, source.rightToWorkBasis, source.type)
    ),
    statusNote: dash(
      pickFirst(
        source.statusNote,
        source.status,
        source.note,
        source.checkedAt ? `Checked ${formatDobLabel(source.checkedAt)}` : ''
      )
    ),
    shareCode: dash(pickFirst(source.shareCode, source.share_code)),
    checkedBy: dash(pickFirst(source.checkedBy, source.checked_by, source.verifiedBy)),
    expiry: dash(
      pickFirst(source.expiry, source.expiryDate, source.recheckDue, source.reCheckDue, formatDobLabel(source.expiresAt))
    ),
  };
}

function mapDbs(source) {
  if (!source || typeof source !== 'object') {
    return {
      level: '—',
      statusNote: '—',
      certificateNumber: '—',
      issueDate: '—',
      updateService: '—',
    };
  }

  return {
    level: dash(pickFirst(source.level, source.dbsLevel, source.type)),
    statusNote: dash(
      pickFirst(
        source.statusNote,
        source.status,
        source.note,
        source.checkedAt ? `Checked ${formatDobLabel(source.checkedAt)}` : ''
      )
    ),
    certificateNumber: dash(
      pickFirst(source.certificateNumber, source.certificateNo, source.number, source.dbsNumber)
    ),
    issueDate: formatDobLabel(pickFirst(source.issueDate, source.issuedAt, source.date)),
    updateService: dash(
      pickFirst(source.updateService, source.updateServiceStatus, source.updateStatus, source.status)
    ),
  };
}

function mapTrainingRows(rows = []) {
  return (Array.isArray(rows) ? rows : []).map((row, index) => ({
    id: row.id || row._id || `mt-${index}`,
    course: dash(row.course || row.title || row.name || row.courseTitle),
    completed: dash(row.completed || row.completedAt || row.date || formatDobLabel(row.completedDate)),
    refreshDue: dash(
      row.refreshDue || row.expiry || row.expiresAt || row.refreshDueDate || formatDobLabel(row.expiryDate)
    ),
    provider: dash(row.provider || row.awardingBody || row.awarding_body),
    verified: dash(row.verified || row.verification || row.verifiedStatus || 'MANUAL'),
    status: dash(row.status || 'VALID'),
  }));
}

function mapExtraTrainingRows(rows = []) {
  return (Array.isArray(rows) ? rows : []).map((row, index) => ({
    id: row.id || row._id || `at-${index}`,
    title: dash(row.title || row.course || row.name || row.courseTitle),
    awardingBody: dash(row.awardingBody || row.provider || row.awarding_body),
    date: dash(row.date || row.completed || row.completedAt || formatDobLabel(row.completedDate)),
    expiry: dash(row.expiry || row.expiresAt || row.refreshDue || formatDobLabel(row.expiryDate)),
    evidence: dash(row.evidence || row.status || 'On file'),
  }));
}

function mapCheckLogRows(rows = []) {
  return (Array.isArray(rows) ? rows : []).map((row, index) => ({
    id: row.id || row._id || `cl-${index}`,
    date: dash(row.date || formatDobLabel(row.checkedAt || row.createdAt)),
    check: dash(row.check || row.checkType || row.type),
    checkedBy: dash(row.checkedBy || row.checked_by || row.userName),
    method: dash(row.method || row.organisation || row.organization || row.organisationMethod),
  }));
}

/**
 * Map supplier/org staff API records into the Profile Preview sheet shape.
 * Prefers the API `details` / `rightToWork` / `dbs` / `training` / `extraTraining` / `checkLog` payload.
 */
export function mapStaffToProfilePreview(staff = {}) {
  const profileDetails = staff.profileDetails || staff.details || {};
  const specialty = specialtyLabel(staff);

  const fullName = dash(pickFirst(profileDetails.fullName, staff.name));
  const dob = formatDobLabel(pickFirst(profileDetails.dob, staff.dob));
  const email = dash(pickFirst(profileDetails.email, staff.email));
  const mobile = dash(
    pickFirst(
      profileDetails.mobile,
      formatPhone(staff.phone),
      formatPhone(staff.phoneNumber)
    )
  );
  const postcode = dash(pickFirst(profileDetails.postcode, staff.postalCode, staff.zipCode));

  const hourlyRaw = pickFirst(
    profileDetails.hourlyRate,
    staff.ratePerHour != null && staff.ratePerHour !== '' ? staff.ratePerHour : null
  );
  const hourly =
    hourlyRaw != null && hourlyRaw !== ''
      ? typeof hourlyRaw === 'number' || /^\d+(\.\d+)?$/.test(String(hourlyRaw))
        ? fCurrency(Number(hourlyRaw))
        : dash(hourlyRaw)
      : '—';

  const hasProfileDetails = Boolean(staff.profileDetails || staff.details);

  const roleBand = dash(
    hasProfileDetails && Object.prototype.hasOwnProperty.call(profileDetails, 'roleBand')
      ? profileDetails.roleBand || (specialty !== '—' ? specialty : '')
      : pickFirst(
          profileDetails.roleBand,
          specialty !== '—' ? specialty : '',
          staff.roleBand,
          staff.role,
          staff.userType
        )
  );
  const agency = dash(
    hasProfileDetails && Object.prototype.hasOwnProperty.call(profileDetails, 'agency')
      ? profileDetails.agency
      : pickFirst(staff.agencyName, staff.companyName, staff.branchName, staff.location)
  );

  const subtitleParts = [
    roleBand !== '—' ? roleBand : specialty !== '—' ? specialty : null,
    agency !== '—' ? agency : null,
  ].filter(Boolean);
  const subtitle = subtitleParts.join(' | ');

  const details = [
    { label: 'Full name', value: fullName },
    { label: 'Date of birth', value: dob },
    { label: 'Email', value: email },
    { label: 'Mobile', value: mobile },
    { label: 'Base postcode', value: postcode },
    { label: 'Hourly rate', value: hourly },
    { label: 'Role band', value: roleBand },
    { label: 'Agency', value: agency },
    { label: 'Gender', value: dash(staff.gender) },
    { label: 'Status', value: getStaffStatusLabel(staff.status) || dash(staff.status) },
    { label: 'Tax number', value: dash(staff.taxNumber) },
    { label: 'Added on', value: dash(staff.addedOn || staff.joinedOn) },
  ];

  const trainingSource = Array.isArray(staff.training)
    ? staff.training
    : Array.isArray(staff.mandatoryTraining)
      ? staff.mandatoryTraining
      : [];

  const extraSource = Array.isArray(staff.extraTraining)
    ? staff.extraTraining
    : Array.isArray(staff.additionalTraining)
      ? staff.additionalTraining
      : [];

  return {
    name: fullName === '—' ? 'Staff member' : fullName,
    subtitle: subtitle || 'Staff profile',
    photoURL: staff.avatarUrl || '',
    details,
    rightToWork: mapRightToWork(staff.rightToWork),
    dbs: mapDbs(staff.dbs),
    mandatoryTraining: mapTrainingRows(trainingSource),
    additionalTraining: mapExtraTrainingRows(extraSource),
    checkLog: mapCheckLogRows(staff.checkLog),
    pdfUrl: typeof staff.pdfUrl === 'string' ? staff.pdfUrl : '',
  };
}
