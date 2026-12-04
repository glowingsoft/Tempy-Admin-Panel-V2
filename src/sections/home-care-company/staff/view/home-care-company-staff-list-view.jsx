import { useState, useCallback, useMemo, useEffect } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { paths } from 'src/routes/paths';
import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { useViewOnly } from 'src/hooks/use-view-only';
import { DashboardContent } from 'src/layouts/dashboard';
import { toast } from 'src/components/snackbar';
import { mergeStatusCounts } from 'src/utils/status-counts';
import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  emptyRows,
  TableNoData,
  TableEmptyRows,
  TableHeadCustom,
  TablePaginationCustom,
  TableSkeleton,
} from 'src/components/table';
import { AGENCY_STAFF_STATUS_TABS } from 'src/_mock/_staff';
import {
  useCreateHomeCareCompanyStaffMutation,
  useDeleteHomeCareCompanyStaffMutation,
  useGetHomeCareCompanyStaffQuery,
  useImportHomeCareCompanyStaffMutation,
  useLazyGetHomeCareCompanyStaffImportTemplateQuery,
  useUpdateHomeCareCompanyStaffMutation,
} from 'src/store/Reducer/home-care-company-staff-api';
import { AgencyStaffTableRow } from 'src/sections/agency/staff/agency-staff-table-row';
import { StaffTableToolbar } from 'src/sections/staff/staff-table-toolbar';
import { AGENCY_STAFF_TABLE_HEAD, STAFF_TABLE_SX } from 'src/sections/staff/staff-table-styles';
import { HomeCareCompanyStaffFormDialog } from '../home-care-company-staff-form-dialog';
import { HomeCareCompanyStaffDetailsDialog } from '../home-care-company-staff-details-dialog';
import { StaffImportDialog } from 'src/sections/staff/staff-import-dialog';
import {
  downloadStaffImportTemplate,
  notifyStaffImportSummary,
  saveTemplateResponse,
  summarizeStaffImportResponse,
} from 'src/sections/staff/staff-import-utils';

const TABLE_HEAD = AGENCY_STAFF_TABLE_HEAD;
const TABLE_SX = STAFF_TABLE_SX;
const ROWS_PER_PAGE_OPTIONS = [5, 10, 25];

function applyFilter({ inputData, filters }) {
  const { name, status } = filters;
  let data = inputData;

  if (status && status !== 'all') {
    data = data.filter((staff) => (staff.status || 'pending') === status);
  }

  if (!name) return data;

  const query = name.toLowerCase();
  return data.filter(
    (staff) =>
      String(staff.name || '')
        .toLowerCase()
        .includes(query) ||
      String(staff.email || '')
        .toLowerCase()
        .includes(query) ||
      String(staff.id || '')
        .toLowerCase()
        .includes(query) ||
      String(staff.specialty || '')
        .toLowerCase()
        .includes(query)
  );
}

