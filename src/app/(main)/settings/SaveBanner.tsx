"use client";

import { Typography } from "@mui/material";

export default function SaveBanner({ saved, error }: { saved: boolean; error: string }) {
  if (error) {
    return (
      <Typography color="error" sx={{ mb: 2 }}>
        {error}
      </Typography>
    );
  }
  if (!saved) return null;
  return (
    <Typography color="success.main" sx={{ mb: 2 }}>
      Saved.
    </Typography>
  );
}
