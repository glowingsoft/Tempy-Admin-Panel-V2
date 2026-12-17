import { z as zod } from 'zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDispatch } from 'react-redux';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import LoadingButton from '@mui/lab/LoadingButton';

import { fData } from 'src/utils/format-number';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { ModuleLoading } from 'src/components/loading-screen';
import {
  StaffProfileNotice,
  StaffProfileSaveRow,
  StaffProfileSectionHeader,
  STAFF_PROFILE_PANEL_SX,
} from 'src/sections/staff-member/profile/staff-profile-section-chrome';

import { useBoolean } from 'src/hooks/use-boolean';
import { useMockedUser } from 'src/auth/hooks';
import { useRouter } from 'src/routes/hooks';
import { setUser, logout as logoutAction } from 'src/store/slices/userSlice';
import { clearImpersonation } from 'src/store/slices/impersonationSlice';
import { clearStoragePreservingUiPrefs } from 'src/hooks/use-persisted-view-mode';
import { useViewOnly } from 'src/hooks/use-view-only';
import { handleApiError } from 'src/store/handleApiError';
import {
  useGetUserByIdQuery,
  useUpdateUserByIdMutation,
} from 'src/store/Reducer/users-api';
import { useDeleteAccountMutation, useLogoutMutation } from 'src/store/Reducer/auth';
import { signOut as jwtSignOut } from 'src/auth/context/jwt/action';

import {
  buildLogoutPayload,
  buildUpdateProfilePayload,
  getProfileUserId,
  isBlueTickActive,
} from './account-profile-utils';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';
import { StaffMemberPersonalSummaryField } from 'src/sections/staff-member/profile/staff-member-personal-summary-field';
import {
  resolveProfileAssetUrl,
  resolveUploadedAssetUrl,
  useUploadAwsFileMutation,
} from 'src/store/Reducer/upload-api';
import { flushPendingUpload, toUploadedUrlString } from 'src/utils/deferred-upload';
import { isValidLngLat } from 'src/sections/branches/geo-coordinates';
import { geocodeAddress } from 'src/sections/tempy-home/standalone-address-input';
import { useCompanyPaysBreaks } from 'src/sections/care-home/jobs/company-break-settings';


export const UpdateUserSchema = zod.object({
  displayName: zod.string().min(1, { message: 'Name is required!' }),
  email: zod
    .string()
    .min(1, { message: 'Email is required!' })
    .email({ message: 'Email must be a valid email address!' }),
  photoURL: zod.any().optional().nullable(),
  phoneNumber: zod.string().optional().nullable(),
  country: zod.string().optional().nullable(),
  address: zod.string().min(1, { message: 'Address Line 1 is required!' }),
  addressLine2: zod.string().optional().nullable(),
  state: zod.string().optional().nullable(),
  city: zod.string().optional().nullable(),
  zipCode: zod.string().optional().nullable(),
  longitude: zod.preprocess(
    (v) => (v === '' || v == null ? 0 : v),
    zod.coerce.number().optional()
  ),
  latitude: zod.preprocess(
    (v) => (v === '' || v == null ? 0 : v),
    zod.coerce.number().optional()
  ),
});

function resolveProfilePhotoValue(profile, fallbackUser) {
  const candidates = [
    fallbackUser?.photoURL,
    fallbackUser?.profileIcon,
    fallbackUser?.basicInfo?.profileIcon,
    profile?.photoURL,
    profile?.profileIconUrl,
    profile?.profileIcon,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    if (typeof candidate === 'object' && !(candidate instanceof File)) {
      return candidate;
    }
    const url = resolveProfileAssetUrl(candidate);
    if (url) return url;
  }

  return null;
}

