import Box from '@mui/material/Box';

// ----------------------------------------------------------------------

/**
 * Client theme shell: page title stays outside; page data sits in this white box
 * on the grey workspace background.
 */
export function WorkspaceContentCard({ children, sx, ...other }) {
  return (
    <Box
      sx={{
        bgcolor: 'common.white',
        borderRadius: 2,
        border: (theme) => `1px solid ${theme.vars.palette.divider}`,
        boxShadow: (theme) => theme.customShadows?.z1 || 'none',
        p: { xs: 2, md: 3 },
        ...sx,
      }}
      {...other}
    >
      {children}
    </Box>
  );
}
