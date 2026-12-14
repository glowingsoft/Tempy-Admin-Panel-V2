import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// ----------------------------------------------------------------------

export function WorkspacePageHeader({
  eyebrow,
  title,
  description,
  action,
  sx,
  slotProps,
  ...other
}) {
  return (
    <Stack spacing={0.75} sx={{ mb: 3, pt: { xs: 1, md: 1.5 }, ...sx }} {...other}>
      {eyebrow ? (
        <Typography
          variant="overline"
          sx={{
            color: 'primary.main',
            fontWeight: 800,
            letterSpacing: 1.2,
            lineHeight: 1.2,
            ...slotProps?.eyebrow,
          }}
        >
          {eyebrow}
        </Typography>
      ) : null}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Box sx={{ minWidth: 0, flex: '1 1 auto' }}>
          {title ? (
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: '#203449',
                overflowWrap: 'anywhere',
                ...slotProps?.title,
              }}
            >
              {title}
            </Typography>
          ) : null}

          {description ? (
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', mt: 0.75, ...slotProps?.description }}
            >
              {description}
            </Typography>
          ) : null}
        </Box>

        {action ? <Box sx={{ flexShrink: 0, ...slotProps?.action }}>{action}</Box> : null}
      </Stack>
    </Stack>
  );
}