function buildDefaults(profile, fallbackUser) {
  const fallbackLocation =
    (fallbackUser?.location && typeof fallbackUser.location === 'object'
      ? fallbackUser.location
      : null) || {};

  return {
    displayName: profile?.name || fallbackUser?.basicInfo?.name || fallbackUser?.displayName || '',
    email: profile?.email || fallbackUser?.email || '',
    photoURL: resolveProfilePhotoValue(profile, fallbackUser),
    phoneNumber:
      profile?.phoneLabel ||
      (typeof fallbackUser?.phoneNumber === 'string' ? fallbackUser.phoneNumber : '') ||
      '',
    country: profile?.country || fallbackLocation.country || '',
    address:
      profile?.address ||
      profile?.addressLine1 ||
      profile?.fullAddress ||
      fallbackLocation.addressLine1 ||
      fallbackLocation.fullAddress ||
      '',
    addressLine2: profile?.addressLine2 || fallbackLocation.addressLine2 || '',
    state: profile?.state || fallbackLocation.state || '',
    city: profile?.city || fallbackLocation.city || '',
    zipCode:
      profile?.postalCode ||
      profile?.zipCode ||
      (fallbackLocation.postalCode != null ? String(fallbackLocation.postalCode) : '') ||
      '',
    longitude: profile?.longitude ?? 0,
    latitude: profile?.latitude ?? 0,
  };
}

