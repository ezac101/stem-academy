import { listClasses } from "@/lib/queries";
import ClassesForm from "./ClassesForm";

export default async function ClassesSettingsPage() {
  const classes = await listClasses();
  return <ClassesForm classes={classes} />;
}
