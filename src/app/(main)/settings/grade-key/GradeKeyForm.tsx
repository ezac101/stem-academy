"use client";

import { saveGradeScaleAction } from "@/app/actions";
import { formatGradeKey, type GradeBand } from "@/lib/gradeScale";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Box, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import { useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

export default function GradeKeyForm({ gradeBands: initialBands }: { gradeBands: GradeBand[] }) {
  const [gradeBands, setGradeBands] = useState<GradeBand[]>(initialBands);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveGradeScaleAction(JSON.stringify(gradeBands));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save grade key.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SectionHeader
        title="Grade key"
        hint="Letter grades, remarks, and score ranges printed on reports."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              type="button"
              startIcon={<AddIcon />}
              onClick={() => setGradeBands([...gradeBands, { grade: "", remark: "", min: 0, max: 0 }])}
            >
              Add band
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </Stack>
        }
      />
      <SaveBanner saved={saved} error={error} />
      <Paper sx={{ p: 3, borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", maxWidth: 880 }}>
        <Stack spacing={1.5}>
          {gradeBands.map((band, index) => (
            <Box
              key={`${band.grade}-${index}`}
              sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "104px 1fr 88px 88px 40px" }, gap: 1, alignItems: "center" }}
            >
              <Field
                label="Grade"
                value={band.grade}
                onChange={(e) => {
                  const next = [...gradeBands];
                  next[index] = { ...band, grade: e.target.value.toUpperCase() };
                  setGradeBands(next);
                }}
              />
              <Field
                label="Remark"
                value={band.remark}
                onChange={(e) => {
                  const next = [...gradeBands];
                  next[index] = { ...band, remark: e.target.value };
                  setGradeBands(next);
                }}
              />
              <Field
                label="Min"
                type="number"
                value={band.min}
                onChange={(e) => {
                  const next = [...gradeBands];
                  next[index] = { ...band, min: Number(e.target.value) };
                  setGradeBands(next);
                }}
              />
              <Field
                label="Max"
                type="number"
                value={band.max}
                onChange={(e) => {
                  const next = [...gradeBands];
                  next[index] = { ...band, max: Number(e.target.value) };
                  setGradeBands(next);
                }}
              />
              <IconButton aria-label="Remove grade band" onClick={() => setGradeBands(gradeBands.filter((_, i) => i !== index))} size="small">
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Preview: {formatGradeKey(gradeBands)}
        </Typography>
      </Paper>
    </form>
  );
}
