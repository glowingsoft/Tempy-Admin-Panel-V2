import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

// ----------------------------------------------------------------------

function isAvatarColumn(column = {}, index = 0) {
  const id = String(column.id || '').toLowerCase();
  if (['name', 'staff', 'profile', 'user', 'worker', 'title'].includes(id)) return true;
  return index === 0 && !['status', 'action', 'actions', 'checkbox'].includes(id);
}

function isActionColumn(column = {}) {
  const id = String(column.id || '').toLowerCase();
  return id === 'action' || id === 'actions';
}

function isStatusColumn(column = {}) {
  return String(column.id || '').toLowerCase() === 'status';
}

function SkeletonCell({ column, index, dense }) {
  const align = column.align || 'left';
  const barHeight = dense ? 18 : 22;

  if (isAvatarColumn(column, index)) {
    return (
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
        <Skeleton variant="circular" width={dense ? 32 : 36} height={dense ? 32 : 36} />
        <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
          <Skeleton width="72%" height={barHeight} />
          <Skeleton width="48%" height={14} />
        </Stack>
      </Stack>
    );
  }

  if (isStatusColumn(column)) {
    return (
      <Skeleton
        variant="rounded"
        width={76}
        height={24}
        sx={{
          borderRadius: 1,
          ...(align === 'center' ? { mx: 'auto' } : null),
          ...(align === 'right' ? { ml: 'auto' } : null),
        }}
      />
    );
  }

  if (isActionColumn(column)) {
    return (
      <Stack
        direction="row"
        spacing={0.5}
        justifyContent={align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'}
      >
        <Skeleton variant="circular" width={28} height={28} />
        <Skeleton variant="circular" width={28} height={28} />
      </Stack>
    );
  }

  return (
    <Skeleton
      width={align === 'center' ? '55%' : index % 2 === 0 ? '78%' : '62%'}
      height={barHeight}
      sx={{
        ...(align === 'center' ? { mx: 'auto' } : null),
        ...(align === 'right' ? { ml: 'auto' } : null),
      }}
    />
  );
}

/**
 * In-table loading rows that mirror `TableHeadCustom` columns (width / align / spacing).
 * Keep the real table head mounted and swap only the body while loading.
 */
export function TableSkeleton({
  headLabel = [],
  rowCount = 5,
  checkbox = false,
  dense = false,
  ...other
}) {
  const columns =
    Array.isArray(headLabel) && headLabel.length
      ? headLabel
      : Array.from({ length: 5 }, (_, index) => ({ id: `col-${index}` }));

  return Array.from({ length: Math.max(1, rowCount) }, (_, rowIndex) => (
    <TableRow
      key={`table-skeleton-${rowIndex}`}
      hover={false}
      {...(rowIndex === 0 ? other : null)}
    >
      {checkbox ? (
        <TableCell padding="checkbox">
          <Skeleton variant="rectangular" width={18} height={18} sx={{ borderRadius: 0.5 }} />
        </TableCell>
      ) : null}

      {columns.map((column, colIndex) => (
        <TableCell
          key={column.id || `skeleton-cell-${colIndex}`}
          align={column.align || 'left'}
          sx={{
            width: column.width,
            minWidth: column.minWidth || column.width,
            py: dense ? 1 : 1.25,
            px: 2,
            verticalAlign: 'middle',
          }}
        >
          <SkeletonCell column={column} index={colIndex} dense={dense} />
        </TableCell>
      ))}
    </TableRow>
  ));
}
