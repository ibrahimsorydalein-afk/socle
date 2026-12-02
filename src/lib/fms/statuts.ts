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
