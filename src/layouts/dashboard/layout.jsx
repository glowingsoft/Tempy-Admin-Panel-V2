import { useMemo } from 'react';

import { useTheme } from '@mui/material/styles';
import { iconButtonClasses } from '@mui/material/IconButton';

import { useBoolean } from 'src/hooks/use-boolean';
import { useAccountScopeGuard } from 'src/hooks/use-account-scope-guard';
import { useViewOnly } from 'src/hooks/use-view-only';

import { allLangs } from 'src/locales';
import { _contacts } from 'src/_mock';
import { CLIENT_TEXT, varAlpha, stylesMode } from 'src/theme/styles';

import { bulletColor } from 'src/components/nav-section';
import { useSettingsContext } from 'src/components/settings';

import { useSelector } from 'react-redux';

import { Main } from './main';
import { NavMobile } from './nav-mobile';
import { layoutClasses } from '../classes';
import { NavVertical } from './nav-vertical';
import { NavHorizontal } from './nav-horizontal';
import { useNavCountBadges } from './use-nav-count-badges';
import { _account, getAccountNav } from '../config-nav-account';
import { HeaderBase } from '../core/header-base';
import { _workspaces } from '../config-nav-workspace';
import { LayoutSection } from '../core/layout-section';
import { navData as dashboardNavData } from '../config-nav-dashboard';
import { navDataAdmin as dashboardNavDataAdmin } from '../config-nav-admin-dashboard';
import { navDataCareHome } from '../config-nav-care-home';
import { navDataAgency } from '../config-nav-agency';
import { navDataHospital } from '../config-nav-hospital';
import { navDataLocalAuthority } from '../config-nav-local-authority';
import { navDataIndividualHomeCare } from '../config-nav-individual-home-care';
import { navDataHomeCareCompany } from '../config-nav-home-care-company';
import { navDataStaffMember } from '../config-nav-staff-member';
import { ImpersonationBanner } from 'src/sections/admin/impersonation-banner';
import { TermsAcceptanceDialog } from 'src/sections/dashboard-settings/terms-acceptance-dialog';
import { getDashboardRootPath } from 'src/auth/utils/dashboard-path-utils';
import { ActiveBranchProvider } from 'src/sections/branches/active-branch-context';


const CREATE_ITEM_TITLE = /^(create|add|new)\b/i;


const NAV_API_PREFIX = new Map([
  [navDataCareHome, '/web/care-home'],
  [navDataAgency, '/web/agency'],
  [navDataHospital, '/web/hospital'],
  [navDataLocalAuthority, '/web/local-authority'],
  [navDataIndividualHomeCare, '/web/user'],
  [navDataHomeCareCompany, '/web/home-care-company'],
  [navDataStaffMember, '/web/nurse'],
]);

function withoutCreateItems(sections = []) {
  const prune = (items = []) =>
    items
      .filter((item) => !CREATE_ITEM_TITLE.test(String(item?.title || '')))
      .map((item) => (item.children ? { ...item, children: prune(item.children) } : item));

  return sections.map((section) => ({ ...section, items: prune(section.items) }));
}

function isIndividualHomeCareAccount(user) {
  const permission = Number(user?.permission);
  const accountType = user?.accountState?.accountType || user?.accountType || user?.userType;
  return (
    permission === 6 ||
    accountType === 'individual_home_care' ||
    accountType === 'individualHomeCare' ||
    accountType === 'user'
  );
}

