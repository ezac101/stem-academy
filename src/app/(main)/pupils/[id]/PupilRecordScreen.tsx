"use client";

import { deletePupilAction, deleteReportAction, saveReportAction, updatePupilAction } from "@/app/actions";
import ConfirmDelete from "@/components/ConfirmDelete";
import { DeleteStudentButton, PupilRecordActionButtons } from "../PupilRecordActionButtons";
import DataTable from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import { formatClassName } from "@/lib/className";
import { scoresFromRow, validateSubjectScores } from "@/lib/scoreInput";
import { displayPupilNo } from "@/lib/pupilNo";
import { buildSessionLabelOptions } from "@/lib/sessionLabels";
import type { ClassRow, Session, Subject, Term } from "@/lib/types";
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const TERM_NAMES = ["First", "Second", "Third"];
const SCORE_FIELDS = [
  { key: "a" as const, label: "Assign.", hint: "/10", max: 10 },
  { key: "t1" as const, label: "Test I", hint: "/15", max: 15 },
  { key: "t2" as const, label: "Test II", hint: "/15", max: 15 },
  { key: "e" as const, label: "Exam", hint: "/60", max: 60 }
];

type ScoreRow = { a: string; t1: string; t2: string; e: string };
type RecordReport = {
  id: string;
  class_id: string;
  session_id: string;
  term_id: string;
  class_name: string;
  session_label: string;
  term_name: string;
  grand_total: number;
  performance_percentage: number;
  performance_grade: string;
  number_in_class: number;
  times_present: number;
  times_absent: number;
  times_opened?: number;
  next_term_begins?: string;
  teacher_comment?: string;
  principal_comment?: string;
  scores: {
    id: string;
    subject_id: string;
    name?: string;
    assignment: number;
    test_i: number;
    test_ii: number;
    exams: number;
    ca_total: number;
    total: number;
    class_average: number;
    position: string;
    grade: string;
    remark: string;
  }[];
};

type RecordPupil = {
  id: string;
  full_name: string;
  pupil_no: string;
  current_class_id: string;
  class_name: string;
};

