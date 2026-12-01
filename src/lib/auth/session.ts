import "server-only"

import { redirect } from "next/navigation"

import type { AppRole } from "@/lib/auth/permissions"
import { createClient } from "@/lib/supabase/server"

export type CurrentUser = {
  id: string
  email: string
  fullName: string
  role: AppRole
  isActive: boolean
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle()

  return {
    id: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name ?? "",
    role: (profile?.role as AppRole | undefined) ?? "operator",
    isActive: profile?.is_active ?? false,
  }
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  return user
}
