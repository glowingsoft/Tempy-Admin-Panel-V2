import { useMemo } from 'react';

import { useGetNurseReviewsQuery } from 'src/store/Reducer/reviews-api';
import { useScopedUserId } from 'src/hooks/use-scoped-user-id';
import { useStaffCancellationStats } from 'src/sections/staff-member/jobs/use-staff-cancellation-stats';

import { calculateStaffRatingScores } from './staff-member-rating-utils';

// ----------------------------------------------------------------------

export function useStaffMemberRatingScores() {
  const userId = useScopedUserId();
  const cancellationStats = useStaffCancellationStats();

  // GET /reviews/all/:nurseId — reviews whose objectUser is this nurse (booking + user).
  const nurseReviewsQuery = useGetNurseReviewsQuery(
    { nurseId: userId, page: 0, limit: 200 },
    { skip: !userId }
  );

  const apiReviews = useMemo(
    () => nurseReviewsQuery.data?.data || [],
    [nurseReviewsQuery.data?.data]
  );

  const scores = useMemo(
    () => calculateStaffRatingScores(apiReviews, cancellationStats),
    [apiReviews, cancellationStats]
  );

  return {
    ...scores,
    cancellationStats,
    isLoading: nurseReviewsQuery.isLoading,
    isError: nurseReviewsQuery.isError,
    error: nurseReviewsQuery.error,
  };
}
