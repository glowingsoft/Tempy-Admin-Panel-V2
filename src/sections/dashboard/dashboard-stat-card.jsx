import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';
import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { varAlpha } from 'src/theme/styles';

// ----------------------------------------------------------------------

function formatStatTotal(total) {
  if (typeof total === 'number' && Number.isFinite(total)) return fNumber(total);
  if (typeof total === 'string' && total.trim() !== '' && Number.isFinite(Number(total))) return fNumber(Number(total));
  return total ?? '';
}

export function DashboardStatCard({ title, total, icon, color = 'primary', href, sx, ...other }) {
  const theme = useTheme();
  // Decorative accents stay on theme primary (no yellow / multi-colour card chrome)
  const paletteColor = theme.vars.palette.primary;
  const isLink = Boolean(href);

  return (
    <Card
      component={isLink ? RouterLink : 'div'}
      href={isLink ? href : undefined}
      sx={{
        px: 2,
        py: 1.5,
        height: 1,
        width: 1,
        minHeight: 88,
        overflow: 'hidden',
        position: 'relative',
        borderRadius: 2,
        bgcolor: WORKSPACE_CHILD_BG,
        boxShadow: 'none',
        border: (t) => `1px solid ${t.vars.palette.divider}`,
        textDecoration: 'none',
        color: 'inherit',
        display: 'block',
        transition: theme.transitions.create(['transform', 'box-shadow'], { duration: 200 }),
        ...(isLink
          ? {
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: theme.customShadows.z8 || theme.shadows[8],
              },
            }
          : null),
        ...sx,
      }}
      {...other}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -20,
          right: -18,
          width: 72,
          height: 72,
          borderRadius: '50%',
          bgcolor: varAlpha(paletteColor.mainChannel, 0.1),
        }}
      />
      {icon ? (
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 34,
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            bgcolor: varAlpha(paletteColor.mainChannel, 0.14),
            color: 'primary.main',
            zIndex: 1,
          }}
        >
          <Iconify icon={icon} width={18} />
        </Box>
      ) : null}

      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', pr: 5.5, fontWeight: 600, display: 'block', lineHeight: 1.3 }}
      >
        {title}
      </Typography>
      <Typography
        variant="h4"
        sx={{ mt: 0.75, fontWeight: 800, letterSpacing: -0.4, fontSize: { xs: '1.35rem', md: '1.5rem' } }}
      >
        {formatStatTotal(total)}
      </Typography>
      {isLink ? (
        <Typography
          variant="caption"
          sx={{
            mt: 0.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.25,
            color: 'primary.main',
            fontWeight: 600,
            fontSize: 11,
          }}
        >
          View
          <Iconify icon="eva:arrow-ios-forward-fill" width={12} />
        </Typography>
      ) : null}
    </Card>
  );
}
