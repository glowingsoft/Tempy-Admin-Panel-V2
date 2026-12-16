import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Avatar from '@mui/material/Avatar';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { HEALTH_CARE_LOGO } from 'src/components/logo';
import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';

import { StaffProfileSectionHeader } from './staff-profile-section-chrome';

// ----------------------------------------------------------------------
// Sample staff profile sheet — exact reference data.

const PREVIEW = {
  name: 'Alice Morgan',
  subtitle: 'Registered Nurse (RGN) | Ideal Care Group',
  details: [
    { label: 'Full name', value: 'Alice Morgan' },
    { label: 'Date of birth', value: '18 April 1992' },
    { label: 'Email', value: 'alice.morgan@example.com' },
    { label: 'Mobile', value: '07700 900001' },
    { label: 'Base postcode', value: 'NW1 6XE' },
    { label: 'Hourly rate', value: '24.50' },
    { label: 'Role band', value: 'Registered Nurse (RGN)' },
    { label: 'Agency', value: 'Ideal Care Group' },
  ],
  rightToWork: {
    basis: 'British or Irish passport.',
    statusNote: 'Current, checked 2 December 2026',
    shareCode: 'Not applicable for this basis.',
    checkedBy: 'Sara Bell, Ideal Care Group, on the system.',
    expiry: 'Not time limited.',
  },
  dbs: {
    level: 'Enhanced with adults barred list.',
    statusNote: 'Current, checked 2 December 2026',
    certificateNumber: '1234567890',
    issueDate: '14 June 2025',
    updateService: 'No new information since issue.',
  },
  mandatoryTraining: [
    {
      course: 'Safeguarding adults',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Infection prevention and control',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Moving and handling',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Basic life support',
      completed: '03 Mar 2025',
      refreshDue: '03 Mar 2026',
      provider: 'Care Tutor',
      verified: 'MANUAL',
      status: 'VALID',
    },
    {
      course: 'Fire safety',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Health and safety',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Food hygiene',
      completed: '12 Jan 2025',
      refreshDue: '12 Jan 2026',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'VALID',
    },
    {
      course: 'Oliver McGowan, tier 2',
      completed: '20 Feb 2025',
      refreshDue: '20 Feb 2028',
      provider: 'Care Tutor',
      verified: 'VERIFIED',
      status: 'GREEN',
    },
    {
      course: 'Medication and safe handling',
      completed: '—',
      refreshDue: '—',
      provider: '—',
      verified: '—',
      status: 'NOT HELD',
    },
  ],
  additionalTraining: [
    {
      title: 'IV therapy and cannulation',
      awardingBody: 'RCN accredited',
      date: '08 May 2024',
      expiry: '08 May 2027',
      evidence: 'On file',
    },
    {
      title: 'Syringe driver',
      awardingBody: 'Local hospice',
      date: '14 Sep 2024',
      expiry: '14 Sep 2026',
      evidence: 'On file',
    },
    {
      title: 'Wound care',
      awardingBody: 'Tissue Viability',
      date: '22 Nov 2024',
      expiry: '22 Nov 2026',
      evidence: 'On file',
    },
  ],
  checkLog: [
    {
      date: '2 December 2026',
      check: 'Right to work',
      checkedBy: 'Sara Bell',
      method: 'Ideal Care Group · TrustID',
    },
    {
      date: '2 December 2026',
      check: 'DBS status',
      checkedBy: 'Sara Bell',
      method: 'Ideal Care Group · TrustID',
    },
    {
      date: '14 June 2025',
      check: 'DBS certificate',
      checkedBy: 'James Whitfield',
      method: 'Ideal Care Group · Manual upload',
    },
  ],
};

function DocBadge({ label, tone = 'success', onDark = false }) {
  if (label === '—') return '—';

  const solid =
    onDark || label === 'TRUSTID'
      ? {
          bgcolor: tone === 'danger' ? '#EF4444' : tone === 'muted' ? '#94A3B8' : '#22C55E',
          color: tone === 'muted' ? '#0F172A' : '#FFFFFF',
          '& .MuiChip-label': { color: 'inherit' },
        }
      : {};

  return (
    <Chip
      size="small"
      label={label}
      color={tone === 'danger' ? 'error' : tone === 'muted' ? 'default' : 'success'}
      variant={onDark || label === 'TRUSTID' ? 'filled' : 'soft'}
      sx={{
        height: 22,
        fontWeight: 800,
        fontSize: 10,
        letterSpacing: '0.04em',
        ...solid,
      }}
    />
  );
}