export default function PupilRecordScreen({
  pupil,
  reports,
  classes,
  sessions,
  terms,
  subjectsByGroup,
  initialReportId
}: {
  pupil: RecordPupil;
  reports: RecordReport[];
  classes: ClassRow[];
  sessions: Session[];
  terms: Term[];
  subjectsByGroup: { grades: Subject[]; preparatory: Subject[] };
  initialReportId?: string;
}) {
  const router = useRouter();
  const [editingPupil, setEditingPupil] = useState(false);
  const [editingReport, setEditingReport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<"report" | "pupil" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [name, setName] = useState(pupil.full_name);
  const [pupilNo, setPupilNo] = useState(displayPupilNo(pupil.pupil_no));
  const [classId, setClassId] = useState(pupil.current_class_id);
  const startTab = Math.max(
    0,
    initialReportId ? reports.findIndex((r) => r.id === initialReportId) : 0
  );
  const [tab, setTab] = useState(startTab < 0 ? 0 : startTab);
  const report = reports[tab];

  const [sessionLabel, setSessionLabel] = useState(report?.session_label ?? "");
  const [termName, setTermName] = useState(report?.term_name ?? "First");
  const [reportClassId, setReportClassId] = useState(report?.class_id ?? "");
  const [numberInClass, setNumberInClass] = useState(String(report?.number_in_class ?? ""));
  const [opened, setOpened] = useState(
    report ? String(report.times_opened ?? report.times_present + report.times_absent) : ""
  );
  const [present, setPresent] = useState(String(report?.times_present ?? ""));
  const [nextTermBegins, setNextTermBegins] = useState(report?.next_term_begins ?? "");
  const [teacherComment, setTeacherComment] = useState(report?.teacher_comment ?? "");
  const [principalComment, setPrincipalComment] = useState(report?.principal_comment ?? "");
  const [scores, setScores] = useState<Record<string, ScoreRow>>(() => scoreMap(report));
  const [scoreErrors, setScoreErrors] = useState<string[]>([]);

  const sessionOptions = useMemo(() => buildSessionLabelOptions(sessions.map((s) => s.label)), [sessions]);
  const reportClass = classes.find((c) => c.id === reportClassId);
  const subjects = reportClass?.group_id === "preparatory" ? subjectsByGroup.preparatory : subjectsByGroup.grades;

  function loadReport(next: RecordReport | undefined) {
    if (!next) return;
    setSessionLabel(next.session_label);
    setTermName(next.term_name);
    setReportClassId(next.class_id);
    setNumberInClass(String(next.number_in_class));
    setOpened(String(next.times_opened ?? next.times_present + next.times_absent));
    setPresent(String(next.times_present));
    setNextTermBegins(next.next_term_begins ?? "");
    setTeacherComment(next.teacher_comment ?? "");
    setPrincipalComment(next.principal_comment ?? "");
    setScores(scoreMap(next));
    setEditingReport(false);
    setError("");
  }

  async function savePupil() {
    setError("");
    setSaving(true);
    try {
      await updatePupilAction(pupil.id, {
        full_name: name,
        pupil_no: pupilNo,
        current_class_id: classId
      });
      setEditingPupil(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function saveReport() {
    if (!report) return;
    setError("");
    setSaving(true);
    try {
      const { invalidCells, message } = validateSubjectScores(subjects, scores);
      setScoreErrors(invalidCells);
      if (message) throw new Error(message);
      await saveReportAction({
        full_name: name.trim() || pupil.full_name,
        pupil_no: pupilNo,
        class_id: reportClassId,
        session_label: sessionLabel,
        term_name: termName,
        number_in_class: Number(numberInClass),
        times_opened: Number(opened),
        times_present: Number(present),
        next_term_begins: nextTermBegins,
        teacher_comment: teacherComment,
        principal_comment: principalComment,
        pupil_id: pupil.id,
        report_id: report.id,
        scores: subjects.map((s) => ({
          subject_id: s.id,
          ...scoresFromRow(scores[s.id])
        }))
      });
      setEditingReport(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save report.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title={pupil.full_name}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Student Records", href: "/pupils" },
          { label: pupil.full_name }
        ]}
        action={
          editingPupil ? (
            <Stack direction="row" spacing={1}>
              <Button onClick={() => setEditingPupil(false)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="contained" onClick={() => void savePupil()} disabled={saving}>
                {saving ? "Saving…" : "Save student"}
              </Button>
            </Stack>
          ) : (
            <Button variant="contained" onClick={() => setEditingPupil(true)}>
              Edit student
            </Button>
          )
        }
      />

      <Paper sx={{ p: 2.5, border: "1px solid #E3EBF0", boxShadow: "none", borderRadius: "16px" }}>
        {editingPupil ? (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
            <TextField label="Name of Pupil" value={name} onChange={(e) => setName(e.target.value.toUpperCase())} fullWidth />
            <TextField label="Pupil's No. (optional)" value={pupilNo} onChange={(e) => setPupilNo(e.target.value)} fullWidth />
            <TextField select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)} fullWidth>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {formatClassName(c.name, c.suffix)}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        ) : (
          <Typography color="text.secondary">
            {[displayPupilNo(pupil.pupil_no), pupil.class_name].filter(Boolean).join(" · ")}
          </Typography>
        )}
      </Paper>

      {reports.length === 0 && (
        <Stack spacing={2} alignItems={{ xs: "stretch", sm: "flex-start" }}>
          <Typography color="text.secondary">No results yet for this pupil.</Typography>
          <DeleteStudentButton onClick={() => setConfirm("pupil")} />
        </Stack>
      )}

      {reports.length > 0 && report && (
        <Paper sx={{ p: { xs: 2, md: 3 }, border: "1px solid #E3EBF0", boxShadow: "none", borderRadius: "16px" }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
            <Typography variant="h6">Term reports</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center" justifyContent={{ xs: "flex-start", sm: "flex-end" }}>
              {editingReport ? (
                <>
                  <Button size="small" onClick={() => loadReport(report)} disabled={saving}>
                    Cancel
                  </Button>
                  <Button size="small" variant="contained" onClick={() => void saveReport()} disabled={saving}>
                    {saving ? "Saving…" : "Save report"}
                  </Button>
                </>
              ) : (
                <Button size="small" variant="contained" onClick={() => setEditingReport(true)}>
                  Edit report
                </Button>
              )}
            </Stack>
          </Stack>
          {!editingReport && report && (
            <Box sx={{ mb: 2 }}>
              <PupilRecordActionButtons
                reportId={report.id}
                onDeleteReport={() => setConfirm("report")}
                onDeleteStudent={() => setConfirm("pupil")}
              />
            </Box>
          )}
          <Tabs
            value={tab}
            onChange={(_, value) => {
              setTab(value);
              loadReport(reports[value]);
            }}
            variant="scrollable"
            allowScrollButtonsMobile
            sx={{ borderBottom: "1px solid #EEF3F6", mb: 2, minHeight: 44 }}
          >
            {reports.map((r) => (
              <Tab key={r.id} label={`${r.term_name} · ${r.session_label}`} sx={{ textTransform: "none", minHeight: 44 }} />
            ))}
          </Tabs>

          {editingReport ? (
            <Stack spacing={2}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
                <TextField select label="Class" value={reportClassId} onChange={(e) => setReportClassId(e.target.value)} fullWidth>
                  {classes.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {formatClassName(c.name, c.suffix)}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField label="No. in Class" value={numberInClass} onChange={(e) => setNumberInClass(e.target.value)} fullWidth />
                <TextField select label="Session" value={sessionLabel} onChange={(e) => setSessionLabel(e.target.value)} fullWidth>
                  {sessionOptions.map((label) => (
                    <MenuItem key={label} value={label}>
                      {label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField select label="Term" value={termName} onChange={(e) => setTermName(e.target.value)} fullWidth>
                  {TERM_NAMES.map((n) => (
                    <MenuItem key={n} value={n}>
                      {n}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField label="Times Opened" value={opened} onChange={(e) => setOpened(e.target.value)} fullWidth />
                <TextField label="Times Present" value={present} onChange={(e) => setPresent(e.target.value)} fullWidth />
                <TextField
                  label="Next Term Begins"
                  value={nextTermBegins}
                  onChange={(e) => setNextTermBegins(e.target.value)}
                  fullWidth
                  sx={{ gridColumn: { md: "1 / span 2" } }}
                />
              </Box>
              <DataTable minWidth={560} paginate={false}>
                <TableHead>
                  <TableRow>
                    <TableCell>Subject</TableCell>
                    <TableCell>Assign.</TableCell>
                    <TableCell>Test I</TableCell>
                    <TableCell>Test II</TableCell>
                    <TableCell>Exam</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjects.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                      {SCORE_FIELDS.map((field) => (
                        <TableCell key={field.key}>
                          <TextField
                            size="small"
                            value={scores[s.id]?.[field.key] ?? ""}
                            error={scoreErrors.includes(`${s.id}:${field.key}`)}
                            onChange={(e) => {
                              setScoreErrors((prev) => prev.filter((k) => k !== `${s.id}:${field.key}`));
                              setScores((prev) => ({
                                ...prev,
                                [s.id]: { ...(prev[s.id] ?? { a: "", t1: "", t2: "", e: "" }), [field.key]: e.target.value }
                              }));
                            }}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </DataTable>
              <Typography variant="body2" color="text.secondary">
                Leave a subject empty if it was not taken — it will not appear on the report.
              </Typography>
              <TextField
                label="Class Teacher’s Comment"
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                multiline
                minRows={3}
                fullWidth
              />
              <TextField
                label="Principal’s Comment"
                value={principalComment}
                onChange={(e) => setPrincipalComment(e.target.value)}
                multiline
                minRows={3}
                fullWidth
              />
            </Stack>
          ) : (
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                {report.class_name} · {report.term_name} Term {report.session_label} · Grand total {report.grand_total} ·{" "}
                {Number(report.performance_percentage).toFixed(2)}% {report.performance_grade}
              </Typography>
              <DataTable minWidth={720} paginate={false}>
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
                    <TableCell>Remark</TableCell>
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
                      <TableCell sx={{ fontWeight: 800, textTransform: "uppercase" }}>{s.grade}</TableCell>
                      <TableCell sx={{ textTransform: "uppercase" }}>{s.remark}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </DataTable>
              {(report.teacher_comment || report.principal_comment) && (
                <Stack spacing={1}>
                  {report.teacher_comment ? (
                    <Typography variant="body2">
                      <strong>Class Teacher’s Comment:</strong> {report.teacher_comment}
                    </Typography>
                  ) : null}
                  {report.principal_comment ? (
                    <Typography variant="body2">
                      <strong>Principal’s Comment:</strong> {report.principal_comment}
                    </Typography>
                  ) : null}
                </Stack>
              )}
            </Stack>
          )}
        </Paper>
      )}

      {error && (
        <Typography color="error" whiteSpace="pre-line">
          {error}
        </Typography>
      )}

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
            router.push(`/pupils/${pupil.id}`);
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
            await deletePupilAction(pupil.id);
            router.push("/pupils");
            router.refresh();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Stack>
  );
}

function scoreMap(report: RecordReport | undefined): Record<string, ScoreRow> {
  const next: Record<string, ScoreRow> = {};
  for (const s of report?.scores ?? []) {
    next[s.subject_id] = {
      a: String(s.assignment ?? ""),
      t1: String(s.test_i ?? ""),
      t2: String(s.test_ii ?? ""),
      e: String(s.exams ?? "")
    };
  }
  return next;
}