import { NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/auth/session"
import { getRoles } from "@/lib/auth/roles"

/** Source unique des rôles. `?active=true` pour les listes d'attribution. */
export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 })
  if (user.role !== "admin") return NextResponse.json({ error: "Accès refusé." }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const activeOnly = searchParams.get("active") === "true"

  const roles = await getRoles({ activeOnly })
  return NextResponse.json(roles)
}
