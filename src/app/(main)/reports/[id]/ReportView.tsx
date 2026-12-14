"use client";

import ReportSheet, { type ReportSheetData } from "@/components/ReportSheet";
import ReportSheetFit from "@/components/ReportSheetFit";
import { useEffect, useState } from "react";
import { saveNextTermBeginsAction } from "@/app/actions";
import { buildReportExportFilename } from "@/lib/reportExport";
import ReportToolbar from "./ReportToolbar";

export default function ReportView({
  termId,
  pupilId,
  reportId,
  toolbar,
  sheet
}: {
  termId: string;
  pupilId: string;
  reportId: string;
  toolbar: {
    name: string;
    pupilNo: string;
    className: string;
    sessionLabel: string;
    termName: string;
    performance: number;
    grade: string;
  };
  sheet: ReportSheetData;
}) {
  const [nextTermBegins, setNextTermBegins] = useState(sheet.next_term_begins);

  useEffect(() => {
    const fileTitle = buildReportExportFilename(toolbar.name, toolbar.sessionLabel, toolbar.className);
    const previousTitle = document.title;
    document.title = fileTitle;
    return () => {
      document.title = previousTitle;
    };
  }, [toolbar.name, toolbar.sessionLabel, toolbar.className]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (nextTermBegins.trim() === sheet.next_term_begins.trim()) return;
      void saveNextTermBeginsAction(termId, reportId, nextTermBegins);
    }, 400);
    return () => window.clearTimeout(handle);
  }, [nextTermBegins, reportId, sheet.next_term_begins, termId]);

  return (
    <>
      <ReportToolbar
        {...toolbar}
        reportId={reportId}
        pupilId={pupilId}
        termId={termId}
        nextTermBegins={nextTermBegins}
        onNextTermChange={setNextTermBegins}
      />
      <div className="sheet-page">
        <ReportSheetFit>
          <ReportSheet data={{ ...sheet, next_term_begins: nextTermBegins }} />
        </ReportSheetFit>
      </div>
    </>
  );
}
