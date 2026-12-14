"use client";

import { deletePupilAction, deleteReportAction, getPupilRecordAction } from "@/app/actions";
import { displayPupilNo } from "@/lib/pupilNo";
import ConfirmDelete from "@/components/ConfirmDelete";
import DataTable from "@/components/DataTable";
import StatusChip from "@/components/StatusChip";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Tab,
  Tabs,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

type RecordData = NonNullable<Awaited<ReturnType<typeof getPupilRecordAction>>>;

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function PupilRecordModal({
  pupilId,
  onClose
}: {
  pupilId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [data, setData] = useState<RecordData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(0);
  const [confirm, setConfirm] = useState<"report" | "pupil" | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let live = true;
    setData(null);
    setError("");
    setTab(0);
    getPupilRecordAction(pupilId)
      .then((row) => {
        if (!live) return;
        if (!row) setError("Pupil was not found.");
        else setData(row);
      })
      .catch((err) => {
        if (live) setError(err instanceof Error ? err.message : "Could not load record.");
      });
    return () => {
      live = false;
    };
  }, [pupilId]);

  const report = data?.reports[tab];

  return (
    <Dialog open onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ px: 3, pt: 2.5, pb: 1 }}>
        {data ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ width: 44, height: 44, bgcolor: "#E8F2FE", color: "primary.dark", fontSize: 15 }}>
              {initials(data.pupil.full_name)}
            </Avatar>
            <div>
              <Typography variant="h6">{data.pupil.full_name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {[displayPupilNo(data.pupil.pupil_no), data.pupil.class_name].filter(Boolean).join(" · ")}
              </Typography>
            </div>
          </Stack>
        ) : (
          <Typography variant="h6">Student record</Typography>
        )}
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>
      <DialogContent sx={{ pt: 1, pb: 3 }}>
        {!data && !error && (
          <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        )}
        {error && (
          <Typography color="error" sx={{ py: 4 }} textAlign="center">
            {error}
          </Typography>
        )}
        {data && data.reports.length === 0 && (
          <Stack spacing={2} alignItems="center" sx={{ py: 4 }}>
            <Typography color="text.secondary" textAlign="center">
              No results yet for this pupil.
            </Typography>
            <Button color="error" onClick={() => setConfirm("pupil")}>
              Delete student
            </Button>
          </Stack>
        )}
        {data && data.reports.length > 0 && (
          <Stack spacing={2}>
            <Tabs
              value={tab}
              onChange={(_, value) => setTab(value)}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{ borderBottom: "1px solid #EEF3F6", minHeight: 44 }}
            >
              {data.reports.map((r) => (
                <Tab
                  key={r.id}
                  label={`${r.term_name} · ${r.session_label}`}
                  sx={{ textTransform: "none", minHeight: 44 }}
                />
              ))}
            </Tabs>
            {report && (
              <>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "center" }}>
                  <Typography variant="body2" color="text.secondary">
                    {report.class_name} · Grand total {report.grand_total} · {Number(report.performance_percentage).toFixed(2)}%{" "}
                    <StatusChip grade={report.performance_grade} />
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button component={Link} href={`/reports/${report.id}`} size="small">
                      Open print sheet
                    </Button>
                    <Button color="error" size="small" onClick={() => setConfirm("report")}>
                      Delete report
                    </Button>
                    <Button color="error" size="small" onClick={() => setConfirm("pupil")}>
                      Delete student
                    </Button>
                  </Stack>
                </Stack>
                <DataTable minWidth={720} pageSize={8}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Subject</TableCell>
                      <TableCell>Assign.</TableCell>
                      <TableCell>Test I</TableCell>
                      <TableCell>Test II</TableCell>
                      <TableCell>CA</TableCell>
                      <TableCell>Exam</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Avg</TableCell>
                      <TableCell>Pos</TableCell>
                      <TableCell>Grade</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {report.scores.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                        <TableCell>{s.assignment}</TableCell>
                        <TableCell>{s.test_i}</TableCell>
                        <TableCell>{s.test_ii}</TableCell>
                        <TableCell>{s.ca_total}</TableCell>
                        <TableCell>{s.exams}</TableCell>
                        <TableCell>{s.total}</TableCell>
                        <TableCell>{s.class_average}</TableCell>
                        <TableCell>{s.position}</TableCell>
                        <TableCell>
                          <StatusChip grade={s.grade} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              </>
            )}
          </Stack>
        )}
      </DialogContent>
      <ConfirmDelete
        open={confirm === "report"}
        title="Delete this report?"
        message="Permanently delete this term result. The student record is kept. This cannot be undone."
        loading={deleting}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          if (!report) return;
          setDeleting(true);
          try {
            await deleteReportAction(report.id);
            setConfirm(null);
            const next = await getPupilRecordAction(pupilId);
            setData(next);
            setTab(0);
            router.refresh();
          } finally {
            setDeleting(false);
          }
        }}
      />
      <ConfirmDelete
        open={confirm === "pupil"}
        title="Delete this student?"
        message="Permanently delete this student and every report saved for them. This cannot be undone."
        loading={deleting}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await deletePupilAction(pupilId);
            router.refresh();
            onClose();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Dialog>
  );
}
