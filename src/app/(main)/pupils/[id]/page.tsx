import { getPupilRecord, listAllSubjects, listClasses, listSessions, listTerms } from "@/lib/queries";
import { notFound } from "next/navigation";
import PupilRecordScreen from "./PupilRecordScreen";

export default async function PupilPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ report?: string }>;
}) {
  const { id } = await params;
  const { report } = await searchParams;
  const [record, classes, sessions, terms, subjects] = await Promise.all([
    getPupilRecord(id),
    listClasses(),
    listSessions(),
    listTerms(),
    listAllSubjects()
  ]);
  if (!record) notFound();

  return (
    <PupilRecordScreen
      pupil={record.pupil}
      reports={record.reports as never}
      classes={classes}
      sessions={sessions}
      terms={terms}
      subjectsByGroup={{
        grades: subjects.filter((s) => s.group_id === "grades"),
        preparatory: subjects.filter((s) => s.group_id === "preparatory")
      }}
      initialReportId={report}
    />
  );
}