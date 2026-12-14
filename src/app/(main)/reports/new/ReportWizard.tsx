"use client";

import { previewReportAction, saveReportAction } from "@/app/actions";
import { formatClassName } from "@/lib/className";
import { buildSessionLabelOptions, DEFAULT_SESSION_LABEL, isAllowedSessionLabel } from "@/lib/sessionLabels";
import type { ClassRow, Session, Settings, Subject, Term } from "@/lib/types";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import {
  Autocomplete,
  Box,
  Button,
  ButtonBase,
  CircularProgress,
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
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";

const TERM_NAMES = ["First", "Second", "Third"];
const STEPS = [
  { label: "Programme", icon: <CategoryOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: "Pupil", icon: <PersonOutlineIcon sx={{ fontSize: 18 }} /> },
  { label: "Attendance", icon: <EventAvailableOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: "Scores", icon: <TableChartOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: "Review", icon: <FactCheckOutlinedIcon sx={{ fontSize: 18 }} /> }
];
const DRAFT_KEY = "stem-academy-new-result-draft";

type Preview = Awaited<ReturnType<typeof previewReportAction>>;
type ScoreRow = { a: string; t1: string; t2: string; e: string };
type GroupId = "grades" | "preparatory";

const fieldSx = {
  "& .MuiInputBase-root": { minHeight: 56, fontSize: 16 },
  "& .MuiInputBase-input": { fontSize: 16 },
  "& .MuiInputLabel-root": { fontSize: 16 },
  "& .MuiSelect-select": { fontSize: 16 }
} as const;

const SCORE_FIELDS = [
  { key: "a", label: "Assign.", hint: "/10" },
  { key: "t1", label: "Test I", hint: "/15" },
  { key: "t2", label: "Test II", hint: "/15" },
  { key: "e", label: "Exam", hint: "/60" }
] as const;

function scrollSubjectIntoView(event: React.FocusEvent<HTMLElement>) {
  const card = event.currentTarget.closest("[data-subject-card]");
  card?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Field(props: React.ComponentProps<typeof TextField>) {
  return (
    <TextField
      size="medium"
      fullWidth
      {...props}
      sx={{
        ...fieldSx,
        ...props.sx
      }}
    />
  );
}

function GradeLetter({ value }: { value: string }) {
  return (
    <Typography component="span" fontWeight={800} color="#111" sx={{ textTransform: "uppercase", letterSpacing: 0.4 }}>
      {value}
    </Typography>
  );
}

export default function ReportWizard({
  settings,
  classes,
  sessions,
  terms,
  subjectsByGroup
}: {
  settings: Settings | null;
  classes: ClassRow[];
  sessions: Session[];
  terms: Term[];
  subjectsByGroup: { grades: Subject[]; preparatory: Subject[] };
}) {
  const router = useRouter();
  const wizardTopRef = useRef<HTMLDivElement>(null);
  const currentSession = sessions.find((s) => s.id === settings?.current_session_id);
  const currentTerm = terms.find((t) => t.id === settings?.current_term_id);
  const [step, setStep] = useState(0);
  const [groupId, setGroupId] = useState<GroupId>("grades");
  const [fullName, setFullName] = useState("");
  const [pupilNo, setPupilNo] = useState("");
  const [classId, setClassId] = useState(classes.find((c) => c.group_id === "grades")?.id ?? "");
  const [sessionLabel, setSessionLabel] = useState(
    currentSession?.label && isAllowedSessionLabel(currentSession.label)
      ? currentSession.label
      : DEFAULT_SESSION_LABEL
  );
  const [termName, setTermName] = useState(currentTerm?.name ?? "Second");
  const [numberInClass, setNumberInClass] = useState("");
  const [opened, setOpened] = useState(String(currentTerm?.times_opened || ""));
  const [present, setPresent] = useState("");
  const [nextTermBegins, setNextTermBegins] = useState(currentTerm?.next_term_begins ?? "");
  const [scores, setScores] = useState<Record<string, ScoreRow>>({});
  const [invalidCells, setInvalidCells] = useState<string[]>([]);
  const [teacherComment, setTeacherComment] = useState("");
  const [principalComment, setPrincipalComment] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [overlay, setOverlay] = useState<"step" | "saving" | "done" | null>(null);
  const [savedId, setSavedId] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const sessionOptions = useMemo(() => buildSessionLabelOptions(sessions.map((s) => s.label)), [sessions]);

  const groupClasses = classes.filter((c) => c.group_id === groupId);
  const subjects = groupId === "preparatory" ? subjectsByGroup.preparatory : subjectsByGroup.grades;
  const selectedClass = classes.find((c) => c.id === classId);
  const programmeLabel = groupId === "preparatory" ? "Preparatory 1–3" : "Grades 1–5";
  const absent = useMemo(() => {
    if (opened === "" || present === "") return "—";
    return String(Number(opened) - Number(present));
  }, [opened, present]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as {
          step?: number;
          groupId?: GroupId;
          fullName?: string;
          pupilNo?: string;
          classId?: string;
          sessionLabel?: string;
          termName?: string;
          numberInClass?: string;
          opened?: string;
          present?: string;
          nextTermBegins?: string;
          scores?: Record<string, ScoreRow>;
          teacherComment?: string;
          principalComment?: string;
        };
        if (draft.groupId === "grades" || draft.groupId === "preparatory") setGroupId(draft.groupId);
        if (draft.fullName) setFullName(draft.fullName);
        if (draft.pupilNo) setPupilNo(draft.pupilNo);
        if (draft.classId) setClassId(draft.classId);
        if (draft.sessionLabel) setSessionLabel(draft.sessionLabel);
        if (draft.termName) setTermName(draft.termName);
        if (draft.numberInClass) setNumberInClass(draft.numberInClass);
        if (draft.opened) setOpened(draft.opened);
        if (draft.present) setPresent(draft.present);
        if (draft.nextTermBegins) setNextTermBegins(draft.nextTermBegins);
        if (draft.scores) setScores(draft.scores);
        if (draft.teacherComment) setTeacherComment(draft.teacherComment);
        if (draft.principalComment) setPrincipalComment(draft.principalComment);
        if (typeof draft.step === "number" && draft.step >= 0 && draft.step <= 4) setStep(draft.step);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || step !== 4 || preview) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await previewReportAction(payload());
        if (!cancelled) setPreview(result);
      } catch {
        if (!cancelled) setStep(3);
      }
    })();
    return () => {
      cancelled = true;
    };
    // payload is rebuilt from draft fields already hydrated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const draft = {
      step,
      groupId,
      fullName,
      pupilNo,
      classId,
      sessionLabel,
      termName,
      numberInClass,
      opened,
      present,
      nextTermBegins,
      scores,
      teacherComment,
      principalComment
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [
    hydrated,
    step,
    groupId,
    fullName,
    pupilNo,
    classId,
    sessionLabel,
    termName,
    numberInClass,
    opened,
    present,
    nextTermBegins,
    scores,
    teacherComment,
    principalComment
  ]);

  function applyTermDefaults(nextSession: string, nextTerm: string) {
    const session = sessions.find((s) => s.label === nextSession);
    const term = terms.find((t) => t.name === nextTerm && (!session || t.session_id === session.id));
    if (term) {
      if (term.times_opened) setOpened(String(term.times_opened));
      if (term.next_term_begins) setNextTermBegins(term.next_term_begins);
    }
  }

  function setGroup(next: GroupId) {
    setGroupId(next);
    const first = classes.find((c) => c.group_id === next);
    if (first) setClassId(first.id);
  }

  function cellKey(subjectId: string, field: string) {
    return `${subjectId}:${field}`;
  }

  function setScore(id: string, key: "a" | "t1" | "t2" | "e", value: string) {
    setScores((prev) => {
      const current = prev[id] ?? { a: "", t1: "", t2: "", e: "" };
      return { ...prev, [id]: { ...current, [key]: value } };
    });
    setInvalidCells((prev) => prev.filter((k) => k !== cellKey(id, key)));
  }

  function scoreFieldError(subjectId: string, field: "a" | "t1" | "t2" | "e") {
    return invalidCells.includes(cellKey(subjectId, field));
  }

  function payload() {
    return {
      full_name: fullName.trim(),
      pupil_no: pupilNo.trim(),
      class_id: classId,
      session_label: sessionLabel.trim(),
      term_name: termName,
      number_in_class: Number(numberInClass),
      times_opened: Number(opened),
      times_present: Number(present),
      next_term_begins: nextTermBegins.trim(),
      teacher_comment: teacherComment,
      principal_comment: principalComment,
      scores: subjects.map((s) => ({
        subject_id: s.id,
        assignment: Number(scores[s.id]?.a ?? ""),
        test_i: Number(scores[s.id]?.t1 ?? ""),
        test_ii: Number(scores[s.id]?.t2 ?? ""),
        exams: Number(scores[s.id]?.e ?? "")
      }))
    };
  }

  async function showStep(nextStep: number) {
    setStep(nextStep);
    await new Promise((r) => setTimeout(r, 280));
    wizardTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function moveTo(nextStep: number, computePreview = false) {
    setOverlay("step");
    setError("");
    try {
      if (computePreview) {
        const result = await previewReportAction(payload());
        setPreview(result);
      }
      await showStep(nextStep);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not continue.");
    } finally {
      setOverlay(null);
    }
  }

  async function next() {
    setError("");
    if (step === 1) {
      if (!fullName.trim() || !classId || !sessionLabel.trim() || !termName || !numberInClass) {
        setError("Name, class, number in class, session, and term are required.");
        return;
      }
      if (!Number.isInteger(Number(numberInClass)) || Number(numberInClass) < 1) {
        setError("No. in Class must be a whole number of at least 1.");
        return;
      }
      await moveTo(2);
      return;
    }
    if (step === 2) {
      if (opened === "" || present === "" || Number(opened) < 0 || Number(present) < 0) {
        setError("Times Opened and Times Present must be whole numbers.");
        return;
      }
      if (Number(present) > Number(opened)) {
        setError("Times Present cannot be more than Times Opened.");
        return;
      }
      if (!nextTermBegins.trim()) {
        setError("Next Term Begins is required before generating the result.");
        return;
      }
      await moveTo(3);
      return;
    }
    if (step === 3) {
      const missing: string[] = [];
      const cells: string[] = [];
      for (const s of subjects) {
        const row = scores[s.id];
        for (const field of SCORE_FIELDS) {
          const raw = row?.[field.key] ?? "";
          const max = field.key === "a" ? 10 : field.key === "e" ? 60 : 15;
          const n = Number(raw);
          if (raw === "" || Number.isNaN(n) || n < 0 || n > max) {
            missing.push(`${s.name} — ${field.label} ${field.hint}`);
            cells.push(cellKey(s.id, field.key));
          }
        }
      }
      setInvalidCells(cells);
      if (missing.length) {
        setError(
          missing.length === 1
            ? `Fill in ${missing[0]}.`
            : `Fill in these empty or invalid scores:\n${missing.join("\n")}`
        );
        return;
      }
      await moveTo(4, true);
    }
  }

  async function save() {
    setOverlay("saving");
    try {
      const result = await saveReportAction(payload());
      setSavedId((result as { reportId: string }).reportId);
      localStorage.removeItem(DRAFT_KEY);
      setOverlay("done");
    } catch (err) {
      setOverlay(null);
      setError(err instanceof Error ? err.message : "Could not save.");
    }
  }

  const recapRows: { label: string; value: string; editStep: number }[] = [];
  if (step > 0) {
    recapRows.push({ label: "Programme", value: programmeLabel, editStep: 0 });
  }
  if (step > 1) {
    recapRows.push({
      label: "Pupil",
      value: [fullName, pupilNo, selectedClass ? formatClassName(selectedClass.name, selectedClass.suffix) : "", `${sessionLabel} · ${termName} Term`, numberInClass ? `No. in class ${numberInClass}` : ""]
        .filter(Boolean)
        .join(" · "),
      editStep: 1
    });
  }
  if (step > 2) {
    recapRows.push({
      label: "Attendance",
      value: `Opened ${opened} · Present ${present} · Absent ${absent} · Next term ${nextTermBegins}`,
      editStep: 2
    });
  }

  return (
    <Stack spacing={0} ref={wizardTopRef} id="wizard-top" sx={{ scrollMarginTop: 80 }}>
      <PageHeader
        title="New result"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "New result" }
        ]}
      />

      <Paper
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #E3EBF0",
          boxShadow: "none"
        }}
      >
        <Tabs
          value={step}
          onChange={(_, value) => {
            if (value < step) void moveTo(value);
          }}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{
            px: 1,
            borderBottom: "1px solid #EEF3F6",
            minHeight: 52,
            "& .MuiTab-root": {
              textTransform: "none",
              minHeight: 52,
              fontWeight: 600,
              fontSize: 15,
              gap: 1,
              color: "text.secondary",
              "&.Mui-selected": { color: "primary.main" }
            }
          }}
        >
          {STEPS.map((stepItem, index) => (
            <Tab key={stepItem.label} icon={stepItem.icon} iconPosition="start" label={stepItem.label} value={index} />
          ))}
        </Tabs>

        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          {recapRows.length > 0 && (
            <Stack spacing={1} sx={{ mb: 3 }}>
              {recapRows.map((row) => (
                <Paper
                  key={row.label}
                  sx={{
                    p: 1.5,
                    px: 2,
                    border: "1px solid #E3EBF0",
                    boxShadow: "none",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 2,
                    justifyContent: "space-between"
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {row.label}
                    </Typography>
                    <Typography fontWeight={600} sx={{ wordBreak: "break-word" }}>
                      {row.value}
                    </Typography>
                  </Box>
                  <Button size="small" onClick={() => void moveTo(row.editStep)} sx={{ flexShrink: 0, fontWeight: 700 }}>
                    Edit
                  </Button>
                </Paper>
              ))}
            </Stack>
          )}

          {step === 0 && (
            <Stack spacing={4} alignItems="center" sx={{ py: { xs: 4, md: 8 } }}>
              <Stack spacing={1} alignItems="center" sx={{ textAlign: "center", maxWidth: 480 }}>
                <Typography variant="h6" fontWeight={700}>
                  Which programme?
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pick Grades or Preparatory. That fixes the class list and subject columns for this result.
                </Typography>
              </Stack>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 2, sm: 4 }}
                justifyContent="center"
                alignItems="stretch"
                sx={{ width: "100%", maxWidth: 720, px: 2 }}
              >
                {(
                  [
                    ["grades", "Grades 1–5", "Primary classes"],
                    ["preparatory", "Preparatory 1–3", "Preparatory classes"]
                  ] as const
                ).map(([id, title, hint]) => (
                  <Paper
                    key={id}
                    component={ButtonBase}
                    onClick={() => {
                      setGroup(id);
                      void moveTo(1);
                    }}
                    sx={{
                      flex: 1,
                      p: 4,
                      textAlign: "center",
                      cursor: "pointer",
                      border: groupId === id ? "2px solid" : "1px solid #E3EBF0",
                      borderColor: groupId === id ? "primary.main" : "#E3EBF0",
                      borderRadius: "16px",
                      boxShadow: "none",
                      display: "block",
                      transition: "border-color 0.15s, box-shadow 0.15s",
                      "&:hover": { borderColor: "primary.main", boxShadow: "0 8px 24px rgba(51,133,240,0.12)" }
                    }}
                  >
                    <Typography fontWeight={800} fontSize={18}>
                      {title}
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      {hint}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Stack>
          )}

          {step === 1 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
              <Field
                label="Name of Pupil"
                value={fullName}
                onChange={(e) => setFullName(e.target.value.toUpperCase())}
              />
              <Field
                label="Pupil's No. (optional)"
                value={pupilNo}
                onChange={(e) => setPupilNo(e.target.value)}
              />
              <Field select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)}>
                {groupClasses.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {formatClassName(c.name, c.suffix)}
                  </MenuItem>
                ))}
              </Field>
              <Field label="No. in Class" value={numberInClass} onChange={(e) => setNumberInClass(e.target.value)} />
              <Autocomplete
                freeSolo
                options={sessionOptions}
                value={sessionLabel}
                onChange={(_, value) => {
                  const nextValue = value ?? "";
                  setSessionLabel(nextValue);
                  applyTermDefaults(nextValue, termName);
                }}
                onInputChange={(_, value) => setSessionLabel(value)}
                renderInput={(params) => (
                  <TextField {...params} label="Session" size="medium" sx={fieldSx} />
                )}
              />
              <Field
                select
                label="Term"
                value={termName}
                onChange={(e) => {
                  setTermName(e.target.value);
                  applyTermDefaults(sessionLabel, e.target.value);
                }}
              >
                {TERM_NAMES.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Field>
            </Box>
          )}

          {step === 2 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.5 }}>
              <Field label="Times Opened" value={opened} onChange={(e) => setOpened(e.target.value)} />
              <Field label="Times Present" value={present} onChange={(e) => setPresent(e.target.value)} />
              <Field
                label="Next Term Begins"
                placeholder="e.g. 20TH APRIL 2025"
                value={nextTermBegins}
                onChange={(e) => setNextTermBegins(e.target.value)}
                sx={{ gridColumn: { md: "1 / span 2" } }}
              />
              <Paper sx={{ p: 2, bgcolor: "#E8F2FE", border: "none", textAlign: "center", gridColumn: { md: "1 / span 2" } }}>
                <Typography variant="caption" color="text.secondary">
                  Times Absent
                </Typography>
                <Typography variant="h4" color="primary.main">
                  {absent}
                </Typography>
              </Paper>
            </Box>
          )}

          {step === 3 && (
            <>
              <Stack spacing={1.5} sx={{ display: { xs: "flex", md: "none" } }}>
                {subjects.map((s) => (
                  <Paper
                    key={s.id}
                    data-subject-card
                    sx={{
                      p: 2,
                      border: "1px solid #E3EBF0",
                      boxShadow: "none",
                      scrollMarginTop: 88,
                      "&:focus-within": {
                        borderColor: "primary.main",
                        boxShadow: "0 0 0 3px rgba(51,133,240,0.12)"
                      }
                    }}
                  >
                    <Typography fontWeight={800} fontSize={16} sx={{ mb: 1.75 }}>
                      {s.name}
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                      {SCORE_FIELDS.map((field) => (
                        <TextField
                          key={field.key}
                          label={`${field.label} ${field.hint}`}
                          size="medium"
                          fullWidth
                          inputMode="decimal"
                          value={scores[s.id]?.[field.key] ?? ""}
                          onChange={(e) => setScore(s.id, field.key, e.target.value)}
                          onFocus={scrollSubjectIntoView}
                          error={scoreFieldError(s.id, field.key)}
                          sx={fieldSx}
                        />
                      ))}
                    </Box>
                  </Paper>
                ))}
                <Typography variant="body2" color="text.secondary">
                  Assign. /10 · Test I /15 · Test II /15 · Exams /60
                </Typography>
              </Stack>
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                <DataTable minWidth={560} paginate={false} footer="Assign. /10 · Test I /15 · Test II /15 · Exams /60">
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
                        <TableCell sx={{ fontWeight: 600, position: "sticky", left: 0, bgcolor: "background.paper", zIndex: 1 }}>
                          {s.name}
                        </TableCell>
                        {SCORE_FIELDS.map((field) => (
                          <TableCell key={field.key} sx={{ width: 92, minWidth: 92 }}>
                            <TextField
                              size="small"
                              inputProps={{ inputMode: "decimal" }}
                              value={scores[s.id]?.[field.key] ?? ""}
                              onChange={(e) => setScore(s.id, field.key, e.target.value)}
                              error={scoreFieldError(s.id, field.key)}
                              sx={
                                scoreFieldError(s.id, field.key)
                                  ? { "& .MuiOutlinedInput-root": { bgcolor: "#FDECEC" } }
                                  : undefined
                              }
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              </Box>
            </>
          )}

          {step === 4 && preview && (
            <Stack spacing={2}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(5, 1fr)" }, gap: 1.5 }}>
                {[
                  [preview.pupil?.full_name, "Pupil"],
                  [`${preview.performance_percentage}%`, "Performance"],
                  [preview.performance_grade, "Grade"],
                  [String(preview.grand_total), "Grand total"],
                  [nextTermBegins, "Next term begins"]
                ].map(([value, label]) => (
                  <Paper key={String(label)} sx={{ p: 1.5, textAlign: "center", border: "1px solid #EEF3F6", boxShadow: "none" }}>
                    <Typography variant="caption" color="text.secondary">
                      {label}
                    </Typography>
                    <Typography fontWeight={700} sx={{ mt: 0.5 }}>
                      {label === "Grade" ? <GradeLetter value={String(value)} /> : value}
                    </Typography>
                  </Paper>
                ))}
              </Box>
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
                  {(preview.scores ?? []).map((s) => (
                    <TableRow key={s.subject_id}>
                      <TableCell sx={{ fontWeight: 600, position: "sticky", left: 0, bgcolor: "background.paper" }}>{s.name}</TableCell>
                      <TableCell>{s.assignment}</TableCell>
                      <TableCell>{s.test_i}</TableCell>
                      <TableCell>{s.test_ii}</TableCell>
                      <TableCell>{s.ca_total}</TableCell>
                      <TableCell>{s.exams}</TableCell>
                      <TableCell>{s.total}</TableCell>
                      <TableCell>{s.class_average}</TableCell>
                      <TableCell>{s.position}</TableCell>
                      <TableCell>
                        <GradeLetter value={s.grade} />
                      </TableCell>
                      <TableCell sx={{ textTransform: "uppercase", fontWeight: 600 }}>{s.remark}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </DataTable>
              <Field
                label="Class Teacher’s Comment"
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                multiline
                minRows={3}
              />
              <Field
                label="Principal’s Comment"
                value={principalComment}
                onChange={(e) => setPrincipalComment(e.target.value)}
                multiline
                minRows={3}
              />
            </Stack>
          )}

          {error && (
            <Typography color="error" sx={{ mt: 3, whiteSpace: "pre-line" }}>
              {error}
            </Typography>
          )}
          {step > 0 && overlay !== "done" && (
            <Stack direction="row" spacing={1.25} justifyContent="flex-end" sx={{ mt: 3 }}>
              <Button
                onClick={() => void moveTo(step - 1)}
                sx={{ bgcolor: "#fff", height: 48, minWidth: 96, px: 3, fontSize: 15 }}
              >
                Back
              </Button>
              {step < 4 && (
                <Button variant="contained" onClick={() => void next()} sx={{ height: 48, minWidth: 96, px: 3, fontSize: 15 }}>
                  Next
                </Button>
              )}
              {step === 4 && (
                <Button variant="contained" onClick={() => void save()} sx={{ height: 48, minWidth: 128, px: 3, fontSize: 15 }}>
                  Save result
                </Button>
              )}
            </Stack>
          )}
        </Box>
      </Paper>

      {overlay && overlay !== "done" && (
        <Box sx={{ position: "fixed", inset: 0, bgcolor: "rgba(255,255,255,0.92)", zIndex: 2000, display: "grid", placeItems: "center" }}>
          <Stack alignItems="center" spacing={2}>
            <CircularProgress size={64} />
            <Typography>{overlay === "saving" ? "Saving…" : "Loading…"}</Typography>
          </Stack>
        </Box>
      )}
      {overlay === "done" && (
        <Box sx={{ position: "fixed", inset: 0, bgcolor: "rgba(255,255,255,0.92)", zIndex: 2000, display: "grid", placeItems: "center" }}>
          <Stack alignItems="center" spacing={2}>
            <Box sx={{ width: 72, height: 72, borderRadius: "50%", bgcolor: "#12A15C", color: "#fff", display: "grid", placeItems: "center", fontSize: 36 }}>
              ✓
            </Box>
            <Typography>The result has been saved.</Typography>
            <Button variant="contained" onClick={() => router.push(`/reports/${savedId}`)}>
              Open report
            </Button>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}