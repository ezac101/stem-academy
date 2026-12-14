"use client";

import { deletePupilAction } from "@/app/actions";
import {
  Avatar,
  Button,
  IconButton,
  MenuItem,
  Stack,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField
} from "@mui/material";
import ConfirmDelete from "@/components/ConfirmDelete";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatClassName } from "@/lib/className";
import { displayPupilNo } from "@/lib/pupilNo";
import type { ClassRow, Pupil } from "@/lib/types";
import LoadingOverlay from "@/components/LoadingOverlay";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function PupilsTable({
  pupils,
  classes,
  q,
  classId
}: {
  pupils: (Pupil & { class_name: string })[];
  classes: ClassRow[];
  q: string;
  classId: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<(Pupil & { class_name: string }) | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [opening, setOpening] = useState(false);

  function apply(nextQ: string, nextClass: string) {
    const p = new URLSearchParams();
    if (nextQ) p.set("q", nextQ);
    if (nextClass) p.set("classId", nextClass);
    router.push(`/pupils?${p.toString()}`);
  }

  return (
    <Stack spacing={0}>
      <PageHeader
        title="Student Records"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Student Records" }
        ]}
        action={
          <Button component={Link} href="/reports/new" variant="contained">
            New result
          </Button>
        }
      />
      <DataTable
        minWidth={560}
        toolbar={
          <>
            <TextField
              size="small"
              placeholder="Search pupil"
              defaultValue={q}
              onBlur={(e) => apply(e.target.value, classId)}
              onKeyDown={(e) => {
                if (e.key === "Enter") apply((e.target as HTMLInputElement).value, classId);
              }}
              sx={{ minWidth: { xs: "100%", sm: 220 } }}
            />
            <TextField
              select
              size="small"
              label="Class"
              value={classId}
              onChange={(e) => apply(q, e.target.value)}
              sx={{ minWidth: { xs: "100%", sm: 160 }, ml: { sm: "auto" } }}
            >
              <MenuItem value="">All classes</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {formatClassName(c.name, c.suffix)}
                </MenuItem>
              ))}
            </TextField>
          </>
        }
        pageSize={8}
      >
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Pupil No.</TableCell>
            <TableCell>Class</TableCell>
            <TableCell align="right" />
          </TableRow>
        </TableHead>
        <TableBody>
          {pupils.map((p) => (
            <TableRow
              key={p.id}
              hover
              onClick={() => {
                setOpening(true);
                router.push(`/pupils/${p.id}`);
              }}
              sx={{ cursor: "pointer" }}
            >
              <TableCell>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{ width: 36, height: 36, fontSize: 13, bgcolor: "#E8F2FE", color: "primary.dark" }}>
                    {initials(p.full_name)}
                  </Avatar>
                  <Button
                    variant="text"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpening(true);
                      router.push(`/pupils/${p.id}`);
                    }}
                    sx={{ p: 0, minWidth: 0, fontWeight: 600, textTransform: "none" }}
                  >
                    {p.full_name}
                  </Button>
                </Stack>
              </TableCell>
              <TableCell>{displayPupilNo(p.pupil_no) || "—"}</TableCell>
              <TableCell>{p.class_name}</TableCell>
              <TableCell align="right">
                <IconButton
                  aria-label="Delete student"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPending(p);
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {pupils.length === 0 && (
            <TableRow>
              <TableCell colSpan={4}>No pupils yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </DataTable>
      <LoadingOverlay open={opening} label="Opening student record…" />
      <ConfirmDelete
        open={!!pending}
        title="Delete this student?"
        message={
          pending
            ? `Permanently delete ${pending.full_name} and every report saved for them. This cannot be undone.`
            : ""
        }
        loading={deleting}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          if (!pending) return;
          setDeleting(true);
          try {
            await deletePupilAction(pending.id);
            setPending(null);
            router.refresh();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Stack>
  );
}
