import { Controller, useFormContext } from 'react-hook-form';

import FormHelperText from '@mui/material/FormHelperText';

import {
  createPendingUpload,
  revokePendingUploadPreview,
} from 'src/utils/deferred-upload';

import { Upload, UploadBox, UploadAvatar } from '../upload';

// ----------------------------------------------------------------------

export function RHFUploadAvatar({ name, ...other }) {
  const { control, setValue, getValues } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const onDrop = (acceptedFiles) => {
          const file = acceptedFiles?.[0];
          if (!file) return;

          revokePendingUploadPreview(getValues(name));
          // Keep File for preview; AWS upload runs on Save Changes.
          setValue(name, file, { shouldValidate: true, shouldDirty: true });
        };

        return (
          <div>
            <UploadAvatar
              value={field.value}
              error={!!error}
              onDrop={onDrop}
              disabled={other.disabled}
              {...other}
            />

            {!!error && (
              <FormHelperText error sx={{ px: 2, textAlign: 'center' }}>
                {error.message}
              </FormHelperText>
            )}
          </div>
        );
      }}
    />
  );
}

// ----------------------------------------------------------------------

export function RHFUploadBox({ name, ...other }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <UploadBox value={field.value} error={!!error} {...other} />
      )}
    />
  );
}

// ----------------------------------------------------------------------

export function RHFUpload({ name, multiple, helperText, ...other }) {
  const { control, setValue, getValues } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const uploadProps = {
          multiple,
          accept: { 'image/*': [] },
          error: !!error,
          helperText: error?.message ?? helperText,
          disabled: other.disabled,
        };

        const onDrop = (acceptedFiles) => {
          if (!acceptedFiles?.length) return;

          if (multiple) {
            const prev = Array.isArray(field.value) ? field.value : [];
            const pending = acceptedFiles.map((file) => createPendingUpload(file)).filter(Boolean);
            // Store pending markers (preview + File) — upload on Save, not on select.
            setValue(name, [...prev, ...pending], { shouldValidate: true, shouldDirty: true });
            return;
          }

          revokePendingUploadPreview(getValues(name));
          const file = acceptedFiles[0];
          const pending = createPendingUpload(file);
          setValue(name, pending || file, {
            shouldValidate: true,
            shouldDirty: true,
          });
        };

        const onDelete = () => {
          revokePendingUploadPreview(field.value);
          setValue(name, multiple ? [] : null, { shouldValidate: true, shouldDirty: true });
        };

        const onRemove = (file) => {
          if (!multiple || !Array.isArray(field.value)) return;
          const next = field.value.filter((item) => item !== file);
          revokePendingUploadPreview(file);
          setValue(name, next, { shouldValidate: true, shouldDirty: true });
        };

        return (
          <Upload
            {...uploadProps}
            value={field.value}
            onDrop={onDrop}
            onDelete={onDelete}
            onRemove={onRemove}
            {...other}
          />
        );
      }}
    />
  );
}
