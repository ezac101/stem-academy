"use client";

import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Paper,
  Stack,
  Typography
} from "@mui/material";
import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import PeriodModal from "@/components/PeriodModal";
import StatusChip from "@/components/StatusChip";
import type { Session } from "@/lib/types";
import type { ViewPeriod } from "@/lib/viewPeriod";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

const statMeta = [
  { key: "Pupils", icon: <PeopleOutlinedIcon />, tint: "#E8F2FE", color: "#2B71CC" },
  { key: "Reports", icon: <AssignmentOutlinedIcon />, tint: "#E7F7EE", color: "#0F8A4B" },
  { key: "Times opened", icon: <CalendarTodayOutlinedIcon />, tint: "#FFF4E0", color: "#C67A12" }
] as const;

export default function DashboardScreen({
  period,
  view,
  sessions,
  values,
  recent
}: {
  period: string;
  view: ViewPeriod;
  sessions: Session[];
  values: Array<number | null>;
  recent: {
    id: string;
    full_name: string;
    class_name: string;
    performance_percentage: number;
    performance_grade: string;
  }[];
}) {
  const [periodOpen, setPeriodOpen] = useState(false);

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Dashboard"
        crumbs={[{ label: "Home" }]}
        meta={
          <Typography variant="body2" color="text.secondary">
            {period || "Overview"} — quick summary of pupils, reports, and attendance.
          </Typography>
        }
      />

      <Paper
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 2.5 },
          borderRadius: "16px",
          border: "1px solid #E3EBF0",
          boxShadow: "none",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", color: "text.secondary" }}>
            YOU ARE VIEWING RECORDS FOR
          </Typography>
          <Typography variant="h5" fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.25 }}>
            {period}
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => setPeriodOpen(true)} sx={{ height: 44, px: 2.5, fontWeight: 700 }}>
          Change
        </Button>
      </Paper>
      <PeriodModal open={periodOpen} onClose={() => setPeriodOpen(false)} sessions={sessions} period={view} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
          gap: 2
        }}
      >
        {statMeta.map((item, index) => (
          <Card
            key={item.key}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E3EBF0",
              boxShadow: "none",
              height: "100%"
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    bgcolor: item.tint,
                    color: item.color,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0
                  }}
                >
                  {item.icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" color="text.secondary">
                    {item.key}
                  </Typography>
                  <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.1 }}>
                    {values[index] == null ? "—" : values[index]}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: "block" }}>
                    {period}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Paper sx={{ borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", overflow: "hidden" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: { xs: 2, sm: 2.5 }, py: 2, borderBottom: "1px solid #EEF3F6" }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Recent reports
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Top {Math.min(10, recent.length)} latest results
            </Typography>
          </Box>
          <Button component={Link} href="/reports" size="small" sx={{ fontWeight: 700 }}>
            View all
          </Button>
        </Stack>
        {recent.length === 0 ? (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No reports yet.
          </Typography>
        ) : (
          recent.map((row) => (
            <Stack
              key={row.id}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
              sx={{
                px: { xs: 2, sm: 2.5 },
                py: 1.75,
                borderBottom: "1px solid #EEF3F6",
                "&:last-of-type": { borderBottom: 0 },
                "&:hover": { bgcolor: "#F7FAFC" }
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                <Avatar sx={{ width: 40, height: 40, fontSize: 13, bgcolor: "#E8F2FE", color: "primary.dark" }}>
                  {initials(row.full_name)}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Link href={`/reports/${row.id}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                    {row.full_name}
                  </Link>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {row.class_name}
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
                  {Number(row.performance_percentage).toFixed(2)}%
                </Typography>
                <StatusChip grade={row.performance_grade} />
              </Stack>
            </Stack>
          ))
        )}
      </Paper>
    </Stack>
  );
}
