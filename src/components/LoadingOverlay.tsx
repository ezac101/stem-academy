"use client";

import { Box, CircularProgress, Typography } from "@mui/material";

export default function LoadingOverlay({
  open,
  label = "Loading…"
}: {
  open: boolean;
  label?: string;
}) {
  if (!open) return null;
  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        bgcolor: "rgba(255,255,255,0.92)",
        zIndex: 2000,
        display: "grid",
        placeItems: "center"
      }}
      aria-busy
      aria-label={label}
    >
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        <CircularProgress size={56} />
        <Typography color="text.secondary">{label}</Typography>
      </Box>
    </Box>
  );
}