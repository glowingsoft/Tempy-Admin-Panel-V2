import Dialog from '@mui/material/Dialog';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';
import { useGetUserByIdQuery } from 'src/store/Reducer/users-api';
import { resolveProfileAssetUrl } from 'src/store/Reducer/upload-api';

const POSTER_TYPE_LABELS = {
  care_home: 'Care home',
  hospital: 'Hospital',
  local_authority: 'Local authority',
  individual: 'Individual',
  user: 'Individual',
  agency: 'Agency',
  home_care_company: 'Home care company',
};

function displayOrHidden(value) {
  const text = String(value || '').trim();
  return text || 'Not shared';
}

function ProfileRow({ icon, label, value }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start">
      <Iconify icon={icon} width={18} sx={{ mt: 0.25, color: 'text.secondary', flexShrink: 0 }} />
      <Stack spacing={0.25} sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
          {value}
        </Typography>
      </Stack>
    </Stack>
  );
}

/**
 * Supplier-facing customer/poster profile (GET /users/:id).
 * Private fields may be omitted by the API — show "Not shared".
 */
export function PostedByProfileDialog({ open, onClose, postedBy = {}, job = null }) {
  const userId = String(postedBy?.id || job?.customerId || job?.postedBy?.id || '').trim();
  const { data, isLoading, isError } = useGetUserByIdQuery(userId, {
    skip: !open || !userId,
  });

  const name = String(data?.name || postedBy?.name || 'Customer').trim();
  const avatarUrl =
    resolveProfileAssetUrl(data?.photoURL || data?.profileIconUrl || postedBy?.avatarUrl) || '';
  const typeLabel =
    POSTER_TYPE_LABELS[postedBy?.type] ||
    POSTER_TYPE_LABELS[String(data?.raw?.accountState?.userType || '').toLowerCase()] ||
    'Customer';
  const cityLine = [data?.city, data?.country].filter(Boolean).join(', ');
  const locationLine =
    cityLine ||
    String(data?.fullAddress || data?.address || '').trim() ||
    '';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Customer profile</DialogTitle>
      <DialogContent dividers>
        {!userId ? (
          <Typography variant="body2" color="text.secondary">
            Profile is not available for this job.
          </Typography>
        ) : isLoading ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress size={28} />
          </Stack>
        ) : (
          <Stack spacing={2}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar src={avatarUrl || undefined} alt={name} sx={{ width: 56, height: 56 }}>
                {name?.[0] || '?'}
              </Avatar>
              <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {typeLabel}
                </Typography>
                {(postedBy?.rating != null || job?.rating != null) && (
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    <Iconify icon="material-symbols:star" width={14} sx={{ color: '#FFB800' }} />
                    <Typography variant="caption" color="text.secondary">
                      {postedBy?.rating ?? job?.rating ?? 0} (
                      {postedBy?.reviewCount ?? job?.reviewCount ?? 0} reviews)
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Stack>

            <Divider />

            {isError ? (
              <Typography variant="body2" color="text.secondary">
                Could not load full profile. Showing details from this job.
              </Typography>
            ) : null}

            <ProfileRow
              icon="solar:letter-bold"
              label="Email"
              value={displayOrHidden(data?.email || postedBy?.email)}
            />
            <ProfileRow
              icon="solar:phone-bold"
              label="Phone"
              value={displayOrHidden(data?.phoneLabel || data?.phoneNumber)}
            />
            <ProfileRow
              icon="solar:map-point-bold"
              label="Location"
              value={displayOrHidden(locationLine)}
            />
            {String(data?.bio || data?.about || '').trim() ? (
              <ProfileRow
                icon="solar:info-circle-bold"
                label="Information"
                value={String(data.bio || data.about).trim()}
              />
            ) : null}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
