import { useMemo } from 'react';

import { StaffProfilePreviewSheet } from './staff-profile-preview-sheet';
import { mapStaffToProfilePreview } from './staff-profile-preview-map';

// ----------------------------------------------------------------------

export function StaffDetailsContent({ staff }) {
  const preview = useMemo(() => (staff ? mapStaffToProfilePreview(staff) : null), [staff]);

  if (!staff || !preview) return null;

  return (
    <StaffProfilePreviewSheet
      name={preview.name}
      photoURL={preview.photoURL}
      subtitle={preview.subtitle}
      details={preview.details}
      rightToWork={preview.rightToWork}
      dbs={preview.dbs}
      mandatoryTraining={preview.mandatoryTraining}
      additionalTraining={preview.additionalTraining}
      checkLog={preview.checkLog}
      pdfUrl={preview.pdfUrl}
      profileId={staff.staffId || staff.nurseId || staff.userId || staff.id || ''}
      canAddTraining={false}
      showDownloadPdf
    />
  );
}
