import { Badge } from "@/components/ui/badge"
import { FMS_CITERNE_STATUTS, FMS_CITERNE_STATUT_LABELS, type FmsCiterneStatut } from "@/lib/fms/statuts"

/** Statuts qu'un utilisateur peut choisir à la main. « Montée » est piloté par l'affectation. */
export const MANUAL_STATUTS = FMS_CITERNE_STATUTS.filter((s) => s !== "montee")

export function StatutBadge({ statut }: { statut: string }) {
  const variant =
    statut === "disponible"
      ? "success"
      : statut === "montee"
        ? "primary"
        : statut === "en_maintenance"
          ? "warning"
          : "danger"
  const label = FMS_CITERNE_STATUT_LABELS[statut as FmsCiterneStatut] ?? statut
  return <Badge variant={variant}>{label}</Badge>
}

export function ConformiteBadge({ valeur }: { valeur: string }) {
  const variant =
    valeur === "Conforme"
      ? "success"
      : valeur === "Non conforme"
        ? "danger"
        : valeur === "À vérifier"
          ? "warning"
          : "neutral"
  return <Badge variant={variant}>{valeur || "Non renseignée"}</Badge>
}

export function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
}

export function formatDateTime(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}
