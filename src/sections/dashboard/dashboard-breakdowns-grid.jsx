import Grid from '@mui/material/Unstable_Grid2';

import { DashboardStatusBreakdown } from './dashboard-status-breakdown';

// ----------------------------------------------------------------------

/**
 * Renders status breakdown cards in a grid. If the last card would sit alone
 * in its row, it spans the full row (no empty white gap on the right).
 */
export function DashboardBreakdownsGrid({ items = [], columns = 2 }) {
  const list = Array.isArray(items) ? items : [];
  const cols = columns === 4 ? 4 : 2;

  return list.map((item, index) => {
    const isLastAlone = index === list.length - 1 && list.length % cols === 1;

    const gridSize =
      cols === 4
        ? {
            xs: 12,
            sm: isLastAlone ? 12 : 6,
            md: isLastAlone ? 12 : 3,
          }
        : {
            xs: 12,
            sm: isLastAlone ? 12 : 6,
          };

    return (
      <Grid
        key={item.title || index}
        {...gridSize}
        sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}
      >
        <DashboardStatusBreakdown
          title={item.title}
          hint={item.hint}
          series={item.series}
          total={item.total}
          color={item.color}
          href={item.href}
          layout={isLastAlone ? 'wide' : 'stack'}
        />
      </Grid>
    );
  });
}
