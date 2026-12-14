"use client";

import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonRemoveOutlinedIcon from "@mui/icons-material/PersonRemoveOutlined";
import { Button, Stack, type SxProps, type Theme } from "@mui/material";
import Link from "next/link";

export const recordActionBtnSx: SxProps<Theme> = {
  height: 40,
  minHeight: 40,
  px: 2,
  fontWeight: 700,
  whiteSpace: "nowrap"
};

export function PupilRecordActionButtons({
  reportId,
  onDeleteReport,
  onDeleteStudent
}: {
  reportId: string;
  onDeleteReport: () => void;
  onDeleteStudent: () => void;
}) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      <Button
        component={Link}
        href={`/reports/${reportId}`}
        variant="contained"
        startIcon={<ArticleOutlinedIcon fontSize="small" />}
        sx={recordActionBtnSx}
      >
        Open print sheet
      </Button>
      <Button
        variant="outlined"
        color="error"
        startIcon={<DeleteOutlineIcon fontSize="small" />}
        onClick={onDeleteReport}
        sx={recordActionBtnSx}
      >
        Delete report
      </Button>
      <Button
        variant="contained"
        color="error"
        startIcon={<PersonRemoveOutlinedIcon fontSize="small" />}
        onClick={onDeleteStudent}
        sx={recordActionBtnSx}
      >
        Delete student
      </Button>
    </Stack>
  );
}

export function DeleteStudentButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="contained"
      color="error"
      startIcon={<PersonRemoveOutlinedIcon fontSize="small" />}
      onClick={onClick}
      sx={recordActionBtnSx}
    >
      Delete student
    </Button>
  );
}