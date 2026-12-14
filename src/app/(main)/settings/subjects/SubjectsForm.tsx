"use client";

import { saveSubjectsAction } from "@/app/actions";
import type { Subject } from "@/lib/types";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Accordion, AccordionDetails, AccordionSummary, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

type SubjectRow = { clientKey: string; id?: string; name: string };

function toRows(list: Subject[]): SubjectRow[] {
  return list.map((s) => ({ clientKey: s.id, id: s.id, name: s.name }));
}

function SubjectEditor({
  title,
  rows,
  onChange
}: {
  title: string;
  rows: SubjectRow[];
  onChange: (next: SubjectRow[]) => void;
}) {
  return (
    <Accordion
      disableGutters
      sx={{ boxShadow: "none", "&:before": { display: "none" }, border: "1px solid #EEF3F6", borderRadius: "12px", mb: 1.5 }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography fontWeight={600}>{title}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={1}>
          {rows.map((row, index) => (
            <Stack key={row.clientKey} direction="row" spacing={1} alignItems="center">
              <Typography variant="caption" color="text.secondary" sx={{ width: 20 }}>
                {index + 1}.
              </Typography>
              <Field
                value={row.name}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, name: e.target.value };
                  onChange(next);
                }}
                placeholder="Subject name"
              />
              <IconButton aria-label="Remove subject" onClick={() => onChange(rows.filter((_, i) => i !== index))} size="small">
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Stack>
          ))}
          <Button
            type="button"
            startIcon={<AddIcon />}
            onClick={() => onChange([...rows, { clientKey: `new_${Date.now()}`, name: "" }])}
            sx={{ alignSelf: "flex-start" }}
          >
            Add subject
          </Button>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

export default function SubjectsForm({ subjects }: { subjects: Subject[] }) {
  const [gradeSubjects, setGradeSubjects] = useState(() => toRows(subjects.filter((s) => s.group_id === "grades")));
  const [prepSubjects, setPrepSubjects] = useState(() => toRows(subjects.filter((s) => s.group_id === "preparatory")));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const originalGrades = useMemo(() => toRows(subjects.filter((s) => s.group_id === "grades")), [subjects]);
  const originalPrep = useMemo(() => toRows(subjects.filter((s) => s.group_id === "preparatory")), [subjects]);

  function removedIds(current: SubjectRow[], original: SubjectRow[]) {
    const keep = new Set(current.map((r) => r.id).filter(Boolean));
    return original.map((r) => r.id).filter((id): id is string => !!id && !keep.has(id));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveSubjectsAction(
        "grades",
        gradeSubjects.filter((r) => r.name.trim()).map((r) => ({ id: r.id, name: r.name.trim() })),
        removedIds(gradeSubjects, originalGrades)
      );
      await saveSubjectsAction(
        "preparatory",
        prepSubjects.filter((r) => r.name.trim()).map((r) => ({ id: r.id, name: r.name.trim() })),
        removedIds(prepSubjects, originalPrep)
      );
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save subjects.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SectionHeader
        title="Subjects"
        hint="Subjects shown when entering results for each programme."
        action={
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        }
      />
      <SaveBanner saved={saved} error={error} />
      <Paper sx={{ p: 3, borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", maxWidth: 720 }}>
        <SubjectEditor title="Grades 1–5" rows={gradeSubjects} onChange={setGradeSubjects} />
        <SubjectEditor title="Preparatory 1–3" rows={prepSubjects} onChange={setPrepSubjects} />
      </Paper>
    </form>
  );
}
