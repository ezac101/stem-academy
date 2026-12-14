import { getGradeBands, getReport } from "@/lib/queries";
import { displayPupilNo } from "@/lib/pupilNo";
import { notFound } from "next/navigation";
import ReportView from "./ReportView";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [report, gradeBands] = await Promise.all([getReport(id), getGradeBands()]);
  if (!report) notFound();

  return (
    <ReportView
      reportId={report.id}
      pupilId={report.pupil_id}
      termId={report.term_id}
      toolbar={{
        name: report.full_name,
        pupilNo: displayPupilNo(report.pupil_no),
        className: report.class_name,
        sessionLabel: report.session_label,
        termName: report.term_name,
        performance: report.performance_percentage,
        grade: report.performance_grade
      }}
      sheet={{
        school_name: report.school_name,
        footer_year: report.footer_year,
        term_name: report.term_name,
        full_name: report.full_name,
        class_name: report.class_name,
        pupil_no: displayPupilNo(report.pupil_no),
        session_label: report.session_label,
        number_in_class: report.number_in_class,
        performance_percentage: report.performance_percentage,
        performance_grade: report.performance_grade,
        next_term_begins: report.next_term_begins,
        times_opened: report.times_opened,
        times_present: report.times_present,
        times_absent: report.times_absent,
        grand_total: report.grand_total,
        created_at: report.created_at,
        scores: report.scores,
        gradeBands,
        teacher_comment: report.teacher_comment ?? "",
        principal_comment: report.principal_comment ?? ""
      }}
    />
  );
}
