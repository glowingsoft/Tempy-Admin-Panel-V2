import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';

import { VerifiedProfileAvatarWrap } from 'src/components/verified-profile-tick';
import { BRAND_GRADIENT_HERO } from 'src/theme/brand-gradient';


function initialsFromName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'N';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StaffMemberProfileBanner({
  name = '',
  subtitle = 'Individual worker · Profile visibility managed by you',
  photoURL,
  blueTickActive = false,
  statusLabel = 'Manage details and checks below',
  chips = [
    { label: 'Profile details', variant: 'filled' },
    { label: 'Checks kept private', variant: 'outlined' },
  ],
}) {
  const displayName = name?.trim() || 'Your profile';
  return (
    <Card
      sx={{
        px: { xs: 2, md: 2.5 },
        py: { xs: 1.75, md: 2 },
        mb: 2,
        borderRadius: 2.5,
        boxShadow: 'none',
        color: 'common.white',
        background: BRAND_GRADIENT_HERO,
        overflow: 'hidden',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
          <VerifiedProfileAvatarWrap verified={blueTickActive} size={56} tickSize={22}>
            <Avatar
              src={photoURL || undefined}
              alt={displayName}
              sx={{
                width: 56,
                height: 56,
                fontWeight: 800,
                fontSize: 22,
                bgcolor: 'common.white',
                color: 'primary.dark',
                border: '2px solid rgba(255,255,255,0.4)',
              }}
            >
              {initialsFromName(displayName)}
            </Avatar>
          </VerifiedProfileAvatarWrap>

          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'common.white', lineHeight: 1.25 }}>
              {displayName}
            </Typography>
            <Typography
              variant="caption"
              sx={{ mt: 0.35, display: 'block', color: 'rgba(255,255,255,0.85)', fontSize: 12.5 }}
            >
              {subtitle}
            </Typography>
            {chips?.length ? (
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {chips.map((chip) => (
                  <Chip
                    key={chip.label}
                    size="small"
                    label={chip.label}
                    sx={{
                      height: 22,
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'common.white',
                      ...(chip.variant === 'outlined'
                        ? {
                            bgcolor: 'transparent',
                            border: '1px solid rgba(255,255,255,0.35)',
                          }
                        : {
                            bgcolor: 'rgba(255,255,255,0.16)',
                            border: '1px solid rgba(255,255,255,0.28)',
                          }),
                    }}
                  />
                ))}
              </Stack>
            ) : null}
          </Box>
        </Stack>

        <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, flexShrink: 0 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 600 }}>
            Profile status
          </Typography>
          <Typography variant="body2" sx={{ color: 'common.white', fontWeight: 700, mt: 0.15 }}>
            {statusLabel}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}
