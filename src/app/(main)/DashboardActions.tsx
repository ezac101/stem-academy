"use client";

import { Button } from "@mui/material";
import Link from "next/link";

export default function DashboardActions() {
  return (
    <Button component={Link} href="/reports/new" variant="contained">
      New result
    </Button>
  );
}
