"use client";

import { Stack, Typography } from "@mui/material";

export default function SectionHeader({
  title,
  hint,
  action
}: {
  title: string;
  hint: string;
  action?: React.ReactNode;
}) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", sm: "flex-start" }}
      spacing={1.5}
      sx={{ mb: 3 }}
    >
      <Stack spacing={0.5}>
        <Typography variant="h5" fontWeight={800}>
          {title}
        </Typography>
        <Typography color="text.secondary">{hint}</Typography>
      </Stack>
      {action}
    </Stack>
  );
}
