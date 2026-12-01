import { redirect } from "next/navigation"
import { Blocks, ScrollText, ShieldCheck } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { LoginForm } from "@/components/features/auth/login-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser } from "@/lib/auth/session"
import { isSupabaseConfigured } from "@/lib/supabase/config"

type PageProps = {
  searchParams: Promise<{ next?: string }>
}

const FEATURES: { icon: LucideIcon; label: string }[] = [
  { icon: Blocks, label: "Des modules A / B / C" },
  { icon: ShieldCheck, label: "Des rôles et permissions" },
  { icon: ScrollText, label: "Une traçabilité des actions" },
]

export default async function LoginPage({ searchParams }: PageProps) {
  const { next } = await searchParams

  if (isSupabaseConfigured()) {
    const user = await getCurrentUser()
    if (user) redirect("/dashboard")
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="grid w-full max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="hidden space-y-6 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Blocks className="size-3.5" aria-hidden />
            Plateforme modulaire
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-balance">
            Digitalisez vos procédures, une brique à la fois.
          </h1>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            Documents, validations, registres et audit sur un socle commun. Vos données restent
            isolées, chaque action importante laisse une trace.
          </p>
          <ul className="space-y-3">
            {FEATURES.map((feature) => (
              <li
                key={feature.label}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-sm"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <feature.icon className="size-4" aria-hidden />
                </span>
                <span className="text-sm font-medium">{feature.label}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            Accès sécurisé — authentification requise
          </div>
        </section>

        <div className="space-y-6">
          <div className="text-center lg:hidden">
            <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-sm">
              S
            </div>
            <p className="text-lg font-semibold">Socle</p>
            <p className="mt-1 text-sm text-muted-foreground">Votre espace de travail</p>
          </div>

          <Card className="w-full shadow-lg shadow-primary/5">
            <CardHeader className="gap-2 pb-4">
              <CardTitle className="text-2xl">Connexion</CardTitle>
              <CardDescription>Accédez à votre espace Socle.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm next={next} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
