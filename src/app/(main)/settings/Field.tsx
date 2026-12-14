"use client";

import { TextField } from "@mui/material";

export default function Field(props: React.ComponentProps<typeof TextField>) {
  return <TextField size="medium" fullWidth {...props} />;
}