export function DashboardLayout({ sx, children, data }) {
  useAccountScopeGuard();

  const theme = useTheme();

  const mobileNavOpen = useBoolean();

  const { user } = useSelector((state) => state.user);

  const settings = useSettingsContext();

  const navColorVars = useNavColorVars(theme, settings);

  const layoutQuery = 'lg';


  const viewOnly = useViewOnly();

  const roleNavData = useMemo(() => {
    if (user?.permission === 1) {
      return dashboardNavDataAdmin;
    }

    const accountType = user?.accountState?.accountType;

    if (accountType === 'care_home' || user?.permission === 2) {
      return navDataCareHome;
    }

    if (accountType === 'agency' || user?.permission === 3) {
      return navDataAgency;
    }

    if (accountType === 'hospital_nhs' || user?.permission === 4) {
      return navDataHospital;
    }

    if (accountType === 'local_authority' || user?.permission === 5) {
      return navDataLocalAuthority;
    }

    if (isIndividualHomeCareAccount(user)) {
      return navDataIndividualHomeCare;
    }

    if (accountType === 'home_care_company' || user?.permission === 7) {
      return navDataHomeCareCompany;
    }

    if (accountType === 'staff_member' || user?.permission === 8) {
      return navDataStaffMember;
    }

    return data?.nav ?? dashboardNavData;
  }, [user, data?.nav]);

  const scopedNavData = useMemo(
    () => (viewOnly ? withoutCreateItems(roleNavData) : roleNavData),
    [roleNavData, viewOnly]
  );

  const navData = useNavCountBadges(scopedNavData, NAV_API_PREFIX.get(roleNavData));

  const logoHref = useMemo(
    () => getDashboardRootPath(user?.permission, user?.accountState?.accountType || user?.accountType),
    [user?.permission, user?.accountState?.accountType, user?.accountType]
  );

  const accountNav = useMemo(
    () => getAccountNav({ permission: user?.permission }) || _account,
    [user?.permission]
  );

  const isNavMini = settings.navLayout === 'mini';

  const isNavHorizontal = settings.navLayout === 'horizontal';

  const isNavVertical = isNavMini || settings.navLayout === 'vertical';

  return (
    <ActiveBranchProvider>
      <>
        <NavMobile
          data={navData}
          logoHref={logoHref}
          open={mobileNavOpen.value}
          onClose={mobileNavOpen.onFalse}
          cssVars={navColorVars.section}
        />

        <LayoutSection
          headerSection={
            <HeaderBase
              layoutQuery={layoutQuery}
              disableElevation
              disableOffset
              onOpenNav={mobileNavOpen.onTrue}
              data={{
                nav: navData,
                langs: allLangs,
                account: accountNav,
                contacts: _contacts,
                workspaces: _workspaces,
              }}
              slotsDisplay={{
                signIn: false,
                purchase: false,
                helpLink: false,
                settings: false,
                notifications: Number(user?.permission) !== 1,
                staffRequests:
                  user?.accountState?.accountType === 'staff_member' ||
                  Number(user?.permission) === 8,
                contacts: false,
              }}
              sx={{
                bgcolor: 'common.white',
                color: '#203449',
                borderBottom: '1px solid var(--layout-nav-border-color)',
                boxShadow: 'none',
                [`& .${iconButtonClasses.root}`]: {
                  color: '#203449',
                },
              }}
              slots={{
                topArea: <ImpersonationBanner />,
                bottomArea: isNavHorizontal ? <NavHorizontal data={navData} layoutQuery={layoutQuery} cssVars={navColorVars.section} /> : null,
              }}
              slotProps={{
                toolbar: {
                  sx: {
                    bgcolor: 'common.white',
                    color: '#203449',
                    [`& [data-slot="logo"]`]: {
                      display: 'none',
                    },
                    [`& [data-area="right"]`]: {
                      gap: { xs: 0, sm: 0.75 },
                    },
                    [`& .${iconButtonClasses.root}`]: {
                      color: '#203449',
                    },
                    ...(isNavHorizontal && {
                      bgcolor: 'var(--layout-nav-bg)',
                      [`& .${iconButtonClasses.root}`]: {
                        color: '#203449',
                      },
                      [theme.breakpoints.up(layoutQuery)]: {
                        height: 'var(--layout-nav-horizontal-height)',
                      },
                      [`& [data-slot="workspaces"]`]: {
                        color: 'var(--layout-nav-text-primary-color)',
                      },
                      [`& [data-slot="logo"]`]: {
                        display: 'none',
                        [theme.breakpoints.up(layoutQuery)]: {
                          display: 'inline-flex',
                        },
                      },
                      [`& [data-slot="divider"]`]: {
                        [theme.breakpoints.up(layoutQuery)]: {
                          display: 'flex',
                        },
                      },
                    }),
                  },
                },
                container: {
                  maxWidth: false,
                  sx: {
                    ...(isNavVertical && { px: { [layoutQuery]: 5 } }),
                  },
                },
              }}
            />
          }
          sidebarSection={
            isNavHorizontal ? null : (
              <NavVertical
                data={navData}
                logoHref={logoHref}
                isNavMini={isNavMini}
                layoutQuery={layoutQuery}
                cssVars={navColorVars.section}
                onToggleNav={() => settings.onUpdateField('navLayout', settings.navLayout === 'vertical' ? 'mini' : 'vertical')}
              />
            )
          }
          footerSection={null}
          cssVars={{
            ...navColorVars.layout,
            '--layout-transition-easing': 'linear',
            '--layout-transition-duration': '120ms',
            '--layout-nav-mini-width': '88px',
            '--layout-nav-vertical-width': '280px',
            '--layout-nav-horizontal-height': '64px',
            '--layout-dashboard-content-pt': theme.spacing(3),
            '--layout-dashboard-content-pb': theme.spacing(8),
            '--layout-dashboard-content-px': theme.spacing(5),
            '--layout-main-bg': '#F4F8FB',
          }}
          sx={{
            [`& .${layoutClasses.hasSidebar}`]: {
              bgcolor: 'var(--layout-main-bg)',
              [theme.breakpoints.up(layoutQuery)]: {
                transition: theme.transitions.create(['padding-left'], {
                  easing: 'var(--layout-transition-easing)',
                  duration: 'var(--layout-transition-duration)',
                }),
                pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
              },
            },
            ...sx,
          }}
        >
          <Main isNavHorizontal={isNavHorizontal} sx={{ bgcolor: 'var(--layout-main-bg)' }}>
            {children}
          </Main>
        </LayoutSection>

        <TermsAcceptanceDialog />
      </>
    </ActiveBranchProvider>
  );
}


