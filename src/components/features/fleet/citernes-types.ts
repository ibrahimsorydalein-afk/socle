export type CamionOption = { id: string; label: string }

export type AffectationHistoryRow = {
  id: string
  camion: string
  dateDebut: string
  dateFin: string | null
  motif: string
}

export type CiterneRow = {
  id: string
  numero: string
  numeroSerie: string
  statut: string
  capaciteTotale: string
  nombreCompartiments: string
  equipements: string
  conformite: string
  paysImmatriculation: string
  dateMiseEnService: string
  camion: string
  camionId: string
}
