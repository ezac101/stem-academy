import { listAllSubjects } from "@/lib/queries";
import SubjectsForm from "./SubjectsForm";

export default async function SubjectsSettingsPage() {
  const subjects = await listAllSubjects();
  return <SubjectsForm subjects={subjects} />;
}
