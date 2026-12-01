import { AppShell } from "@/components/layouts/app-shell"
import { SetupRequired } from "@/components/features/setup/setup-required"
import { requireUser } from "@/lib/auth/session"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isSupabaseConfigured()) return <SetupRequired />

  const user = await requireUser()

  return <AppShell user={user}>{children}</AppShell>
}