function useNavColorVars(theme, settings) {
  const {
    vars: { palette },
  } = theme;

  return useMemo(() => {
    switch (settings.navColor) {
      case 'integrate':
        return {
          layout: {
            '--layout-nav-bg': palette.common.white,
            '--layout-nav-horizontal-bg': palette.common.white,
            '--layout-nav-border-color': varAlpha(palette.grey['500Channel'], 0.12),
            // Client demo sidebar (Inter + slate ink)
            '--layout-nav-text-primary-color': CLIENT_TEXT.primary,
            '--layout-nav-text-secondary-color': CLIENT_TEXT.primary,
            '--layout-nav-text-disabled-color': palette.text.disabled,
            [stylesMode.dark]: {
              '--layout-nav-bg': palette.grey[900],
              '--layout-nav-border-color': varAlpha(palette.primary.mainChannel, 0.16),
              '--layout-nav-horizontal-bg': varAlpha(palette.grey['900Channel'], 0.96),
            },
          },
          section: {
            '--nav-item-color': CLIENT_TEXT.primary,
            '--nav-item-root-active-color': palette.primary.main,
            '--nav-item-root-open-color': CLIENT_TEXT.primary,
            '--nav-item-sub-active-color': palette.primary.main,
            '--nav-item-sub-open-color': CLIENT_TEXT.primary,
            '--nav-subheader-color': CLIENT_TEXT.muted,
            '--nav-subheader-hover-color': CLIENT_TEXT.muted,
            '--nav-item-root-active-bg': CLIENT_TEXT.activeBg,
            '--nav-item-root-active-hover-bg': '#E1ECF7',
            '--nav-item-hover-bg': CLIENT_TEXT.hoverBg,
            '--nav-item-sub-active-bg': CLIENT_TEXT.activeBg,
          },
        };
      case 'apparent':
        return {
          layout: {
            '--layout-nav-bg': palette.grey[900],
            '--layout-nav-horizontal-bg': varAlpha(palette.grey['900Channel'], 0.96),
            '--layout-nav-border-color': 'transparent',
            '--layout-nav-text-primary-color': palette.common.white,
            '--layout-nav-text-secondary-color': palette.grey[500],
            '--layout-nav-text-disabled-color': palette.grey[600],
            [stylesMode.dark]: {
              '--layout-nav-bg': palette.grey[800],
              '--layout-nav-horizontal-bg': varAlpha(palette.grey['800Channel'], 0.8),
            },
          },
          section: {
            '--nav-item-caption-color': palette.grey[600],
            '--nav-subheader-color': palette.grey[600],
            '--nav-subheader-hover-color': palette.common.white,
            '--nav-item-color': palette.grey[500],
            '--nav-item-root-active-color': palette.primary.light,
            '--nav-item-root-open-color': palette.common.white,
            '--nav-bullet-light-color': bulletColor.dark,
            ...(settings.navLayout === 'vertical' && {
              '--nav-item-sub-active-color': palette.common.white,
              '--nav-item-sub-open-color': palette.common.white,
            }),
          },
        };
      default:
        throw new Error(`Invalid color: ${settings.navColor}`);
    }
  }, [
    palette.background.default,
    palette.background.defaultChannel,
    palette.primary.lighter,
    palette.primary.main,
    palette.primary.mainChannel,
    palette.common.white,
    palette.primary.light,
    palette.grey,
    palette.text.disabled,
    palette.text.primary,
    palette.text.secondary,
    settings.navColor,
    settings.navLayout,
  ]);
}
