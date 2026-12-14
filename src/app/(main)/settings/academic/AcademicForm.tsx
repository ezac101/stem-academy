"use client";

import { saveAcademicAction } from "@/app/actions";
import { filterSessionsForUi } from "@/lib/sessionLabels";
import type { Session, Settings, Term } from "@/lib/types";
import { Box, Button, MenuItem, Paper } from "@mui/material";
import { useMemo, useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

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
  const [sessionId, setSessionId] = useState(settings?.current_session_id ?? "");
  const [termId, setTermId] = useState(settings?.current_term_id ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const sessionList = useMemo(() => filterSessionsForUi(sessions), [sessions]);
  const filteredTerms = useMemo(() => terms.filter((t) => t.session_id === sessionId), [terms, sessionId]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = new FormData(e.currentTarget);
      await saveAcademicAction({
        current_session_id: sessionId,
        current_term_id: termId,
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
          <Field select label="Current session" value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
            {sessionList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.label}
              </MenuItem>
            ))}
          </Field>
          <Field select label="Current term" value={termId} onChange={(e) => setTermId(e.target.value)}>
            {filteredTerms.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.name}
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
