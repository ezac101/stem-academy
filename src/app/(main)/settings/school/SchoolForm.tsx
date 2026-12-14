"use client";

import { saveSchoolAction } from "@/app/actions";
import type { Settings } from "@/lib/types";
import { Box, Button, Paper } from "@mui/material";
import { useState } from "react";
import Field from "../Field";
import SaveBanner from "../SaveBanner";
import SectionHeader from "../SectionHeader";

export default function SchoolForm({ settings }: { settings: Settings | null }) {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = new FormData(e.currentTarget);
      await saveSchoolAction({
        name: String(data.get("name")),
        footer_year: String(data.get("footer_year"))
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save school settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SectionHeader
        title="School"
        hint="Shown on printed reports and the footer year line."
        action={
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        }
      />
      <SaveBanner saved={saved} error={error} />
      <Paper sx={{ p: 3, borderRadius: "16px", border: "1px solid #E3EBF0", boxShadow: "none", maxWidth: 720 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
          <Field name="name" label="School name" defaultValue={settings?.name ?? ""} />
          <Field name="footer_year" label="Footer year" defaultValue={settings?.footer_year ?? ""} />
        </Box>
      </Paper>
    </form>
  );
}
