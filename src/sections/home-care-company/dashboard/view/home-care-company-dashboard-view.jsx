import { useMemo } from 'react';

import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Unstable_Grid2';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { STAFF_PAGE_EYEBROW } from 'src/layouts/staff-page-eyebrows';

import { useSelector } from 'react-redux';

import { useGetHomeCareCompanyDashboardQuery } from 'src/store/Reducer/home-care-company-dashboard-api';
import { useScopedUserId } from 'src/hooks/use-scoped-user-id';

import { DashboardNavCard } from 'src/sections/dashboard/dashboard-nav-card';
import { DashboardQuickAccess } from 'src/sections/dashboard/dashboard-quick-access';
import { DashboardActivityList } from 'src/sections/dashboard/dashboard-activity-list';
import { DashboardBranchesActivity } from 'src/sections/dashboard/dashboard-branches-activity';
import { DashboardEarningsChart } from 'src/sections/dashboard/dashboard-earnings-chart';
import { DashboardOverviewChart } from 'src/sections/dashboard/dashboard-overview-chart';
import { DashboardOverviewHeader } from 'src/sections/dashboard/dashboard-overview-header';
import { DashboardShiftsEarnings } from 'src/sections/dashboard/dashboard-shifts-earnings';
import { DashboardStatusBreakdown } from 'src/sections/dashboard/dashboard-status-breakdown';
import { DashboardWinRateByRegion } from 'src/sections/dashboard/dashboard-win-rate-by-region';
import {
  DASHBOARD_LINK_MAPS,
  withDashboardLinks,
} from 'src/sections/dashboard/dashboard-links';
import { ModuleLoading } from 'src/components/loading-screen';
import { WorkspaceContentCard } from 'src/components/workspace-content-card';
import { WorkspacePageHeader } from 'src/components/workspace-page-header';


const ROOT = paths.dashboard.homeCareCompany;

const MODULES = [
  {
    title: 'Shifts',
    description: 'Rotas · Bookings',
    icon: 'solar:calendar-bold-duotone',
    color: 'primary',
    href: ROOT.shifts,
  },
  {
    title: 'Staff',
    description: 'Team · Status',
    icon: 'solar:users-group-rounded-bold-duotone',
    color: 'info',
    href: ROOT.staff,
  },
  {
    title: 'Locations',
    description: 'Sites · Branches',
    icon: 'solar:map-point-bold-duotone',
    color: 'success',
    href: ROOT.branches,
  },
  {
    title: 'Jobs',
    description: 'Find · Apply',
    icon: 'solar:case-round-bold-duotone',
    color: 'secondary',
    href: ROOT.jobs,
  },
  {
    title: 'Bids',
    description: 'Submitted · Outcomes',
    icon: 'solar:document-text-bold-duotone',
    color: 'error',
    href: ROOT.bids,
  },
];

const EMPTY_DASHBOARD = {
  stats: [],
  sparklineSeries: [],
  chart: { categories: [], series: [] },
  breakdowns: [],
  recentActivity: [],
  branchesActivity: [],
  openJobs: [],
  winRateByRegion: [],
  shiftsAndEarnings: [],
  moduleValues: {},
};

export function HomeCareCompanyDashboardView() {
  const { user } = useSelector((state) => state.user);
  const scopeUserId = useScopedUserId();
  const displayName = user?.basicInfo?.name || 'Home Care Company';
  const { data, isLoading, isError, error } = useGetHomeCareCompanyDashboardQuery(
    { userId: scopeUserId },
    { skip: !scopeUserId }
  );
  const dashboard = useMemo(
    () => withDashboardLinks(data || EMPTY_DASHBOARD, DASHBOARD_LINK_MAPS.homeCareCompany),
    [data]
  );

  return (
    <DashboardContent maxWidth="xl">
      <WorkspacePageHeader
        eyebrow={STAFF_PAGE_EYEBROW.dashboard}
        title="Dashboard"
        description="Your shifts, staff and jobs at a glance."
      />

      <WorkspaceContentCard>
      {isLoading ? (
        <ModuleLoading />
      ) : isError ? (
        <Alert severity="error">
          {error?.data?.message || error?.error || 'Could not load dashboard'}
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid xs={12}>
            <DashboardOverviewHeader
              title={`Welcome back 👋\n${displayName}`}
              description="Here's what's happening across your company today."
              stats={dashboard.stats}
            />
          </Grid>

          <Grid xs={12} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardEarningsChart
              chart={dashboard.earningsGraph}
              href={ROOT.earnings}
            />
          </Grid>

          <DashboardQuickAccess description="Jump into live sections">
            {MODULES.map((module) => (
              <Grid
                key={module.title}
                xs={12}
                sm={6}
                sx={{ display: 'flex', flexDirection: 'column' }}
              >
                <DashboardNavCard
                  {...module}
                  value={dashboard.moduleValues[module.title]}
                />
              </Grid>
            ))}
          </DashboardQuickAccess>

          <Grid xs={12} lg={8} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardOverviewChart
              title="Company activity"
              subheader="Bookings and bids over the last 12 months"
              chart={dashboard.chart}
            />
          </Grid>

          <Grid xs={12} lg={4} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardActivityList
              title="Recent activity"
              items={dashboard.recentActivity}
            />
          </Grid>

          <Grid xs={12} lg={8} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardActivityList
              title="Open jobs"
              items={dashboard.openJobs || []}
            />
          </Grid>

          <Grid xs={12} lg={4} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardWinRateByRegion items={dashboard.winRateByRegion || []} />
          </Grid>

          <Grid xs={12} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardBranchesActivity
              title="Location Activity"
              items={dashboard.branchesActivity || []}
              href={ROOT.branches}
            />
          </Grid>

          <Grid xs={12} sx={{ display: 'flex', flexDirection: 'column' }}>
            <DashboardShiftsEarnings items={dashboard.shiftsAndEarnings || []} />
          </Grid>

          {dashboard.breakdowns.map((item) => (
            <Grid
              key={item.title}
              xs={12}
              sm={6}
              sx={{ display: 'flex', flexDirection: 'column' }}
            >
              <DashboardStatusBreakdown
                title={item.title}
                hint={item.hint}
                series={item.series}
                color={item.color}
                href={item.href}
              />
            </Grid>
          ))}

        </Grid>
      )}
      </WorkspaceContentCard>
    </DashboardContent>
  );
}
