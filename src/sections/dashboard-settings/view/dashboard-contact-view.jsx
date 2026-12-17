import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Unstable_Grid2';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { WorkspaceContentCard } from 'src/components/workspace-content-card';
import { WorkspacePageHeader } from 'src/components/workspace-page-header';
import { DashboardContent } from 'src/layouts/dashboard';
import { STAFF_PAGE_EYEBROW, WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';

import {
  buildContactUsPayload,
  resolveSettingsAccountKey,
  validateContactUsPayload,
} from 'src/sections/dashboard-settings/dashboard-settings-api-utils';

import { useCreateContactUsMutation } from 'src/store/Reducer/dashboard-settings-api';

import { useViewOnly } from 'src/hooks/use-view-only';


const FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'background.paper',
    borderRadius: 1.5,
  },
};

function FieldIcon({ icon }) {
  return (
    <InputAdornment position="start">
      <Iconify icon={icon} width={20} sx={{ color: 'text.disabled' }} />
    </InputAdornment>
  );
}

function getDefaultContactForm(user) {
  return {
    name: String(user?.basicInfo?.name || user?.name || user?.displayName || '').trim(),
    email: String(user?.basicInfo?.email || user?.email || '').trim(),
    phoneNumber: '',
    subject: '',
    message: '',
  };
}

export function DashboardContactView() {
  // Admin viewing this account cannot send messages as it.
  const viewOnly = useViewOnly();
  const { user } = useSelector((state) => state.user);
  const accountKey = useMemo(() => resolveSettingsAccountKey(user), [user]);

  const [form, setForm] = useState(() => getDefaultContactForm(user));
  const [createContactUs, { isLoading: isSubmitting }] = useCreateContactUsMutation();

  useEffect(() => {
    setForm((prev) => {
      if (prev.name || prev.email || prev.subject || prev.message) return prev;
      return getDefaultContactForm(user);
    });
  }, [user]);

  const handleChange = useCallback((field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      if (!accountKey) {
        toast.error('Unable to resolve contact route for this account');
        return;
      }

      const payload = buildContactUsPayload(form);
      const validationError = validateContactUsPayload(payload);
      if (validationError) {
        toast.error(validationError);
        return;
      }

      try {
        const response = await createContactUs({ accountKey, ...payload }).unwrap();
        toast.success(response?.message || 'Message sent successfully');
        setForm((prev) => ({
          ...prev,
          phoneNumber: '',
          subject: '',
          message: '',
        }));
      } catch (err) {
        toast.error(err?.data?.message || err?.error || 'Failed to send message');
      }
    },
    [accountKey, createContactUs, form]
  );

  const fieldsDisabled = isSubmitting || !accountKey;

  return (
    <DashboardContent maxWidth="xl">
      <WorkspacePageHeader
        eyebrow={isStaffMemberAccount(user) ? STAFF_PAGE_EYEBROW.help : 'Support'}
        title="Contact Us"
        description="Send a message and the Tempy team will get back to you as soon as possible."
      />

      <WorkspaceContentCard
        component="form"
        onSubmit={handleSubmit}
        tintNestedCards={false}
        sx={{ p: { xs: 2.5, md: 3 } }}
      >
        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            bgcolor: WORKSPACE_CHILD_BG,
            border: (theme) => `1px solid ${theme.vars.palette.divider}`,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'common.white',
                color: 'primary.dark',
                border: (theme) => `1px solid ${theme.vars.palette.divider}`,
              }}
            >
              <Iconify icon="solar:chat-round-dots-bold" width={22} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 15 }}>
                We&apos;d love to hear from you
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Typical reply time is within 1–2 business days.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Grid container spacing={2.5}>
          <Grid xs={12} md={6}>
            <TextField
              label="Name"
              value={form.name}
              onChange={handleChange('name')}
              fullWidth
              required
              disabled={fieldsDisabled}
              sx={FIELD_SX}
              InputProps={{
                startAdornment: <FieldIcon icon="solar:user-bold" />,
              }}
            />
          </Grid>

          <Grid xs={12} md={6}>
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              fullWidth
              required
              disabled={fieldsDisabled}
              sx={FIELD_SX}
              InputProps={{
                startAdornment: <FieldIcon icon="solar:letter-bold" />,
              }}
            />
          </Grid>

          <Grid xs={12} md={6}>
            <TextField
              label="Phone number (optional)"
              value={form.phoneNumber}
              onChange={handleChange('phoneNumber')}
              fullWidth
              disabled={fieldsDisabled}
              sx={FIELD_SX}
              InputProps={{
                startAdornment: <FieldIcon icon="solar:phone-bold" />,
              }}
            />
          </Grid>

          <Grid xs={12} md={6}>
            <TextField
              label="Subject"
              value={form.subject}
              onChange={handleChange('subject')}
              fullWidth
              required
              disabled={fieldsDisabled}
              sx={FIELD_SX}
              InputProps={{
                startAdornment: <FieldIcon icon="solar:document-text-bold" />,
              }}
            />
          </Grid>

          <Grid xs={12}>
            <TextField
              label="Message"
              value={form.message}
              onChange={handleChange('message')}
              fullWidth
              required
              multiline
              minRows={6}
              disabled={fieldsDisabled}
              sx={FIELD_SX}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                    <Iconify icon="solar:pen-bold" width={20} sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid xs={12}>
            <Stack direction="row" justifyContent="flex-end">
              <LoadingButton
                type="submit"
                variant="contained"
                size="large"
                loading={isSubmitting}
                disabled={!accountKey}
                style={viewOnly ? { display: 'none' } : undefined}
                startIcon={<Iconify icon="solar:plain-bold" />}
                sx={{ minWidth: 180, fontWeight: 700 }}
              >
                Send message
              </LoadingButton>
            </Stack>
          </Grid>
        </Grid>
      </WorkspaceContentCard>
    </DashboardContent>
  );
}
