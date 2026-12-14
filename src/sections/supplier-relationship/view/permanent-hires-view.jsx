import { useState } from 'react';
import { useSelector } from 'react-redux';

import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { fDate } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { getDashboardRootPath } from 'src/auth/utils/dashboard-path-utils';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { TablePaginationCustom, useTable } from 'src/components/table';
import { STAFF_PAGE_EYEBROW } from 'src/layouts/staff-page-eyebrows';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';

import {
  useGetPermanentHiresQuery,
  useGetEligibleWorkersQuery,
  useRequestPermanentHireMutation,
  useGetPermanentHireSettingsQuery,
  useRespondToPermanentHireMutation,
} from 'src/store/Reducer/supplier-relationships-api';
import { handleApiError } from 'src/store/handleApiError';

import { RowActionButton } from '../row-action-button';
import { PermanentHireDetailsDialog } from '../relationship-details-dialogs';
import { HIRE_STATUS, getRoleApiBase, getRelationshipSide } from '../supplier-relationship-utils';
import { useViewOnly } from 'src/hooks/use-view-only';


export function PermanentHiresView() {
  const viewOnly = useViewOnly();
  const { user } = useSelector((state) => state.user);
  const isCareHome = getRelationshipSide(user) === 'customer';
  const base = getRoleApiBase(user);

  const [hireOpen, setHireOpen] = useState(false);
  const [viewing, setViewing] = useState(null);

  const table = useTable({ defaultRowsPerPage: 10 });
  const { data: settings } = useGetPermanentHireSettingsQuery({ base }, { skip: !base });
  const { data, isLoading, isError, error } = useGetPermanentHiresQuery(
    { base, page: table.page, limit: table.rowsPerPage },
    { skip: !base }
  );
  const [respond, { isLoading: isResponding }] = useRespondToPermanentHireMutation();

  const rows = data?.data || [];
  const totalCount = data?.meta?.totalRecords ?? data?.total_length ?? rows.length;

  const handleAction = async (row, action) => {
    try {
      await respond({ base, id: row.id, action }).unwrap();
      toast.success(
        { accept: 'Hire accepted', reject: 'Hire rejected', cancel: 'Request cancelled' }[action]
      );
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update the request.');
    }
  };

  return (
    <DashboardContent maxWidth={false}>
      <CustomBreadcrumbs
        eyebrow={isStaffMemberAccount(user) ? STAFF_PAGE_EYEBROW.hiring : undefined}
        heading="Hiring and Onboarding"
        description={
          isStaffMemberAccount(user)
            ? 'Permanent hire requests and onboarding status.'
            : undefined
        }
        links={[
          {
            name: 'Dashboard',
            href: getDashboardRootPath(user?.permission, user?.accountState?.accountType),
          },
          { name: 'Hiring and Onboarding' },
        ]}
        action={
          isCareHome && !viewOnly && (
            <Button
              variant="contained"
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => setHireOpen(true)}
            >
              Request staff member
            </Button>
          )
        }
        sx={{ mb: { xs: 2, md: 3 } }}
      />

      <Alert severity="info" sx={{ mb: 2.5 }}>
        {isCareHome ? (
          <>
            You can request a worker to become your staff member after{' '}
            <strong>{settings?.minShifts ?? 1}</strong> completed shift
            {Number(settings?.minShifts) === 1 || settings?.minShifts == null ? '' : 's'}. They can
            accept or reject. This works on an agreement that they complete{' '}
            <strong>12 weeks</strong> of shifts with you through Tempy, and after this period they
            become an employee of your company.
          </>
        ) : (
          <>
            A care home can request you to become their staff member after{' '}
            <strong>{settings?.minShifts ?? 1}</strong> completed shift
            {Number(settings?.minShifts) === 1 || settings?.minShifts == null ? '' : 's'}. You are
            welcome to accept or reject this offer. This would work on an agreement that you
            complete <strong>12 weeks</strong> of shifts with them through Tempy, and after this
            period you will become an employee of this company.
          </>
        )}
      </Alert>

      {isError && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {handleApiError(error) || 'Could not load hiring and onboarding requests.'}
        </Alert>
      )}

      <Card sx={{ overflow: 'hidden' }}>
        <Scrollbar>
          <Table size="small" sx={{ minWidth: 720, width: 1, tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: '26%' }}>Worker</TableCell>
                <TableCell sx={{ width: '26%' }}>{isCareHome ? 'Agency' : 'Care home'}</TableCell>
                <TableCell sx={{ width: '12%' }}>Shifts</TableCell>
                <TableCell sx={{ width: '18%' }}>Status</TableCell>
                <TableCell align="right" sx={{ width: '18%' }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => {
                const status = HIRE_STATUS[row.status] || HIRE_STATUS.pending;
                const isPending = row.status === 'pending';

                return (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" noWrap>
                        {row.worker.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {row.createdAt ? `Requested ${fDate(row.createdAt)}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {isCareHome
                          ? row.supplierType === 'nurse'
                            ? 'Solo nurse'
                            : row.supplier.name
                          : row.customer.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{row.shiftsWorked}</TableCell>
                    <TableCell>
                      <Chip size="small" label={status.label} color={status.color} />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
                        <RowActionButton
                          title="View details"
                          icon="solar:eye-bold"
                          onClick={() => setViewing(row)}
                        />
                        {!viewOnly && isPending && isCareHome && (
                          <RowActionButton
                            title="Cancel request"
                            icon="solar:close-circle-bold"
                            color="error"
                            disabled={isResponding}
                            onClick={() => handleAction(row, 'cancel')}
                          />
                        )}
                        {!viewOnly && isPending && !isCareHome && (
                          <>
                            <RowActionButton
                              title="Accept"
                              icon="solar:check-circle-bold"
                              color="success"
                              disabled={isResponding}
                              onClick={() => handleAction(row, 'accept')}
                            />
                            <RowActionButton
                              title="Reject"
                              icon="solar:close-circle-bold"
                              color="error"
                              disabled={isResponding}
                              onClick={() => handleAction(row, 'reject')}
                            />
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}

              {!isLoading && !rows.length && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    No hiring and onboarding requests yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={totalCount}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>

      {isCareHome && hireOpen && (
        <HireDialog base={base} settings={settings} onClose={() => setHireOpen(false)} />
      )}

      {viewing && <PermanentHireDetailsDialog row={viewing} onClose={() => setViewing(null)} />}
    </DashboardContent>
  );
}


function HireDialog({ base, settings, onClose }) {
  const [selectedId, setSelectedId] = useState('');

  const { data } = useGetEligibleWorkersQuery({ base });
  const [requestHire, { isLoading }] = useRequestPermanentHireMutation();

  const minShifts = Number(settings?.minShifts) || 0;
  const workers = (data?.data || []).filter((item) => {
    const type = String(item.supplierType || '').toLowerCase().replace(/[\s-]/g, '_');
    return type === 'agency' || type === 'home_care_company';
  });
  const selected = workers.find((item) => item.id === selectedId);

  const handleSubmit = async () => {
    try {
      await requestHire({
        base,
        worker: selected.worker.id,
        supplier: selected.supplier?.id || undefined,
      }).unwrap();
      toast.success('Request sent');
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send the request.');
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Request staff member</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            select
            label="Worker"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            helperText={
              workers.length
                ? `Staff need at least ${minShifts} completed shift${minShifts === 1 ? '' : 's'} with you.`
                : 'No agency or home care company staff have completed enough shifts with you yet.'
            }
          >
            {workers.map((item) => (
              <MenuItem key={item.id} value={item.id} disabled={item.shiftsWorked < minShifts}>
                {item.worker.name} · {item.supplier?.name || 'Supplier'} · {item.shiftsWorked} shifts
              </MenuItem>
            ))}
          </TextField>

          {selected && (
            <Alert severity="info">
              {selected.worker.name} can accept or reject this offer. This works on an agreement
              that they complete 12 weeks of shifts with you through Tempy, and after this period
              they become an employee of your company.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <LoadingButton
          variant="contained"
          disabled={!selected}
          loading={isLoading}
          onClick={handleSubmit}
        >
          Send request
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
