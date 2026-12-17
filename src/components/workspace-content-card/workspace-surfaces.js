import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';

// ----------------------------------------------------------------------

/** Grey/blue panel used for dashboard widgets (Open jobs, status cards, …). */
export const workspacePanelSx = {
  bgcolor: WORKSPACE_CHILD_BG,
  boxShadow: 'none',
  border: (t) => `1px solid ${t.vars.palette.divider}`,
  borderRadius: 2,
};

/**
 * White data row / chip sitting on a grey workspace panel.
 * Use for list items, legend rows, metric lines — grey ke upar white feel.
 */
export const workspaceDataRowSx = {
  bgcolor: 'common.white',
  borderRadius: 1.5,
  border: (t) => `1px solid ${t.vars.palette.divider}`,
  px: 1.5,
  py: 1.25,
};

/** White table / content surface inside a grey panel. */
export const workspaceDataSurfaceSx = {
  bgcolor: 'common.white',
  borderRadius: 1.5,
  border: (t) => `1px solid ${t.vars.palette.divider}`,
  overflow: 'hidden',
};
