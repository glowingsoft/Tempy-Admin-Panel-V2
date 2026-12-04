import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

// ----------------------------------------------------------------------

export function TableEmptyRows({ emptyRows, height, colSpan = 12 }) {
  if (!emptyRows) {
    return null;
  }

  return (
    <TableRow
      aria-hidden
      sx={{
        ...(height && { height: height * emptyRows }),
        '& .MuiTableCell-root': { borderBottom: 'none', p: 0 },
      }}
    >
      <TableCell colSpan={colSpan} />
    </TableRow>
  );
}
