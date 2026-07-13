import { Skeleton, TableRow, TableCell } from "@mui/material";
import { Box, Stack } from "@/lib/mui";

/** Linhas skeleton para dentro de uma <Table>. Preserva a largura das colunas. */
export function TableRowsSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <TableRow key={r}>
          {Array.from({ length: cols }).map((__, c) => (
            <TableCell key={c}>
              <Skeleton variant="text" width={c === 0 ? "60%" : "80%"} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/** Cards skeleton em pilha vertical (usar em resultados de busca em cards). */
export function CardsSkeleton({ count = 3, height = 132 }: { count?: number; height?: number }) {
  return (
    <Stack spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Box
          key={i}
          sx={{
            p: 2,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Skeleton variant="rounded" width={48} height={48} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="40%" />
              <Skeleton variant="text" width="70%" height={28} />
              <Skeleton variant="text" width="30%" />
            </Box>
            <Skeleton variant="rounded" width={120} height={40} />
          </Stack>
          <Skeleton variant="rounded" width="100%" height={height - 100} sx={{ mt: 1.5 }} />
        </Box>
      ))}
    </Stack>
  );
}
