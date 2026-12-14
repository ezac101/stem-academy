"use client";

import { Chip } from "@mui/material";

const tones: Record<string, { bg: string; color: string }> = {
  A: { bg: "#E6F6ED", color: "#0F8A4B" },
  B: { bg: "#E8F2FE", color: "#2B71CC" },
  C: { bg: "#FFF4E0", color: "#C67A12" },
  D: { bg: "#FDECEC", color: "#C63434" },
  E: { bg: "#EEF1F3", color: "#5B6569" }
};

export default function StatusChip({ grade }: { grade: string }) {
  const tone = tones[grade] ?? tones.E;
  return (
    <Chip
      label={grade}
      size="small"
      sx={{
        height: 24,
        fontWeight: 700,
        fontSize: 12,
        bgcolor: tone.bg,
        color: tone.color,
        borderRadius: "999px"
      }}
    />
  );
}
