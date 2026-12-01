import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const metadata = { title: "Fiche utilisateur — Socle" }

type PageProps = {
  params: Promise<{ id: string }>
}

export default async function UserDetailPage({ params }: PageProps) {
  const { id } = await params
  const user = await requireUser()
  if (user.role !== "admin") return <AccessDenied />

  const supabase = await createClient()
  const admin = createAdminClient()

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at, updated_at")
    .eq("id", id)
    .maybeSingle()

  if (!profile) notFound()

  const { data: authData } = await admin.auth.admin.listUsers()
  const email = authData?.users?.find((u: { id: string; email?: string }) => u.id === id)?.email ?? "—"

  const { data: grants } = await supabase
    .from("user_permissions")
    .select("permission_key, granted")
    .eq("user_id", id)

  const grantedKeys = (grants ?? [])
    .filter((g) => g.granted)
    .map((g) => g.permission_key)

  return (
    <div className="space-y-6">
      <Link
        href="/users"
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Retour aux utilisateurs
      </Link>

      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          {profile.full_name || "Sans nom"}
        </h1>
        <p className="mt-1 text-muted-foreground">{email}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Fiche utilisateur</CardTitle>
          <CardDescription>Détails du compte et accès.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Nom" value={profile.full_name || "Sans nom"} />
            <Field label="Email" value={email} />
            <Field label="Rôle">
              <Badge variant="primary">
                {ROLE_LABELS[(profile.role ?? "operator") as AppRole]}
              </Badge>
            </Field>
            <Field label="État">
              <Badge variant={profile.is_active ? "success" : "neutral"}>
                {profile.is_active ? "Actif" : "Désactivé"}
              </Badge>
            </Field>
            <Field
              label="Date d’inscription"
              value={new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(
                new Date(profile.created_at)
              )}
            />
          </dl>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Permissions explicites</h2>
            {grantedKeys.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune permission individuelle ; les droits proviennent du rôle.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {grantedKeys.map((key) => (
                  <Badge key={key} variant="outline">
                    {key}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-1 rounded-md border border-border px-3 py-2">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children ?? value}</dd>
    </div>
  )
}
