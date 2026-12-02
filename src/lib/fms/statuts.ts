export const FMS_CAMION_STATUTS = [
  "disponible",
  "affecte_mission",
  "en_mission",
  "attente_maintenance",
  "en_reparation",
  "immobilise_administratif",
  "immobilise_technique",
  "hors_service",
] as const

export type FmsCamionStatut = (typeof FMS_CAMION_STATUTS)[number]

/**
 * Camions « actifs » : opérationnels, donc éligibles à une affectation de citerne.
 * Exclut l'attente maintenance, la réparation, les immobilisations et le hors service.
 */
export const FMS_CAMION_STATUTS_ACTIFS = [
  "disponible",
  "affecte_mission",
  "en_mission",
] as const

export type FmsCamionStatutActif = (typeof FMS_CAMION_STATUTS_ACTIFS)[number]

export function isFmsCamionActif(statut: string | null | undefined): statut is FmsCamionStatutActif {
  return statut != null && (FMS_CAMION_STATUTS_ACTIFS as readonly string[]).includes(statut)
}

/** Équipements que l'on peut cocher sur une citerne. Liste métier de base, non réglementaire. */
export const FMS_CITERNE_EQUIPEMENTS = [
  "Extincteur",
  "Kit anti-pollution",
  "Triangle de signalisation",
  "Gilet haute visibilité",
  "Cales de roue",
  "Vannes",
  "Jauge de niveau",
  "Mise à la terre",
  "Détecteur de gaz",
  "Pompe de dépotage",
  "Flexible de dépotage",
  "Scellés",
  "Éclairage",
] as const

export type FmsCiterneEquipement = (typeof FMS_CITERNE_EQUIPEMENTS)[number]

/** Valeurs possibles du champ Conformité (stockées telles quelles en base). */
export const FMS_CITERNE_CONFORMITES = [
  "Conforme",
  "Non conforme",
  "À vérifier",
] as const

export type FmsCiterneConformite = (typeof FMS_CITERNE_CONFORMITES)[number]

export const FMS_CITERNE_STATUTS = [
  "disponible",
  "montee",
  "en_maintenance",
  "immobilisee",
  "hors_service",
] as const

export type FmsCiterneStatut = (typeof FMS_CITERNE_STATUTS)[number]

export const FMS_CITERNE_STATUT_LABELS: Record<FmsCiterneStatut, string> = {
  disponible: "Disponible",
  montee: "Montée",
  en_maintenance: "En maintenance",
  immobilisee: "Immobilisée",
  hors_service: "Hors service",
}
