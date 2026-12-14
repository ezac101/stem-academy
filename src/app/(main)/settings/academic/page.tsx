import { getSettings, listSessions, listTerms } from "@/lib/queries";
import AcademicForm from "./AcademicForm";

export default async function AcademicSettingsPage() {
  const [settings, sessions, terms] = await Promise.all([getSettings(), listSessions(), listTerms()]);
  const currentTerm = terms.find((t) => t.id === settings?.current_term_id);
  return (
    <AcademicForm
      settings={settings}
      sessions={sessions}
      terms={terms}
      next_term_begins={currentTerm?.next_term_begins ?? ""}
      times_opened={currentTerm?.times_opened ?? 0}
    />
  );
}
