import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';

// ----------------------------------------------------------------------

/** Shared header used on staff profile section cards (General, Professional, …). */
export function StaffProfileSectionHeader({ title, description, badge = 'Account details' }) {
  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      spacing={2}
      sx={{ mb: 2.25 }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: CLIENT_FONT_STACK,
            fontSize: 18,
            fontWeight: 800,
            color: CLIENT_TEXT.primary,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
        {description ? (
          <Typography sx={{ mt: 0.35, color: 'text.secondary', fontSize: 13, lineHeight: 1.45 }}>
            {description}
          </Typography>
        ) : null}
      </Box>
      {badge ? (
        <Chip
          size="small"
          label={badge}
          color="success"
          variant="soft"
          sx={{ height: 24, fontWeight: 700, fontSize: 11, flexShrink: 0 }}
        />
      ) : null}
    </Stack>
  );
}

export function StaffProfileNotice({ children }) {
  return (
    <Alert
      severity="info"
      icon={false}
      sx={{
        mt: 2.5,
        py: 1.25,
        px: 1.75,
        borderRadius: 1.5,
        bgcolor: WORKSPACE_CHILD_BG,
        color: CLIENT_TEXT.secondary,
        border: 'none',
        '& .MuiAlert-message': { fontSize: 12.5, lineHeight: 1.5, width: 1, p: 0 },
      }}
    >
      {children}
    </Alert>
  );
}

export function StaffProfileSaveRow({ hint = '', action }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent={hint ? 'space-between' : 'flex-end'}
      spacing={1.5}
      sx={{ mt: 2.5 }}
    >
      {hint ? (
        <Typography sx={{ color: 'text.secondary', fontSize: 12.5 }}>{hint}</Typography>
      ) : null}
      {action}
    </Stack>
  );
}

export const STAFF_PROFILE_PANEL_SX = {
  photoRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 2,
    p: 1.75,
    mb: 2.5,
    borderRadius: 2,
    bgcolor: WORKSPACE_CHILD_BG,
    border: (t) => `1px solid ${t.vars.palette.divider}`,
  },
};