export function HomeCareCompanyStaffListView() {
  // Admin viewing this account: staff can be viewed, not added, edited or deleted.
  const viewOnly = useViewOnly();
  const table = useTable({ defaultDense: true, defaultRowsPerPage: 10 });
  const formDialog = useBoolean();
  const viewDialog = useBoolean();
  const deleteDialog = useBoolean();
  const importDialog = useBoolean();
  const [importing, setImporting] = useState(false);

  const [formMode, setFormMode] = useState('add');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [errorToastShown, setErrorToastShown] = useState(false);
  const [statusCountCache, setStatusCountCache] = useState({});
  const filters = useSetState({ name: '', status: 'all' });

  const { data, isLoading, isError, error, refetch } = useGetHomeCareCompanyStaffQuery({
    page: table.page,
    limit: table.rowsPerPage,
    status: filters.state.status,
    keyword: filters.state.name.trim(),
  });

  const [createStaff, { isLoading: creatingStaff }] = useCreateHomeCareCompanyStaffMutation();
  const [updateStaff, { isLoading: updatingStaff }] = useUpdateHomeCareCompanyStaffMutation();
  const [deleteStaff, { isLoading: deletingStaff }] = useDeleteHomeCareCompanyStaffMutation();
  const [importStaff] = useImportHomeCareCompanyStaffMutation();
  const [fetchImportTemplate, { isFetching: downloadingTemplate }] =
    useLazyGetHomeCareCompanyStaffImportTemplateQuery();

  const staffList = useMemo(() => data?.data || [], [data]);
  const totalCount = data?.meta?.totalRecords ?? data?.total_length ?? staffList.length;
  const existingStaffEmails = useMemo(
    () => staffList.map((staff) => staff.email).filter(Boolean),
    [staffList]
  );

  useEffect(() => {
    if (!isError || errorToastShown) return;
    toast.error(handleApiError(error) || 'Could not load staff list.');
    setErrorToastShown(true);
  }, [error, errorToastShown, isError]);

  const dataFiltered = useMemo(
    () => applyFilter({ inputData: staffList, filters: { name: '', status: 'all' } }),
    [staffList]
  );

  const canReset = !!filters.state.name || filters.state.status !== 'all';
  const listLoading = isLoading;

  useEffect(() => {
    if (listLoading) return;
    setStatusCountCache((prev) =>
      mergeStatusCounts(prev, {
        list: staffList,
        status: filters.state.status,
        totalRecords: data?.total_length ?? data?.meta?.totalRecords,
        meta: data?.meta,
      })
    );
  }, [data, filters.state.status, listLoading, staffList]);
  const notFound =
    (!listLoading && !dataFiltered.length && canReset) || (!listLoading && !dataFiltered.length);
  const formBusy = creatingStaff || updatingStaff;

  const handleViewRow = useCallback(
    (row) => {
      setSelectedStaff(row);
      viewDialog.onTrue();
    },
    [viewDialog]
  );

  const handleOpenAdd = useCallback(() => {
    setFormMode('add');
    setSelectedStaff(null);
    formDialog.onTrue();
  }, [formDialog]);

  const handleEditRow = useCallback(
    (row) => {
      setFormMode('edit');
      setSelectedStaff(row);
      formDialog.onTrue();
    },
    [formDialog]
  );

  const handleDeleteClick = useCallback(
    (row) => {
      setStaffToDelete(row);
      deleteDialog.onTrue();
    },
    [deleteDialog]
  );

  const handleFormSubmit = useCallback(
    async (payload) => {
      if (formMode === 'edit' && selectedStaff) {
        try {
          const editId = selectedStaff.membershipId || selectedStaff._id || selectedStaff.id;
          if (!editId) {
            toast.error('Staff record id missing — cannot update');
            throw new Error('Missing staff id');
          }
          const response = await updateStaff({ id: editId, ...payload }).unwrap();
          toast.success(pickApiToastMessage(response, 'Staff updated successfully!'));
          // List refreshes once via invalidatesTags — do not call refetch() again.
        } catch (err) {
          toast.error(handleApiError(err) || 'Failed to update staff');
          throw err;
        }
        return;
      }

      try {
        const response = await createStaff(payload).unwrap();
        toast.success(pickApiToastMessage(response, 'Staff added successfully!'));
        // List refreshes once via invalidatesTags — do not call refetch() again.
      } catch (err) {
        toast.error(handleApiError(err) || 'Failed to add staff');
        throw err;
      }
    },
    [createStaff, formMode, selectedStaff, updateStaff]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!staffToDelete) return;

    try {
      const response = await deleteStaff(staffToDelete.id).unwrap();
      toast.success(pickApiToastMessage(response, 'Staff deleted successfully!'));
      deleteDialog.onFalse();
      setStaffToDelete(null);
      table.onUpdatePageDeleteRow(dataFiltered.length);
      // List refreshes once via invalidatesTags — do not call refetch() again.
    } catch (err) {
      toast.error(handleApiError(err) || 'Failed to delete staff');
    }
  }, [staffToDelete, deleteStaff, deleteDialog, table, dataFiltered.length]);

  const handleImportStaff = useCallback(
    async (rows, file) => {
      if (!file) {
        toast.error('Choose a CSV file first');
        return false;
      }

      setImporting(true);
      try {
        const response = await importStaff(file).unwrap();
        const summary = summarizeStaffImportResponse(response);

        filters.setState({ name: '', status: 'all' });
        table.onResetPage();

        const result = notifyStaffImportSummary(summary, { toast, fallbackRowCount: rows.length });
        if (result.ok) importDialog.onFalse();
        return result;
      } catch (error) {
        const summary = summarizeStaffImportResponse(error?.data || error);
        if (summary.hasExplicitCounts || summary.errors.length) {
          return notifyStaffImportSummary(summary, { toast, fallbackRowCount: rows.length });
        }
        toast.error(handleApiError(error) || 'Failed to import staff');
        return { ok: false, summary: null };
      } finally {
        setImporting(false);
      }
    },
    [filters, importDialog, importStaff, table]
  );

  const handleDownloadTemplate = useCallback(async () => {
    try {
      const response = await fetchImportTemplate().unwrap();
      if (await saveTemplateResponse(response, 'staff-import-sample.csv')) return;

      downloadStaffImportTemplate('staff-import-sample.csv');
      toast.warning(
        'Server template was empty — downloaded a blank CSV. Prefer the live template when available.'
      );
    } catch (error) {
      downloadStaffImportTemplate('staff-import-sample.csv');
      toast.warning(
        error?.data?.json?.message ||
          error?.data?.message ||
          error?.error ||
          'Could not download the server template — using a blank CSV instead.'
      );
    }
  }, [fetchImportTemplate]);

  return (
    <>
      <DashboardContent maxWidth={false}>
        <CustomBreadcrumbs
          heading="Staff"
          links={[{ name: 'Dashboard', href: paths.dashboard.homeCareCompany.root }, { name: 'Staff' }]}
          action={
            viewOnly ? null : (
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<Iconify icon="solar:upload-bold" />}
                  onClick={importDialog.onTrue}
                >
                  Import staff
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Iconify icon="mingcute:add-line" />}
                  onClick={handleOpenAdd}
                >
                  Add Staff
                </Button>
              </Stack>
            )
          }
          sx={{ mb: { xs: 2, md: 3 } }}
        />

        <Card sx={{ position: 'relative' }}>
          <StaffTableToolbar
            filters={filters}
            staffList={staffList}
            statusCounts={statusCountCache}
            onResetPage={table.onResetPage}
            showAddButton={false}
            statusTabs={AGENCY_STAFF_STATUS_TABS}
          />

          {isError ? (
            <Stack spacing={1.5} sx={{ px: 2.5, pb: 2 }}>
              <Alert
                severity="error"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    startIcon={<Iconify icon="eva:refresh-fill" width={16} />}
                    onClick={() => {
                      setErrorToastShown(false);
                      refetch();
                    }}
                  >
                    Retry
                  </Button>
                }
              >
                {error?.data?.message || error?.error || 'Staff API is unavailable right now.'}
              </Alert>
            </Stack>
          ) : null}

          <Box sx={{ position: 'relative' }}>
            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={TABLE_SX}>
                <TableHeadCustom headLabel={TABLE_HEAD} rowCount={dataFiltered.length} />

                <TableBody>
                  {listLoading && !dataFiltered.length ? (
                    <TableSkeleton
                      headLabel={TABLE_HEAD}
                      rowCount={table.rowsPerPage}
                      dense={table.dense}
                    />
                  ) : (
                    <>
                      {dataFiltered.map((row) => (
                        <AgencyStaffTableRow
                          key={row.id}
                          row={row}
                          onViewRow={handleViewRow}
                          onEditRow={viewOnly ? undefined : handleEditRow}
                          onDeleteRow={viewOnly ? undefined : handleDeleteClick}
                        />
                      ))}

                      <TableEmptyRows
                        height={table.dense ? 56 : 76}
                        colSpan={TABLE_HEAD.length}
                        emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                      />

                      <TableNoData notFound={notFound} />
                    </>
                  )}
                </TableBody>
              </Table>
            </Scrollbar>
          </Box>

          <TablePaginationCustom
            page={table.page}
            count={totalCount}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
            rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
          />
        </Card>
      </DashboardContent>

      {formDialog.value ? (
        <HomeCareCompanyStaffFormDialog
          key={formMode === 'edit' ? selectedStaff?.id : 'add'}
          open
          onClose={() => {
            formDialog.onFalse();
            setSelectedStaff(null);
          }}
          currentStaff={formMode === 'edit' ? selectedStaff : null}
          onSubmit={handleFormSubmit}
          existingEmails={existingStaffEmails}
          submitting={formBusy}
        />
      ) : null}

      <HomeCareCompanyStaffDetailsDialog
        open={viewDialog.value}
        onClose={viewDialog.onFalse}
        staff={selectedStaff}
      />

      <StaffImportDialog
        open={importDialog.value}
        onClose={importDialog.onFalse}
        onImport={handleImportStaff}
        onDownloadTemplate={handleDownloadTemplate}
        importing={importing}
        downloadingTemplate={downloadingTemplate}
      />

      <ConfirmDialog
        open={deleteDialog.value}
        onClose={deletingStaff ? undefined : deleteDialog.onFalse}
        title="Delete Staff"
        content={
          staffToDelete ? (
            <>
              Are you sure you want to delete <strong>{staffToDelete.name}</strong>?
            </>
          ) : null
        }
        action={
          <Button variant="contained" color="error" onClick={handleConfirmDelete} disabled={deletingStaff}>
            Delete
          </Button>
        }
      />
    </>
  );
}
