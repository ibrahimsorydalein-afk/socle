import { redirect } from "next/navigation"

import { can } from "@/lib/auth/can"
import { requireUser } from "@/lib/auth/session"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()
  if (!(await can(user, "roles.manage"))) redirect("/dashboard")

  return <>{children}</>
}
