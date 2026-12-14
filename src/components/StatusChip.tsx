"use client";

import { Typography } from "@mui/material";

export default function StatusChip({ grade }: { grade: string }) {
  return (
    <Typography component="span" fontWeight={700} color="#111" sx={{ letterSpacing: 0.4, textTransform: "uppercase" }}>
      {grade}
    </Typography>
  );
}