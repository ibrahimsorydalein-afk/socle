import Link from "next/link"
import { ArrowRight, Boxes, CircleCheck, Clock3, Layers3, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { canViewAudit } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Tableau de bord — Socle" }

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value))
}

export default async function DashboardPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const [{ data: settings }, { data: flags }, { data: audits }] = await Promise.all([
    supabase.from("instance_settings").select("instance_name, locale").eq("id", 1).maybeSingle(),
    supabase.from("module_flags").select("key, enabled").order("key"),
    supabase
      .from("audit_events")
      .select("id, action, resource_type, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const enabledCount = flags?.filter((flag) => flag.enabled).length ?? 0
  const canReadAudit = canViewAudit(user.role)

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Espace connecté</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Bonjour {user.fullName || user.email.split("@")[0]}
        </h1>
        <p className="text-muted-foreground">
          {settings?.instance_name ?? "Socle"} — vue d’ensemble de votre instance.
        </p>
      </header>

      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Instance</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Boxes className="size-4" aria-hidden />
              </span>
              {settings?.instance_name ?? "Socle"}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">Configuration de cette instance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Modules actifs</CardDescription>
            <CardTitle className="text-xl">{enabledCount}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">sur {flags?.length ?? 0} modules disponibles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Sécurité</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span className="flex size-8 items-center justify-center rounded-md bg-success/10 text-success">
                <ShieldCheck className="size-4" aria-hidden />
              </span>
              Active
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">Session vérifiée côté serveur</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Langue</CardDescription>
            <CardTitle className="text-xl">{settings?.locale ?? "fr-GN"}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">Locale de l’instance</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>État des modules</CardTitle>
            <CardDescription>
              Aucun module n’est activé tant qu’un cas réel n’a pas été validé.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(flags ?? []).map((flag) => (
              <div
                key={flag.key}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Layers3 className="size-4 text-muted-foreground" aria-hidden />
                  <span className="font-medium">{flag.key}</span>
                </div>
                <Badge variant={flag.enabled ? "success" : "neutral"}>
                  {flag.enabled ? "Actif" : "Inactif"}
                </Badge>
              </div>
            ))}
            {(flags ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun module configuré.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>Dernières actions tracées.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!canReadAudit && (
              <p className="text-sm text-muted-foreground">
                Historique réservé aux administrateurs.
              </p>
            )}
            {canReadAudit && (audits ?? []).length === 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CircleCheck className="size-4" aria-hidden />
                Aucune action enregistrée.
              </div>
            )}
            {canReadAudit &&
              audits?.map((audit) => (
                <div key={audit.id} className="flex items-start gap-3 text-sm">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{audit.action}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {audit.resource_type} · {formatDate(audit.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            {canReadAudit && (
              <Link
                href="/audit"
                className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Voir l’audit <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
