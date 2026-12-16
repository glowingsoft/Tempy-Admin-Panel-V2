import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Rating from '@mui/material/Rating';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';
import { varAlpha } from 'src/theme/styles';

// ----------------------------------------------------------------------

export function DashboardNavCard({
  title,
  description,
  value,
  icon,
  href,
  color = 'primary',
  showStars = false,
  rating = 0,
}) {
  const theme = useTheme();
  const paletteColor = theme.vars.palette.primary;

  return (
    <Card
      component={RouterLink}
      href={href}
      sx={{
        px: 2,
        py: 1.5,
        height: 1,
        width: 1,
        minHeight: 72,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        textDecoration: 'none',
        color: 'inherit',
        borderRadius: 3,
        bgcolor: varAlpha(paletteColor.mainChannel, 0.08),
        border: `1px solid ${varAlpha(paletteColor.mainChannel, 0.16)}`,
        boxShadow: 'none',
        transition: theme.transitions.create(['transform', 'box-shadow'], { duration: 200 }),
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: theme.customShadows?.z8 || theme.shadows[4],
        },
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          bgcolor: varAlpha(paletteColor.mainChannel, 0.16),
          color: 'primary.main',
        }}
      >
        <Iconify icon={icon} width={20} />
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.3, minWidth: 0 }}>
            {title}
          </Typography>
          {value != null && value !== '' && (
            <Typography variant="subtitle2" sx={{ color: 'primary.main', flexShrink: 0 }}>
              {value}
            </Typography>
          )}
        </Stack>
        {showStars ? (
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.5 }}>
            <Rating
              size="small"
              max={5}
              precision={1}
              value={Number(rating) || 0}
              readOnly
              sx={{ color: 'primary.main' }}
            />
            <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 0 }}>
              {description || '1–5 stars'}
            </Typography>
          </Stack>
        ) : (
          <Typography
            variant="caption"
            sx={{ mt: 0.15, color: 'text.secondary', opacity: 0.85, display: 'block' }}
          >
            {description}
          </Typography>
        )}
      </Box>

      <Iconify
        icon="solar:arrow-right-up-linear"
        width={16}
        sx={{ color: 'primary.main', flexShrink: 0 }}
      />
    </Card>
  );
}
