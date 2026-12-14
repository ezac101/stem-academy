"use client";

import { Button } from "@mui/material";
import Link from "next/link";

export default function DashboardViewAll() {
  return (
    <Button component={Link} href="/reports" size="small" sx={{ fontWeight: 700 }}>
      View all
    </Button>
  );
}