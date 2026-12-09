import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useSelector } from 'react-redux';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { isTrustIdCleared, pickTrustIdFromUser } from 'src/sections/trust-id/trust-id-utils';

// ----------------------------------------------------------------------

/**
 * Dashboard banner while TrustID is not cleared.
 * Uses `accountState.verificationStatus.trustId` from login/profile — no extra API call.
 */
export function StaffMemberTrustIdBanner() {
  const { user } = useSelector((state) => state.user);
  const trustId = pickTrustIdFromUser(user);

  if (isTrustIdCleared(trustId)) return null;

  return (
    <Alert
      severity="warning"
      sx={{ mb: 3 }}
      action={
        <Button
          component={RouterLink}
          href={paths.dashboard.staffMember.verification}
          color="inherit"
          size="small"
          startIcon={<Iconify icon="solar:shield-check-bold" width={18} />}
        >
          Verify now
        </Button>
      }
    >
      Complete your Right to Work and DBS checks before you can bid on or be booked for shifts.
    </Alert>
  );
}
