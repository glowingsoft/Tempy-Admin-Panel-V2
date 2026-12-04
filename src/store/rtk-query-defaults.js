import { defaultSerializeQueryArgs } from '@reduxjs/toolkit/query';

export const BRANCH_LIST_ARGS = { page: 0, limit: 100 };

export const REFETCH_IF_STALE_SECONDS = 60;

export const staleIfOlder = {
  refetchOnMountOrArgChange: REFETCH_IF_STALE_SECONDS,
  refetchOnFocus: false,
  refetchOnReconnect: true,
};

/** Shared sites list — layout already subscribed; don't remount-refetch on every module. */
export const branchListQueryOptions = {
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
};


export function normalizeBranchListArgs(queryArgs = {}) {
  const page = Number(queryArgs?.page);
  const limit = Number(queryArgs?.limit);
  const normalized = {
    page: Number.isFinite(page) ? page : 0,
    limit: Number.isFinite(limit) && limit > 0 ? limit : 100,
  };

  const status = String(queryArgs?.status || '').trim();
  if (status && status !== 'all') normalized.status = status;

  const keyword = String(queryArgs?.keyword || '').trim();
  if (keyword) normalized.keyword = keyword;

  return normalized;
}

export function serializeBranchListQueryArgs({ endpointName, queryArgs, endpointDefinition }) {
  return defaultSerializeQueryArgs({
    endpointName,
    queryArgs: normalizeBranchListArgs(queryArgs),
    endpointDefinition,
  });
}
