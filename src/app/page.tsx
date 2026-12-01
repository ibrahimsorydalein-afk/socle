import Link from "next/link"
import { ArrowRight, Layers3, ShieldCheck } from "lucide-react"

import { isSupabaseConfigured } from "@/lib/supabase/config"

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-2xl space-y-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground shadow-sm">
          S
        </div>
        <div className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Socle</h1>
          <p className="mx-auto max-w-xl text-base leading-7 text-muted-foreground">
            Plateforme modulaire de digitalisation des entreprises. Une base commune, des modules
            activables, des données isolées et des actions traçables.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Accéder à mon espace
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Layers3 className="size-4 text-primary" aria-hidden />
            Modules A / B / C
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            Accès sécurisé
          </span>
          <span>
            {isSupabaseConfigured() ? "Supabase connecté" : "Supabase à configurer"}
          </span>
        </div>
      </div>
    </main>
  )
}
