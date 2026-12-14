import { getSettings, listClasses, listSessions, listSubjects, listTerms } from "@/lib/queries";
import ReportWizard from "./ReportWizard";

export default async function NewReportPage() {
  const [settings, classes, sessions, terms, gradeSubjects, prepSubjects] = await Promise.all([
    getSettings(),
    listClasses(),
    listSessions(),
    listTerms(),
    listSubjects("grades"),
    listSubjects("preparatory")
  ]);
  return (
    <ReportWizard
      settings={settings}
      classes={classes}
      sessions={sessions}
      terms={terms}
      subjectsByGroup={{ grades: gradeSubjects, preparatory: prepSubjects }}
    />
  );
}
