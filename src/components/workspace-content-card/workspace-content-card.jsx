import Box from '@mui/material/Box';

import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';

// ----------------------------------------------------------------------

/**
 * White page shell on grey workspace bg. Nested Cards get a soft child tint
 * so they don't read as white-on-white.
 */
export function WorkspaceContentCard({ children, sx, tintNestedCards = true, ...other }) {
  return (
    <Box
      sx={{
        bgcolor: 'common.white',
        borderRadius: 2,
        border: (theme) => `1px solid ${theme.vars.palette.divider}`,
        boxShadow: (theme) => theme.customShadows?.z1 || 'none',
        p: { xs: 2, md: 3 },
        ...(tintNestedCards && {
          '& .MuiCard-root': {
            bgcolor: WORKSPACE_CHILD_BG,
            boxShadow: 'none',
            border: (theme) => `1px solid ${theme.vars.palette.divider}`,
          },
        }),
        ...sx,
      }}
      {...other}
    >
      {children}
    </Box>
  );
}
