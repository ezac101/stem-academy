import { getSettings } from "@/lib/queries";
import SchoolForm from "./SchoolForm";

export default async function SchoolSettingsPage() {
  const settings = await getSettings();
  return <SchoolForm settings={settings} />;
}
