"use client"

import Link from "next/link"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-5 rounded-xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <RotateCcw className="size-5" aria-hidden />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-balance">Cette page n’a pas pu s’afficher</h1>
          <p className="text-sm leading-6 text-muted-foreground text-pretty">
            Une erreur temporaire est survenue. Vos données n’ont pas été modifiées. Réessayez dans
            un instant.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button type="button" onClick={reset} className="min-h-11">
            <RotateCcw className="size-4" aria-hidden />
            Réessayer
          </Button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Retour au tableau de bord
          </Link>
        </div>

        <p className="text-xs leading-5 text-muted-foreground">
          Si le problème persiste, contactez votre administrateur.
        </p>
      </div>
    </main>
  )
}