function badgeTone(label) {
  const key = String(label || '').toUpperCase();
  if (key === 'NOT HELD') return 'danger';
  if (key === 'MANUAL' || key === '—') return 'muted';
  return 'success';
}

function SectionBar({ title, end }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      spacing={1}
      flexWrap="wrap"
      useFlexGap
      sx={{
        px: 1.5,
        py: 0.9,
        borderRadius: 1,
        bgcolor: 'primary.dark',
        color: 'common.white',
      }}
    >
      <Typography
        sx={{
          fontFamily: CLIENT_FONT_STACK,
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Typography>
      {end}
    </Stack>
  );
}

function DetailCell({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: CLIENT_TEXT.muted,
          mb: 0.4,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: CLIENT_TEXT.primary, lineHeight: 1.4 }}>
        {value}
      </Typography>
    </Box>
  );
}

function SheetTable({ columns, rows }) {
  return (
    <TableContainer
      sx={{
        borderRadius: 1.5,
        border: (t) => `1px solid ${t.vars.palette.divider}`,
        bgcolor: 'common.white',
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow
            sx={{
              bgcolor: WORKSPACE_CHILD_BG,
              '& th': {
                color: CLIENT_TEXT.secondary,
                fontSize: 11,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                py: 1,
                borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
              },
            }}
          >
            {columns.map((col) => (
              <TableCell key={col.key}>{col.label}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={row.id || index}
              sx={{
                '& td': {
                  color: CLIENT_TEXT.primary,
                  fontSize: 12.5,
                  py: 1,
                  borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
                },
              }}
            >
              {columns.map((col) => (
                <TableCell key={col.key}>{col.render ? col.render(row) : row[col.key]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// ----------------------------------------------------------------------

function pickProfileSubtitle(profile, user) {
  const raw = profile?.raw || profile || {};
  const basic = raw.basicInfo || {};
  const role =
    raw.roleTitle ||
    raw.jobTitle ||
    raw.roleBand ||
    basic.roleTitle ||
    basic.jobTitle ||
    (Array.isArray(raw.jobRoles) && (raw.jobRoles[0]?.title || raw.jobRoles[0]?.label)) ||
    user?.roleTitle ||
    user?.jobTitle ||
    '';
  const agency =
    raw.agencyName ||
    raw.companyName ||
    basic.agencyName ||
    raw.organisationName ||
    raw.organizationName ||
    user?.agencyName ||
    user?.companyName ||
    '';
  return [role, agency].filter(Boolean).join(' | ');
}

function formatPhoneValue(phone) {
  if (!phone) return '';
  if (typeof phone === 'string') return phone.trim();
  if (typeof phone === 'object') {
    return `${phone.code || ''}${phone.number || ''}`.trim();
  }
  return '';
}

export function StaffMemberProfilePreview({ name, photoURL, profile, user }) {
  const data = PREVIEW;
  const displayName = String(name || '').trim() || data.name;
  const subtitle = pickProfileSubtitle(profile, user) || data.subtitle;
  const hasPhoto = Boolean(photoURL);

  const raw = profile?.raw || profile || {};
  const basic = raw.basicInfo || {};
  const location = profile?.location || raw.location || basic.location || {};
  const realEmail = profile?.email || raw.email || basic.email || user?.email || '';
  const realMobile =
    formatPhoneValue(profile?.phoneNumber || raw.phoneNumber || basic.phoneNumber || user?.phoneNumber) ||
    '';
  const realPostcode =
    profile?.postalCode || profile?.zipCode || location.postalCode || '';
  const [rolePart, agencyPart] = subtitle.split(' | ');

  const details = data.details.map((item) => {
    if (item.label === 'Full name') return { ...item, value: displayName };
    if (item.label === 'Email' && realEmail) return { ...item, value: realEmail };
    if (item.label === 'Mobile' && realMobile) return { ...item, value: realMobile };
    if (item.label === 'Base postcode' && realPostcode) return { ...item, value: realPostcode };
    if (item.label === 'Role band' && rolePart) return { ...item, value: rolePart };
    if (item.label === 'Agency' && agencyPart) return { ...item, value: agencyPart };
    return item;
  });

  return (
    <Box>
      <StaffProfileSectionHeader
        title="Profile preview"
        description="Staff profile sheet layout — sample document view for care homes."
        badge="Care-home view"
      />

      <Box
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'common.white',
          border: (t) => `1px solid ${t.vars.palette.divider}`,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: { xs: 2, md: 2.5 },
            bgcolor: WORKSPACE_CHILD_BG,
            borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
            <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
              <Box
                component="img"
                src={HEALTH_CARE_LOGO}
                alt="Tempy"
                sx={{
                  display: 'block',
                  width: 110,
                  height: 40,
                  objectFit: 'contain',
                  objectPosition: 'left center',
                  mb: 1.25,
                  ml: 0,
                  mr: 'auto',
                }}
              />
              <Typography
                sx={{
                  fontFamily: CLIENT_FONT_STACK,
                  fontSize: { xs: 22, md: 26 },
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: CLIENT_TEXT.primary,
                  textAlign: 'left',
                }}
              >
                {displayName}
              </Typography>
              <Typography
                sx={{ mt: 0.35, fontSize: 13.5, color: 'text.secondary', textAlign: 'left' }}
              >
                {subtitle}
              </Typography>
            </Box>

            <Box
              sx={{
                width: 72,
                height: 72,
                flexShrink: 0,
                borderRadius: 1.25,
                border: (t) =>
                  hasPhoto
                    ? `1px solid ${t.vars.palette.divider}`
                    : `1px dashed ${t.vars.palette.divider}`,
                bgcolor: 'common.white',
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {hasPhoto ? (
                <Avatar
                  src={photoURL}
                  alt={displayName}
                  variant="square"
                  sx={{ width: 1, height: 1, borderRadius: 0 }}
                />
              ) : (
                <Typography
                  sx={{
                    color: CLIENT_TEXT.muted,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                  }}
                >
                  PHOTO
                </Typography>
              )}
            </Box>
          </Stack>
        </Box>

        <Stack spacing={2.25} sx={{ p: { xs: 1.75, md: 2.25 } }}>
          <Box>
            <SectionBar title="Details" />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              {details.map((item) => (
                <DetailCell key={item.label} label={item.label} value={item.value} />
              ))}
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="Right to work"
              end={
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <DocBadge label="TRUSTID" onDark />
                  <Typography sx={{ fontSize: 12, color: 'common.white' }}>
                    {data.rightToWork.statusNote}
                  </Typography>
                </Stack>
              }
            />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              <DetailCell label="Basis of right to work" value={data.rightToWork.basis} />
              <DetailCell label="Share code" value={data.rightToWork.shareCode} />
              <DetailCell label="Checked by" value={data.rightToWork.checkedBy} />
              <DetailCell label="Expiry or re-check due" value={data.rightToWork.expiry} />
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="DBS"
              end={
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <DocBadge label="TRUSTID" onDark />
                  <Typography sx={{ fontSize: 12, color: 'common.white' }}>
                    {data.dbs.statusNote}
                  </Typography>
                </Stack>
              }
            />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              <DetailCell label="Level" value={data.dbs.level} />
              <DetailCell label="Certificate number" value={data.dbs.certificateNumber} />
              <DetailCell label="Issue date" value={data.dbs.issueDate} />
              <DetailCell label="Update service status" value={data.dbs.updateService} />
            </Box>
          </Box>

          <Box>
            <SectionBar title="Training, as required for this role band" />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable
                columns={[
                  { key: 'course', label: 'Course' },
                  { key: 'completed', label: 'Completed' },
                  { key: 'refreshDue', label: 'Refresh due' },
                  { key: 'provider', label: 'Provider' },
                  {
                    key: 'verified',
                    label: 'Verified',
                    render: (row) => <DocBadge label={row.verified} tone={badgeTone(row.verified)} />,
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (row) => <DocBadge label={row.status} tone={badgeTone(row.status)} />,
                  },
                ]}
                rows={data.mandatoryTraining}
              />
            </Box>
          </Box>

          <Box>
            <SectionBar title="Additional training this worker has chosen to share" />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable
                columns={[
                  { key: 'title', label: 'Additional training' },
                  { key: 'awardingBody', label: 'Awarding body' },
                  { key: 'date', label: 'Date' },
                  { key: 'expiry', label: 'Expiry' },
                  { key: 'evidence', label: 'Evidence' },
                ]}
                rows={data.additionalTraining}
              />
            </Box>
          </Box>

          <Box>
            <SectionBar title="Check log" />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable
                columns={[
                  { key: 'date', label: 'Date' },
                  { key: 'check', label: 'Check' },
                  { key: 'checkedBy', label: 'Checked by' },
                  { key: 'method', label: 'Organisation and method' },
                ]}
                rows={data.checkLog}
              />
            </Box>
            <Typography sx={{ mt: 1.25, fontSize: 11.5, color: 'text.secondary', lineHeight: 1.5 }}>
              TrustID / Manual badges show how a check was completed. Document files stay private —
              care homes see compliance status, not original scans.
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
