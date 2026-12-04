import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { EmptyContent } from '../empty-content';

// ----------------------------------------------------------------------

export function TableNoData({ notFound, sx }) {
  // Avoid rendering a phantom colSpan row while loading / when rows exist —
  // that single oversized cell collapses header column widths until data arrives.
  if (!notFound) {
    return null;
  }

  return (
    <TableRow>
      <TableCell colSpan={12}>
        <EmptyContent filled sx={{ py: 10, ...sx }} />
      </TableCell>
    </TableRow>
  );
}
