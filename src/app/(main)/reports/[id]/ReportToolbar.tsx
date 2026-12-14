"use client";

import PageHeader from "@/components/PageHeader";
import { Button, Typography } from "@mui/material";
import Link from "next/link";
import { buildReportExportFilename } from "@/lib/reportExport";
import ReportActions from "./ReportActions";

export default function ReportToolbar({
  name,
  pupilNo,
  className,
  sessionLabel,
  termName,
  performance,
  grade,
  reportId,
  pupilId,
  termId,
  nextTermBegins,
  onNextTermChange
}: {
  name: string;
  pupilNo: string;
  className: string;
  sessionLabel: string;
  termName: string;
  performance: number;
  grade: string;
  reportId: string;
  pupilId: string;
  termId: string;
  nextTermBegins: string;
  onNextTermChange: (value: string) => void;
}) {
  return (
    <div
      className="no-print"
      style={{
        background: "#fff",
        width: "100%",
        margin: 0,
        padding: "12px 24px 0",
        position: "sticky",
        top: 64,
        zIndex: 1100
      }}
    >
      <PageHeader
        title={name}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: name }
        ]}
        meta={
          <Typography variant="body2" color="text.secondary">
            {[pupilNo, className, `${termName} Term ${sessionLabel}`, `${Number(performance).toFixed(2)}% (${grade})`]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
        }
        belowTitle={
          <Button component={Link} href="/reports" variant="outlined" size="small" sx={{ alignSelf: "flex-start" }}>
            Go back
          </Button>
        }
        action={
          <ReportActions
            reportId={reportId}
            pupilId={pupilId}
            termId={termId}
            nextTermBegins={nextTermBegins}
            onNextTermChange={onNextTermChange}
            exportFileName={buildReportExportFilename(name, sessionLabel, className)}
          />
        }
      />
    </div>
  );
}
