"use client";

import { Button } from "@mui/material";

export default function PrintButton() {
  return (
    <Button variant="contained" onClick={() => window.print()}>
      Export PDF
    </Button>
  );
}
