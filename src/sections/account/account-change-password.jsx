import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { useBoolean } from 'src/hooks/use-boolean';
import { useViewOnly } from 'src/hooks/use-view-only';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { handleApiError } from 'src/store/handleApiError';
import {
  useAdminChangePasswordMutation,
  useChangePasswordMutation,
} from 'src/store/Reducer/auth';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';
import {
  StaffProfileNotice,
  StaffProfileSaveRow,
  StaffProfileSectionHeader,
} from 'src/sections/staff-member/profile/staff-profile-section-chrome';

export const ChangePassWordSchema = zod
  .object({
    oldPassword: zod
      .string()
      .min(1, { message: 'Password is required!' })
      .min(6, { message: 'Password must be at least 6 characters!' }),
    newPassword: zod
      .string()
      .min(1, { message: 'New password is required!' })
      .min(6, { message: 'Password must be at least 6 characters!' }),
    confirmNewPassword: zod.string().min(1, { message: 'Confirm password is required!' }),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: 'New password must be different than old password',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match!',
    path: ['confirmNewPassword'],
  });

// ----------------------------------------------------------------------

export function AccountChangePassword() {
  const viewOnly = useViewOnly();
  const password = useBoolean();
  const { user } = useSelector((state) => state.user);
  const isAdmin = user?.permission === 1 || user?.accountState?.accountType === 'admin';
  const staffProfile = isStaffMemberAccount(user);

  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [adminChangePassword, { isLoading: isAdminLoading }] = useAdminChangePasswordMutation();

  const defaultValues = { oldPassword: '', newPassword: '', confirmNewPassword: '' };

  const methods = useForm({
    mode: 'onBlur',
    resolver: zodResolver(ChangePassWordSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    const payload = {
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    };

    try {
      await (isAdmin ? adminChangePassword(payload) : changePassword(payload)).unwrap();
      reset();
      toast.success('Password changed successfully');
    } catch (error) {
      toast.error(handleApiError(error));
    }
  });

  const passwordFields = (
    <>
      <Field.Text
        name="oldPassword"
        type={password.value ? 'text' : 'password'}
        label="Old password"
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Field.Text
        name="newPassword"
        label="New password"
        type={password.value ? 'text' : 'password'}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Field.Text
        name="confirmNewPassword"
        type={password.value ? 'text' : 'password'}
        label="Confirm new password"
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </>
  );

  const saveButton = (
    <LoadingButton
      type="submit"
      variant="contained"
      loading={isSubmitting || isLoading || isAdminLoading}
      sx={{ display: viewOnly ? 'none' : 'inline-flex' }}
    >
      {staffProfile ? 'Save password' : 'Save changes'}
    </LoadingButton>
  );

  if (staffProfile) {
    return (
      <Form methods={methods} onSubmit={onSubmit}>
        <StaffProfileSectionHeader
          title="Change password"
          description="Update the password you use to sign in to Tempy."
          badge="Security"
        />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>{passwordFields}</Box>

        <StaffProfileNotice>
          Choose a strong password you do not use elsewhere. You will stay signed in on this device
          after saving.
        </StaffProfileNotice>

        {!viewOnly ? <StaffProfileSaveRow action={saveButton} /> : null}
      </Form>
    );
  }

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Card
        sx={{
          p: 3,
          gap: 3,
          display: 'flex',
          flexDirection: 'column',
          '& .MuiLoadingButton-root': { ml: 'auto' },
        }}
      >
        {passwordFields}
        {saveButton}
      </Card>
    </Form>
  );
}
