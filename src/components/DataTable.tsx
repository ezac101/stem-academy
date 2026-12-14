"use client";

import { Box, CircularProgress, Pagination, Paper, Table, TableBody, TableContainer, Typography } from "@mui/material";
import { Children, cloneElement, isValidElement, useEffect, useMemo, useState } from "react";

export default function DataTable({
  children,
  minWidth = 640,
  toolbar,
  footer,
  pageSize = 8,
  paginate = true,
  loading = false
}: {
  children: React.ReactNode;
  minWidth?: number;
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  pageSize?: number;
  paginate?: boolean;
  loading?: boolean;
}) {
  const [page, setPage] = useState(1);
  const childList = Children.toArray(children);
  const bodyIndex = childList.findIndex(
    (child) =>
      isValidElement(child) &&
      (child.type === TableBody ||
        (typeof child.type !== "string" && (child.type as { muiName?: string }).muiName === "TableBody"))
  );
  const body = bodyIndex >= 0 && isValidElement(childList[bodyIndex]) ? childList[bodyIndex] : null;
  const rows = body ? Children.toArray((body.props as { children?: React.ReactNode }).children) : [];
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil((total || 1) / pageSize));

  useEffect(() => {
    setPage(1);
  }, [total, pageSize]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const pagedChildren = useMemo(() => {
    if (!paginate || !body) return children;
    const start = (page - 1) * pageSize;
    const slice = rows.slice(start, start + pageSize);
    return childList.map((child, index) =>
      index === bodyIndex ? cloneElement(body as React.ReactElement<{ children?: React.ReactNode }>, { children: slice }) : child
    );
  }, [body, bodyIndex, childList, children, page, pageSize, paginate, rows]);

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <Paper
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "16px",
        border: "1px solid #E3EBF0",
        boxShadow: "none"
      }}
    >
      {loading && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            display: "grid",
            placeItems: "center",
            bgcolor: "rgba(255, 255, 255, 0.82)"
          }}
          aria-busy
          aria-label="Loading results"
        >
          <CircularProgress size={40} />
        </Box>
      )}
      {toolbar && (
        <Box
          sx={{
            px: { xs: 1.5, sm: 2.5 },
            py: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: 1.25,
            alignItems: "center",
            borderBottom: "1px solid #EEF3F6"
          }}
        >
          {toolbar}
        </Box>
      )}
      <TableContainer sx={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <Table
          sx={{
            minWidth,
            "& .MuiTableCell-root": {
              whiteSpace: "nowrap",
              px: { xs: 1.5, sm: 2 },
              py: 1.75,
              fontSize: 13.5,
              borderColor: "#EEF3F6"
            },
            "& .MuiTableCell-head": {
              backgroundColor: "#fff",
              color: "#6B777C",
              fontWeight: 600,
              fontSize: 12.5,
              py: 1.5
            },
            "& .MuiTableRow-root:hover": {
              backgroundColor: "#F7FAFC"
            },
            "& tbody .MuiTableRow-root:last-of-type .MuiTableCell-root": {
              borderBottom: 0
            },
            "& a": {
              color: "#3385F0",
              fontWeight: 600,
              textDecoration: "none"
            },
            "& a:hover": { textDecoration: "underline" }
          }}
        >
          {pagedChildren}
        </Table>
      </TableContainer>
      <Box
        sx={{
          px: { xs: 1.5, sm: 2.5 },
          py: 1.5,
          display: "flex",
          flexWrap: "wrap",
          gap: 1.5,
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid #EEF3F6"
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {typeof footer === "string" ? footer : `Showing ${from}–${to} of ${total}`}
        </Typography>
        {paginate && total > pageSize && (
          <Pagination
            count={pageCount}
            page={page}
            onChange={(_, nextPage) => setPage(nextPage)}
            color="primary"
            size="small"
            shape="rounded"
          />
        )}
        {footer && typeof footer !== "string" ? footer : null}
      </Box>
    </Paper>
  );
}
