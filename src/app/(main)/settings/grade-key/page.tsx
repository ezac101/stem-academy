import { parseGradeBands } from "@/lib/gradeScale";
import { getSettings } from "@/lib/queries";
import GradeKeyForm from "./GradeKeyForm";

export default async function GradeKeySettingsPage() {
  const settings = await getSettings();
  return <GradeKeyForm gradeBands={parseGradeBands(settings?.grade_scale)} />;
}
