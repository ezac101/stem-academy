"use client";

import { deleteReportAction, saveNextTermBeginsAction } from "@/app/actions";
import ConfirmDelete from "@/components/ConfirmDelete";
import { Button, Stack, TextField } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const controlHeight = 42;

export default function ReportActions({
  reportId,
  pupilId,
  termId,
  nextTermBegins,
  onNextTermChange,
  exportFileName
}: {
  reportId: string;
  pupilId: string;
  termId: string;
  nextTermBegins: string;
  onNextTermChange: (value: string) => void;
  exportFileName: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function exportPdf() {
    setSaving(true);
    const previousTitle = document.title;
    try {
      await saveNextTermBeginsAction(termId, reportId, nextTermBegins);
      document.title = exportFileName;
      const restore = () => {
        document.title = previousTitle;
        window.removeEventListener("afterprint", restore);
      };
      window.addEventListener("afterprint", restore);
      window.print();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ xs: "stretch", sm: "center" }} className="no-print">
      <TextField
        size="small"
        label="Next Term Begins"
        value={nextTermBegins}
        onChange={(e) => onNextTermChange(e.target.value)}
        sx={{
          minWidth: { xs: "100%", sm: 260 },
          "& .MuiInputBase-root": { height: controlHeight },
          "& .MuiInputBase-input": { py: 0, height: controlHeight, boxSizing: "border-box" }
        }}
      />
      <Button
        component={Link}
        href={`/pupils/${pupilId}?report=${reportId}`}
        variant="outlined"
        sx={{ height: controlHeight, minHeight: controlHeight, px: 2.5, whiteSpace: "nowrap" }}
      >
        Edit
      </Button>
      <Button
        variant="contained"
        onClick={exportPdf}
        disabled={saving}
        sx={{ height: controlHeight, minHeight: controlHeight, px: 2.5, whiteSpace: "nowrap" }}
      >
        {saving ? "Saving…" : "Export PDF"}
      </Button>
      <Button
        color="error"
        variant="outlined"
        onClick={() => setConfirm(true)}
        sx={{ height: controlHeight, minHeight: controlHeight, px: 2.5, whiteSpace: "nowrap" }}
      >
        Delete
      </Button>
      <ConfirmDelete
        open={confirm}
        title="Delete this report?"
        message="Permanently delete this term result. The student record is kept. This cannot be undone."
        loading={deleting}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await deleteReportAction(reportId);
            router.push("/reports");
            router.refresh();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Stack>
  );
}
