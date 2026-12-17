import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

import { Iconify } from 'src/components/iconify';
import {
  workspaceDataRowSx,
  workspacePanelSx,
} from 'src/components/workspace-content-card/workspace-surfaces';
import { visibleScrollY } from 'src/theme/styles';
import { DashboardEmptyState } from 'src/sections/dashboard/dashboard-empty-state';

// ----------------------------------------------------------------------

export function DashboardActivityList({ title, items = [], onItemClick }) {
  return (
    <Card
      sx={{
        height: { xs: 452, md: 452 },
        width: 1,
        minHeight: 452,
        maxHeight: 452,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...workspacePanelSx,
      }}
    >
      <CardHeader
        title={title}
        subheader={items.length ? `${items.length} latest update${items.length > 1 ? 's' : ''}` : undefined}
        sx={{ flexShrink: 0 }}
      />
      <CardContent
        sx={{
          pt: 0,
          pb: 2,
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          ...visibleScrollY,
        }}
      >
        {items.length ? (
          <Stack spacing={1.25} sx={{ flexGrow: 1 }}>
            {items.map((item) => {
              const clickable = Boolean(onItemClick && item.clickable);
              return (
                <Stack
                  key={item.id}
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  onClick={clickable ? () => onItemClick(item) : undefined}
                  sx={{
                    ...workspaceDataRowSx,
                    ...(clickable
                      ? {
                          cursor: 'pointer',
                          transition: (t) => t.transitions.create(['box-shadow', 'transform']),
                          '&:hover': {
                            boxShadow: (t) => t.customShadows?.z4 || t.shadows[2],
                          },
                        }
                      : null),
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
                      borderRadius: 1.25,
                      bgcolor: 'primary.lighter',
                      color: 'primary.main',
                    }}
                  >
                    <Iconify icon={item.icon} width={20} />
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'break-word' }}>
                      {item.label}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      {item.time}
                    </Typography>
                  </Box>
                </Stack>
              );
            })}
          </Stack>
        ) : (
          <DashboardEmptyState
            message="No recent activity"
            hint="New jobs, bids and bookings will show here"
          />
        )}
      </CardContent>
    </Card>
  );
}
