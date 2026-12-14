import { getPupil, listReportsForPupil } from "@/lib/queries";
import { displayPupilNo } from "@/lib/pupilNo";
import { Card, CardContent, Stack, Typography } from "@mui/material";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function PupilPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pupil = await getPupil(id);
  if (!pupil) notFound();
  const reports = await listReportsForPupil(id);

  return (
    <Stack spacing={3}>
      <PageHeader
        title={pupil.full_name}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Student Records", href: "/pupils" },
          { label: pupil.full_name }
        ]}
      />
      <Typography color="text.secondary">
        {[displayPupilNo(pupil.pupil_no), pupil.class_name].filter(Boolean).join(" · ")}
      </Typography>
      <Card sx={{ borderRadius: "16px" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Term reports
          </Typography>
          {reports.map((r) => (
            <Typography key={String((r as { id: string }).id)} sx={{ py: 1.25, borderBottom: "1px solid #EEF3F6" }}>
              <Link href={`/reports/${(r as { id: string }).id}`}>
                {(r as { term_name: string }).term_name} Term {(r as { session_label: string }).session_label} ·{" "}
                {(r as { class_name: string }).class_name} · {(r as { performance_percentage: number }).performance_percentage}%
              </Link>
            </Typography>
          ))}
          {reports.length === 0 && <Typography color="text.secondary">No reports yet.</Typography>}
        </CardContent>
      </Card>
    </Stack>
  );
}
