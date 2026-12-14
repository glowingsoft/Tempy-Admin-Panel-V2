import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Breadcrumbs from '@mui/material/Breadcrumbs';

import { BreadcrumbsLink } from './breadcrumb-link';

// ----------------------------------------------------------------------

export function CustomBreadcrumbs({
  links = [],
  action,
  heading,
  eyebrow,
  description,
  moreLink,
  activeLast,
  slotProps,
  sx,
  ...other
}) {
  const safeLinks = Array.isArray(links) ? links : [];
  const lastLink = safeLinks[safeLinks.length - 1]?.name;

  const renderHeading = (
    <Box sx={{ mb: 2 }}>
      {eyebrow ? (
        <Typography
          variant="overline"
          sx={{
            display: 'block',
            color: 'primary.main',
            fontWeight: 800,
            letterSpacing: 1.2,
            lineHeight: 1.2,
            mb: 0.75,
            ...slotProps?.eyebrow,
          }}
        >
          {eyebrow}
        </Typography>
      ) : null}
      <Typography
        variant="h4"
        sx={{ fontWeight: 800, color: '#203449', overflowWrap: 'anywhere', ...slotProps?.heading }}
      >
        {heading}
      </Typography>
      {description ? (
        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', mt: 0.75, ...slotProps?.description }}
        >
          {description}
        </Typography>
      ) : null}
    </Box>
  );

  const renderLinks = (
    <Breadcrumbs separator={<Separator />} sx={slotProps?.breadcrumbs} {...other}>
      {safeLinks.map((link, index) => (
        <BreadcrumbsLink
          key={link.name ?? index}
          link={link}
          activeLast={activeLast}
          disabled={link.name === lastLink}
        />
      ))}
    </Breadcrumbs>
  );

  const renderAction = (
    <Box
      sx={{
        flexShrink: 0,
        width: { xs: 1, sm: 'auto' },
        '& > *': { width: { xs: 1, sm: 'auto' } },
        ...slotProps?.action,
      }}
    >
      {action}
    </Box>
  );

  const renderMoreLink = (
    <Box component="ul">
      {moreLink?.map((href) => (
        <Box key={href} component="li" sx={{ display: 'flex' }}>
          <Link href={href} variant="body2" target="_blank" rel="noopener" sx={slotProps?.moreLink}>
            {href}
          </Link>
        </Box>
      ))}
    </Box>
  );

  return (
    <Stack spacing={2} sx={{ pt: eyebrow ? { xs: 1, md: 1.5 } : 0, ...sx }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={{ xs: 1.5, sm: 0 }}
      >
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {heading && renderHeading}

          {!!safeLinks.length && renderLinks}
        </Box>

        {action && renderAction}
      </Stack>

      {!!moreLink && renderMoreLink}
    </Stack>
  );
}

// ----------------------------------------------------------------------

function Separator() {
  return (
    <Box
      component="span"
      sx={{
        width: 4,
        height: 4,
        borderRadius: '50%',
        bgcolor: 'text.disabled',
      }}
    />
  );
}
