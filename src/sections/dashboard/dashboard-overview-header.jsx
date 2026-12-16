import Box from '@mui/material/Box';

import { SeoIllustration } from 'src/assets/illustrations';

import { AppWelcome } from 'src/sections/overview/app/app-welcome';

import { DashboardStatCard } from './dashboard-stat-card';

// ----------------------------------------------------------------------

const FALLBACK_STAT_META = [
  { icon: 'solar:clipboard-list-bold-duotone', color: 'primary' },
  { icon: 'solar:case-round-bold-duotone', color: 'primary' },
  { icon: 'solar:clock-circle-bold-duotone', color: 'primary' },
  { icon: 'solar:graph-up-bold-duotone', color: 'primary' },
  { icon: 'solar:map-point-bold-duotone', color: 'primary' },
  { icon: 'solar:users-group-rounded-bold-duotone', color: 'primary' },
];

/** Full-width welcome + equal stat cards in one clean row (shared by every role dashboard). */
function statsGridColumns(count) {
  if (count <= 1) return '1fr';
  if (count === 2) {
    return { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' };
  }
  if (count === 3) {
    return { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' };
  }
  if (count === 4) {
    return { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' };
  }
  if (count === 5) {
    return { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(5, minmax(0, 1fr))' };
  }
  return { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' };
}

export function DashboardOverviewHeader({
  title,
  description,
  stats = [],
  img = <SeoIllustration hideBackground />,
  statCardSx,
}) {
  const count = stats.length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <AppWelcome
        title={title}
        description={description}
        img={img}
        sx={{
          width: 1,
          height: 'auto',
          minHeight: { xs: 120, md: 132 },
          maxHeight: { md: 148 },
          pt: { xs: 2, md: 2.25 },
          pb: { xs: 2, md: 2.25 },
          pr: { xs: 2.5, md: 3 },
          pl: { xs: 2.5, md: 3 },
          gap: { xs: 1.5, md: 2 },
          borderRadius: 2,
          '& .MuiTypography-h4': {
            fontSize: { xs: '1.125rem', md: '1.25rem' },
            lineHeight: 1.3,
            mb: '4px !important',
          },
          '& .MuiTypography-body2': {
            fontSize: { xs: '0.8125rem', md: '0.875rem' },
            maxWidth: { md: 420 },
          },
          '& > :last-child': {
            maxWidth: { md: 100, lg: 120 },
          },
        }}
      />

      {count ? (
        <Box
          sx={{
            minWidth: 0,
            display: 'grid',
            gridTemplateColumns: statsGridColumns(count),
            alignItems: 'stretch',
            gap: 2,
          }}
        >
          {stats.map((stat, index) => {
            const fallback = FALLBACK_STAT_META[index % FALLBACK_STAT_META.length];
            const isLastOddOnSm = index === count - 1 && count % 2 === 1;

            return (
              <Box
                key={stat.title || index}
                sx={
                  isLastOddOnSm
                    ? { gridColumn: { sm: '1 / -1', md: 'auto' } }
                    : undefined
                }
              >
                <DashboardStatCard
                  title={stat.title}
                  total={stat.total}
                  icon={stat.icon || fallback.icon}
                  color={stat.color || fallback.color}
                  href={stat.href}
                  sx={{
                    minHeight: { xs: 84, md: 92 },
                    height: 1,
                    ...statCardSx,
                  }}
                />
              </Box>
            );
          })}
        </Box>
      ) : null}
    </Box>
  );
}
