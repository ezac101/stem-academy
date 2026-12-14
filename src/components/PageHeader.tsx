"use client";

import { Breadcrumbs, Stack, Typography } from "@mui/material";
import Link from "next/link";

export default function PageHeader({
  title,
  crumbs,
  action,
  meta,
  belowTitle
}: {
  title: string;
  subtitle?: string;
  crumbs?: { label: string; href?: string }[];
  action?: React.ReactNode;
  meta?: React.ReactNode;
  belowTitle?: React.ReactNode;
}) {
  return (
    <Stack
      spacing={1.25}
      sx={{
        pb: 2,
        mb: 2.5,
        borderBottom: "1px solid",
        borderColor: "divider"
      }}
    >
      {crumbs && crumbs.length > 0 && (
        <Breadcrumbs sx={{ fontSize: 13, color: "text.secondary", "& a": { color: "text.secondary", textDecoration: "none" } }}>
          {crumbs.map((c) =>
            c.href ? (
              <Link key={c.label} href={c.href}>
                {c.label}
              </Link>
            ) : (
              <Typography key={c.label} color="text.primary" fontSize={13}>
                {c.label}
              </Typography>
            )
          )}
        </Breadcrumbs>
      )}
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "flex-start" }} spacing={1.5}>
        <Stack spacing={1} sx={{ minWidth: 0 }}>
          <Typography variant="h4">{title}</Typography>
          {meta}
          {belowTitle}
        </Stack>
        {action}
      </Stack>
    </Stack>
  );
}
