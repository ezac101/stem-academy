"use client";

import { saveAcademicAction } from "@/app/actions";
import {
  buildSessionLabelOptions,
  DEFAULT_SESSION_LABEL,
  isAllowedSessionLabel
} from "@/lib/sessionLabels";
import type { Session, Settings, Term } from "@/lib/types";
import { Box, Button, MenuItem, Paper } from "@mui/material";
import { useMemo, useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

const TERM_NAMES = ["First", "Second", "Third"];

export default function AcademicForm({
  settings,
  sessions,
  terms,
  next_term_begins,
  times_opened
}: {
  settings: Settings | null;
  sessions: Session[];
  terms: Term[];
  next_term_begins: string;
  times_opened: number;
}) {
  const currentSession = sessions.find((s) => s.id === settings?.current_session_id);
  const currentTerm = terms.find((t) => t.id === settings?.current_term_id);
  const labels = useMemo(
    () => buildSessionLabelOptions(sessions.map((s) => s.label)),
    [sessions]
  );
  const [sessionLabel, setSessionLabel] = useState(() => {
    if (currentSession && isAllowedSessionLabel(currentSession.label)) return currentSession.label;
    return labels.includes(DEFAULT_SESSION_LABEL) ? DEFAULT_SESSION_LABEL : (labels[0] ?? "");
  });
  const [termName, setTermName] = useState(currentTerm?.name ?? "First");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const sessionTerms = useMemo(() => {
    const session = sessions.find((s) => s.label === sessionLabel);
    const fromDb = session ? terms.filter((t) => t.session_id === session.id).map((t) => t.name) : [];
    return fromDb.length ? fromDb : TERM_NAMES;
  }, [sessions, terms, sessionLabel]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = new FormData(e.currentTarget);
      await saveAcademicAction({
        session_label: sessionLabel,
        term_name: termName,
        next_term_begins: String(data.get("next_term_begins")),
        times_opened: Number(data.get("times_opened"))
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save academic settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SectionHeader
        title="Academic"
        hint="Current session and term used as defaults on new results."
        action={
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        }
      />
      <SaveBanner saved={saved} error={error} />
      <Paper sx={{ p: 3, borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", maxWidth: 720 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
          <Field
            select
            label="Current session"
            value={sessionLabel}
            onChange={(e) => {
              setSessionLabel(e.target.value);
              if (!TERM_NAMES.includes(termName)) setTermName("First");
            }}
          >
            {labels.map((label) => (
              <MenuItem key={label} value={label}>
                {label}
              </MenuItem>
            ))}
          </Field>
          <Field select label="Current term" value={termName} onChange={(e) => setTermName(e.target.value)}>
            {sessionTerms.map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </Field>
          <Field name="times_opened" label="Times opened" type="number" defaultValue={times_opened} />
          <Field name="next_term_begins" label="Next term begins" defaultValue={next_term_begins} />
        </Box>
      </Paper>
    </form>
  );
}