export function AccountGeneral() {
  const viewOnly = useViewOnly();
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useMockedUser();
  const deleteConfirm = useBoolean();

  const userId = getProfileUserId(user);
  const staffProfile = isStaffMemberAccount(user);
  const { canConfigure: canConfigureBreaks, paysBreaks, setPaysBreaks } = useCompanyPaysBreaks();
  const [personalSummary, setPersonalSummary] = useState('');

  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetUserByIdQuery(userId, { skip: !userId });

  const [uploadAwsFile] = useUploadAwsFileMutation();
  const [updateUser, { isLoading: updating }] = useUpdateUserByIdMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();
  const [logoutApi] = useLogoutMutation();

  const defaultValues = useMemo(() => buildDefaults(profile, user), [profile, user]);
  const profileVerified = isBlueTickActive(profile || user);

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(UpdateUserSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    setValue,
    formState: { isSubmitting, dirtyFields },
  } = methods;

  useEffect(() => {
    reset(buildDefaults(profile, user));
  }, [profile, reset, user]);

  useEffect(() => {
    if (!staffProfile) return;
    setPersonalSummary(String(profile?.bio || '').trim());
  }, [profile?.bio, staffProfile]);

  const clearLocalSession = async () => {
    try {
      await jwtSignOut();
    } catch {
    }
    dispatch(logoutAction());
    dispatch(clearImpersonation());
    clearStoragePreservingUiPrefs();
    sessionStorage.clear();
    router.replace('/');
  };

  const onSubmit = handleSubmit(
    async (data) => {
      if (!userId) {
        toast.error('User id not found. Please sign in again.');
        return;
      }

      try {
        const address = String(data.address || '').trim();
        const longitude = Number(data.longitude);
        const latitude = Number(data.latitude);
        const missingCoordinates =
          !isValidLngLat(longitude, latitude) || (longitude === 0 && latitude === 0);

        let profileData = data;

        if (dirtyFields.address || missingCoordinates) {
          const geocoded = await geocodeAddress(address);
          const geoLatitude = Number(geocoded?.latitude);
          const geoLongitude = Number(geocoded?.longitude);

          if (
            !geocoded ||
            !isValidLngLat(geoLongitude, geoLatitude) ||
            (geoLongitude === 0 && geoLatitude === 0)
          ) {
            toast.error('Could not find this address on the map. Pick a suggestion from the list.');
            return;
          }

          setValue('latitude', geoLatitude, { shouldDirty: true });
          setValue('longitude', geoLongitude, { shouldDirty: true });

          const city = String(data.city || '').trim() || geocoded.city || '';
          const state = String(data.state || '').trim() || geocoded.state || '';
          const country = String(data.country || '').trim() || geocoded.country || '';
          const zipCode = String(data.zipCode || '').trim() || geocoded.postalCode || '';

          if (!String(data.city || '').trim() && city) setValue('city', city, { shouldDirty: true });
          if (!String(data.state || '').trim() && state) setValue('state', state, { shouldDirty: true });
          if (!String(data.country || '').trim() && country) {
            setValue('country', country, { shouldDirty: true });
          }
          if (!String(data.zipCode || '').trim() && zipCode) {
            setValue('zipCode', zipCode, { shouldDirty: true });
          }

          profileData = {
            ...data,
            latitude: geoLatitude,
            longitude: geoLongitude,
            city,
            state,
            country,
            zipCode,
          };
        }

        const flushedPhoto = await flushPendingUpload(profileData.photoURL, uploadAwsFile);
        const photoForApi = flushedPhoto;
        if (flushedPhoto !== profileData.photoURL) {
          setValue('photoURL', flushedPhoto, { shouldDirty: true });
        }

        const payload = {
          ...buildUpdateProfilePayload({
            ...profileData,
            photoURL: photoForApi,
            ...(canConfigureBreaks ? { paysBreaks } : {}),
          }),
          ...(staffProfile
            ? {
                bio: String(personalSummary || '').trim(),
                summary: String(personalSummary || '').trim(),
                about: String(personalSummary || '').trim(),
              }
            : {}),
        };
        const updated = await updateUser({ id: userId, ...payload }).unwrap();

        const updatedName = updated.name || payload.name;
        const updatedPhoto =
          toUploadedUrlString(flushedPhoto) ||
          resolveUploadedAssetUrl(flushedPhoto) ||
          updated.profileIcon ||
          payload.profileIcon;

        dispatch(
          setUser({
            ...user,
            ...updated?.raw,
            basicInfo: {
              ...(user?.basicInfo || {}),
              ...(updated?.raw?.basicInfo || {}),
              name: updatedName,
              profileIcon: updatedPhoto,
            },
            name: updatedName,
            displayName: updatedName,
            profileIcon: updatedPhoto,
            photoURL: updatedPhoto,
            location: updated.location || payload.location,
            phoneNumber: updated.phoneNumber || payload.phoneNumber || user?.phoneNumber,
            email: updated.email || user?.email,
            ...(typeof payload.paysBreaks === 'boolean' ? { paysBreaks: payload.paysBreaks } : {}),
          })
        );

        toast.success('Profile updated successfully');
        refetch();
      } catch (err) {
        toast.error(handleApiError(err));
      }
    },
    (errors) => {
      const first = Object.values(errors || {}).find((e) => e?.message)?.message;
      toast.error(first || 'Please fix the highlighted fields.');
    }
  );

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount().unwrap();
      try {
        await logoutApi(buildLogoutPayload()).unwrap();
      } catch {
      }
      deleteConfirm.onFalse();
      toast.success('Account deleted');
      await clearLocalSession();
    } catch (err) {
      toast.error(handleApiError(err));
    }
  };

  if (!userId) {
    return <Alert severity="warning">Unable to load profile. Please sign in again.</Alert>;
  }

  if (isLoading && !profile) {
    return <ModuleLoading />;
  }

  const errorBanner = isError ? (
    <Alert
      severity="error"
      sx={{ mb: 2.5 }}
      action={
        <Button color="inherit" size="small" onClick={() => refetch()}>
          Retry
        </Button>
      }
    >
      {handleApiError(error) || 'Could not load profile.'}
    </Alert>
  ) : null;

  const deleteAccountLink = !viewOnly ? (
    <Box
      sx={{
        mt: 2.5,
        pt: 1.5,
        borderTop: '1px dashed',
        borderColor: 'divider',
        textAlign: 'right',
      }}
    >
      <Button
        size="small"
        color="inherit"
        onClick={deleteConfirm.onTrue}
        sx={{
          color: 'text.disabled',
          typography: 'caption',
          '&:hover': { color: 'error.main', bgcolor: 'transparent' },
        }}
      >
        Delete account
      </Button>
    </Box>
  ) : null;

  const confirmDelete = (
    <ConfirmDialog
      open={deleteConfirm.value}
      onClose={deleting ? undefined : deleteConfirm.onFalse}
      title="Delete account"
      content="Are you sure you want to permanently delete your account?"
      action={
        <LoadingButton
          variant="contained"
          color="error"
          loading={deleting}
          onClick={handleDeleteAccount}
        >
          Delete
        </LoadingButton>
      }
    />
  );

  return (
    <>
      <Form methods={methods} onSubmit={onSubmit}>
        <StaffProfileSectionHeader
          title="Personal details"
          description="Contact and location details for your account."
          badge="Account details"
        />

        {errorBanner}

        <Box sx={STAFF_PROFILE_PANEL_SX.photoRow}>
          <Box sx={{ flexShrink: 0 }} data-account-photo-upload>
            <Field.UploadAvatar
              name="photoURL"
              verified={profileVerified}
              maxSize={3145728}
              sx={{
                width: 64,
                height: 64,
                p: 0.5,
                m: 0,
                '& .upload-placeholder svg': { width: 18, height: 18 },
                '& .upload-placeholder .MuiTypography-root': { display: 'none' },
              }}
            />
          </Box>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 14, color: 'text.primary' }}>
              Profile photo
            </Typography>
            <Typography sx={{ mt: 0.35, color: 'text.secondary', fontSize: 12.5 }}>
              Use a clear, professional photo. JPG or PNG, up to {fData(3145728)}.
            </Typography>
          </Box>
          {!viewOnly ? (
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              sx={{
                flexShrink: 0,
                bgcolor: 'common.white',
                height: 34,
                fontWeight: 700,
                alignSelf: { xs: 'stretch', sm: 'center' },
              }}
              onClick={() => {
                const input = document.querySelector(
                  '[data-account-photo-upload] input[type="file"]'
                );
                input?.click();
              }}
            >
              Upload photo
            </Button>
          ) : null}
        </Box>

        <Box
          rowGap={2.25}
          columnGap={2}
          display="grid"
          gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
        >
          <Field.Text name="displayName" label="Full name" InputLabelProps={{ shrink: true }} />
          <Box>
            <Field.Text
              name="email"
              label="Email address"
              disabled
              InputLabelProps={{ shrink: true }}
            />
            <Typography sx={{ mt: 0.75, color: 'text.secondary', fontSize: 12 }}>
              To change your email, contact support.
            </Typography>
          </Box>
          <Field.Phone name="phoneNumber" label="Phone number" country="GB" />
          <Field.Text name="country" label="Country" InputLabelProps={{ shrink: true }} />
          <Field.GoogleAddress name="address" label="Address Line 1" />
          <Field.Text
            name="addressLine2"
            label="Address Line 2 (optional)"
            InputLabelProps={{ shrink: true }}
          />
          <Field.Text name="city" label="Town or city" InputLabelProps={{ shrink: true }} />
          <Field.Text name="zipCode" label="Postcode" InputLabelProps={{ shrink: true }} />
          <Field.Text name="state" label="County (optional)" InputLabelProps={{ shrink: true }} />
          {staffProfile ? (
            <StaffMemberPersonalSummaryField
              value={personalSummary}
              onChange={setPersonalSummary}
            />
          ) : null}
        </Box>

        {canConfigureBreaks && !viewOnly ? (
          <Box
            sx={{
              mt: 2.5,
              p: 2,
              borderRadius: 2,
              bgcolor: STAFF_PROFILE_PANEL_SX.photoRow.bgcolor,
              border: (t) => `1px solid ${t.vars.palette.divider}`,
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: 14, mb: 0.35 }}>Breaks</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 12.5, mb: 1.25 }}>
              Saved on your profile and used to pre-fill new shift requests. You can still change
              paid / unpaid / no break on each shift.
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={paysBreaks}
                  onChange={(event) => {
                    setPaysBreaks(event.target.checked);
                    toast.success(
                      event.target.checked
                        ? 'New shifts default to paid break'
                        : 'New shifts default to unpaid break'
                    );
                  }}
                />
              }
              label="We pay breaks"
            />
          </Box>
        ) : null}

        <StaffProfileNotice>
          {staffProfile
            ? "Your contact details and full address are kept for account and matching purposes. They aren't shown on your public worker profile."
            : 'Your contact and organisation details are kept for account and matching purposes on Tempy.'}
        </StaffProfileNotice>

        {!viewOnly ? (
          <StaffProfileSaveRow
            action={
              <LoadingButton type="submit" variant="contained" loading={isSubmitting || updating}>
                Save personal details
              </LoadingButton>
            }
          />
        ) : null}

        {deleteAccountLink}
      </Form>

      {confirmDelete}
    </>
  );
}
