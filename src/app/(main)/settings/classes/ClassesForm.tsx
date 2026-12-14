"use client";

import { saveClassSuffixesAction } from "@/app/actions";
import type { ClassRow } from "@/lib/types";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

export default function ClassesForm({ classes: initialClasses }: { classes: ClassRow[] }) {
  const [classSuffixes, setClassSuffixes] = useState(() =>
    Object.fromEntries(initialClasses.map((c) => [c.id, c.suffix ?? ""]))
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveClassSuffixesAction(initialClasses.map((c) => ({ id: c.id, suffix: classSuffixes[c.id] ?? "" })));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save class suffixes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SectionHeader
        title="Classes"
        hint="Optional suffix after the class name, e.g. GRADE 5 AL-FADL."
        action={
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        }
      />
      <SaveBanner saved={saved} error={error} />
      <Paper sx={{ p: 3, borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", maxWidth: 720 }}>
        <Stack spacing={1.5}>
          {initialClasses.map((c) => (
            <Box
              key={c.id}
              sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "160px 1fr" }, gap: 1, alignItems: "center" }}
            >
              <Typography fontWeight={600}>{c.name}</Typography>
              <Field
                label="Suffix"
                placeholder="e.g. AL-FADL"
                value={classSuffixes[c.id] ?? ""}
                onChange={(e) => setClassSuffixes({ ...classSuffixes, [c.id]: e.target.value })}
              />
            </Box>
          ))}
        </Stack>
      </Paper>
    </form>
  );
}
