"use client";

import { deleteReportAction } from "@/app/actions";
import { formatClassName } from "@/lib/className";
import { displayPupilNo } from "@/lib/pupilNo";
import { useNavigationLoading } from "@/components/NavigationProgress";
import type { ClassRow, Session } from "@/lib/types";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LoadingOverlay from "@/components/LoadingOverlay";
import {
  Avatar,
  Button,
  IconButton,
  MenuItem,
  Stack,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import ConfirmDelete from "@/components/ConfirmDelete";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import StatusChip from "@/components/StatusChip";
import Link from "next/link";
import { ALL_FILTER, TERM_NAMES } from "@/lib/viewPeriod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Row = {
  id: string;
  pupil_id: string;
  full_name: string;
  pupil_no: string;
  class_name: string;
  session_label: string;
  term_name: string;
  performance_percentage: number;
  performance_grade: string;
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function ReportsTable({
  reports,
  classes,
  sessions,
  filters
}: {
  reports: Row[];
  classes: ClassRow[];
  sessions: Session[];
  filters: { classId?: string; sessionId?: string; termName?: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { active: navLoading, start: startNav } = useNavigationLoading();
  const [pending, setPending] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [opening, setOpening] = useState(false);
  const [filterPending, setFilterPending] = useState(false);

  const queryKey = searchParams.toString();

  useEffect(() => {
    setFilterPending(false);
  }, [queryKey, reports]);

  const tableLoading = filterPending || navLoading;

  function set(key: string, value: string) {
    const p = new URLSearchParams(searchParams.toString());
    if (key === "classId") {
      if (value) p.set("classId", value);
      else p.delete("classId");
    } else {
      p.set(key, value || ALL_FILTER);
    }
    setFilterPending(true);
    startNav();
    router.push(`/reports?${p.toString()}`);
  }

  const filterSx = { minWidth: { xs: "100%", sm: 140 } };

  return (
    <Stack spacing={0}>
      <PageHeader
        title="Reports"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Reports" }
        ]}
        action={
          <Button component={Link} href="/reports/new" variant="contained">
            New result
          </Button>
        }
      />
      <DataTable
        minWidth={820}
        loading={tableLoading}
        toolbar={
          <>
            <TextField select size="small" label="Session" value={filters.sessionId ?? ""} onChange={(e) => set("sessionId", e.target.value)} sx={filterSx}>
              <MenuItem value="">All sessions</MenuItem>
              {sessions.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Term"
              value={filters.termName ?? ""}
              onChange={(e) => set("termName", e.target.value)}
              sx={filterSx}
            >
              <MenuItem value="">All terms</MenuItem>
              {TERM_NAMES.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
            <TextField select size="small" label="Class" value={filters.classId ?? ""} onChange={(e) => set("classId", e.target.value)} sx={{ ...filterSx, ml: { sm: "auto" } }}>
              <MenuItem value="">All classes</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {formatClassName(c.name, c.suffix)}
                </MenuItem>
              ))}
            </TextField>
          </>
        }
        pageSize={8}
      >
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Class</TableCell>
            <TableCell>Session</TableCell>
            <TableCell>Term</TableCell>
            <TableCell>Performance</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right" />
          </TableRow>
        </TableHead>
        <TableBody>
          {reports.map((r) => (
            <TableRow
              key={r.id}
              hover
              onClick={() => {
                setOpening(true);
                router.push(`/reports/${r.id}`);
              }}
              sx={{ cursor: "pointer" }}
            >
              <TableCell>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{ width: 36, height: 36, fontSize: 13, bgcolor: "#E8F2FE", color: "primary.dark" }}>
                    {initials(r.full_name)}
                  </Avatar>
                  <div>
                    <Typography fontWeight={600}>{r.full_name}</Typography>
                    {displayPupilNo(r.pupil_no) ? (
                      <Typography variant="caption" display="block" color="text.secondary">
                        {displayPupilNo(r.pupil_no)}
                      </Typography>
                    ) : null}
                  </div>
                </Stack>
              </TableCell>
              <TableCell>{r.class_name}</TableCell>
              <TableCell>{r.session_label}</TableCell>
              <TableCell>{r.term_name}</TableCell>
              <TableCell>{Number(r.performance_percentage).toFixed(2)}%</TableCell>
              <TableCell>
                <StatusChip grade={r.performance_grade} />
              </TableCell>
              <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                <IconButton
                  aria-label="Edit report"
                  size="small"
                  onClick={() => {
                    setOpening(true);
                    router.push(`/pupils/${r.pupil_id}?report=${r.id}`);
                  }}
                >
                  <EditOutlinedIcon fontSize="small" />
                </IconButton>
                <IconButton
                  aria-label="Delete report"
                  size="small"
                  onClick={() => setPending(r)}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {reports.length === 0 && (
            <TableRow>
              <TableCell colSpan={7}>No reports yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </DataTable>
      <LoadingOverlay open={opening} label="Opening…" />
      <ConfirmDelete
        open={!!pending}
        title="Delete this report?"
        message={
          pending
            ? `Permanently delete ${pending.full_name}'s ${pending.term_name} Term ${pending.session_label} result. This cannot be undone.`
            : ""
        }
        loading={deleting}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          if (!pending) return;
          setDeleting(true);
          try {
            await deleteReportAction(pending.id);
            setPending(null);
            router.refresh();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Stack>
  );
}
