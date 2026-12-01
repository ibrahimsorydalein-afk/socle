import { LoaderCircle } from "lucide-react"

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center"
    >
      <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden />
      <div className="space-y-1">
        <p className="font-medium">Chargement de votre espace</p>
        <p className="text-sm leading-6 text-muted-foreground">
          Un instant, nous préparons vos données.
        </p>
      </div>
      <span className="sr-only">Chargement en cours</span>
    </div>
  )
}
