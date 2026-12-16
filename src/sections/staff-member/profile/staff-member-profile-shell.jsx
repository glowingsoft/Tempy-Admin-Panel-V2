import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

import { Iconify } from 'src/components/iconify';
import { WorkspacePageHeader } from 'src/components/workspace-page-header';
import { WORKSPACE_CHILD_BG, STAFF_PAGE_EYEBROW } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';

import { STAFF_PROFILE_NAV } from './staff-member-profile-nav';
import { StaffMemberProfileBanner } from './staff-member-profile-banner';

// ----------------------------------------------------------------------

const NAV_ITEM_SX = {
  borderRadius: 1.25,
  py: 0.85,
  px: 1.25,
  minHeight: 38,
  color: CLIENT_TEXT.primary,
  fontFamily: CLIENT_FONT_STACK,
  bgcolor: 'transparent',
  '&:hover': {
    bgcolor: CLIENT_TEXT.hoverBg,
  },
  '&.Mui-selected': {
    color: CLIENT_TEXT.primary,
    bgcolor: WORKSPACE_CHILD_BG,
    '&:hover': {
      bgcolor: WORKSPACE_CHILD_BG,
    },
  },
};

export function StaffMemberProfileShell({
  activeTab,
  onTabChange,
  onPreview,
  onSave,
  saving = false,
  canSave = true,
  banner,
  children,
}) {
  return (
    <Box>
      <WorkspacePageHeader
        eyebrow={STAFF_PAGE_EYEBROW.profile}
        title="My profile"
        description="Keep your details current and show care homes the experience and roles you bring."
        sx={{ mb: 2, pt: 0.5 }}
        slotProps={{
          title: { fontSize: { xs: '1.35rem', md: '1.5rem' }, fontWeight: 800 },
          description: { mt: 0.35, fontSize: 13 },
        }}
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={onPreview}
              startIcon={<Iconify icon="solar:eye-linear" width={16} />}
              sx={{ bgcolor: 'common.white', height: 34 }}
            >
              Preview profile
            </Button>
            {canSave ? (
              <Button
                size="small"
                variant="contained"
                onClick={onSave}
                disabled={saving}
                startIcon={<Iconify icon="solar:diskette-bold" width={16} />}
                sx={{ height: 34 }}
              >
                Save changes
              </Button>
            ) : null}
          </Stack>
        }
      />

      <StaffMemberProfileBanner {...banner} />

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', md: '240px minmax(0, 1fr)' },
        }}
      >
        <Card
          sx={{
            p: 1,
            borderRadius: 2.5,
            boxShadow: 'none',
            border: (t) => `1px solid ${t.vars.palette.divider}`,
            bgcolor: 'common.white',
            position: { md: 'sticky' },
            top: { md: 88 },
          }}
        >
          <Stack spacing={0.35}>
            {STAFF_PROFILE_NAV.map((item) => {
              const selected = activeTab === item.value;

              return (
                <ListItemButton
                  key={item.value}
                  selected={selected}
                  onClick={() => onTabChange(item.value)}
                  sx={NAV_ITEM_SX}
                >
                  <ListItemIcon sx={{ minWidth: 28, color: 'inherit' }}>
                    <Iconify icon={item.icon} width={16} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      component: 'span',
                      sx: {
                        fontFamily: CLIENT_FONT_STACK,
                        fontSize: 13.5,
                        lineHeight: '20px',
                        fontWeight: 600,
                        letterSpacing: '-0.01em',
                        color: 'inherit',
                      },
                    }}
                  />
                </ListItemButton>
              );
            })}
          </Stack>
        </Card>

        <Card
          sx={{
            minWidth: 0,
            p: { xs: 2, md: 2.5 },
            borderRadius: 2.5,
            boxShadow: 'none',
            border: (t) => `1px solid ${t.vars.palette.divider}`,
            bgcolor: 'common.white',
            // Flatten nested form cards so the right panel reads as one clean card
            '& .MuiCard-root': {
              boxShadow: 'none',
              border: (t) => `1px solid ${t.vars.palette.divider}`,
              bgcolor: WORKSPACE_CHILD_BG,
              borderRadius: 2,
            },
          }}
        >
          {children}
        </Card>
      </Box>
    </Box>
  );
}
