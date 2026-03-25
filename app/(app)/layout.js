import WorkspaceShell from "@/components/layout/WorkspaceShell";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AppLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return <WorkspaceShell>{children}</WorkspaceShell>;
}