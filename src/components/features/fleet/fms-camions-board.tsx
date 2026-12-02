"use client"

import { useState } from "react"
import { useActionState } from "react"
import { Truck, Plus, LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createFmsCamion } from "@/lib/actions/fms-camions.action"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS } from "@/components/ui/dialog-styles"
import type { FmsCamionRow } from "@/app/(dashboard)/fleet/page"

const STATUT_LABELS: Record<string, string> = {
  disponible: "Disponible",
  affecte_mission: "Affecté",
  en_mission: "En mission",
  attente_maintenance: "Attente maintenance",
  en_reparation: "En réparation",
  immobilise_administratif: "Immobilisé admin.",
  immobilise_technique: "Immobilisé tech.",
  hors_service: "Hors service",
}

function StatutBadge({ statut }: { statut: string }) {
  const variant = statut === "disponible" ? "success" : statut.startsWith("immobilise") || statut === "hors_service" ? "danger" : "warning"
  return <Badge variant={variant}>{STATUT_LABELS[statut] ?? statut}</Badge>
}

export function FmsCamionsBoard({ rows, canCreate, statuts }: { rows: FmsCamionRow[]; canCreate: boolean; statuts: string[] }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useActionState(createFmsCamion, undefined)

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button variant="primary" className="min-h-11" onClick={() => setOpen(true)}><Plus className="size-4" />Nouveau camion</Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead>Camion</TableHead><TableHead>Immatriculation</TableHead><TableHead>Marque / modèle</TableHead>
              <TableHead>Type</TableHead><TableHead>Carburant</TableHead><TableHead>Capacité</TableHead>
              <TableHead>Kilométrage</TableHead><TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent"><TableCell colSpan={8} className="h-32 text-center text-muted-foreground">Aucun camion.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium"><span className="inline-flex items-center gap-2"><Truck className="size-4" />{r.identifiantInterne || "—"}</span></TableCell>
                <TableCell>{r.immatriculation || "—"}</TableCell>
                <TableCell>{[r.marque, r.modele].filter(Boolean).join(" ") || "—"}</TableCell>
                <TableCell>{r.typeVehicule || "—"}</TableCell>
                <TableCell>{r.typeCarburant || "—"}</TableCell>
                <TableCell>{r.capaciteReservoir || "—"}</TableCell>
                <TableCell>{r.kilometrageActuel || "0"}</TableCell>
                <TableCell><StatutBadge statut={r.statut} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {open && canCreate && (
        <Dialog.Root open={true} onOpenChange={setOpen}>
          <Dialog.Portal>
            <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
            <Dialog.Popup className={MODAL_POPUP_CLASS}>
              <Dialog.Title className="text-lg font-semibold">Nouveau camion</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">Nouveau camion.</Dialog.Description>
              <form action={formAction} className="mt-5 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input name="identifiantInterne" placeholder="Identifiant interne" />
                  <Input name="immatriculation" placeholder="Immatriculation" />
                  <Input name="numeroChassis" placeholder="N° châssis" />
                  <Input name="marque" placeholder="Marque" />
                  <Input name="modele" placeholder="Modèle" />
                  <Input name="anneeFabrication" type="number" placeholder="Année fabrication" />
                  <Input name="typeVehicule" placeholder="Type véhicule" />
                  <select name="typeCarburant" defaultValue="" className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Type de carburant du véhicule">
                    <option value="">Type de carburant…</option>
                    <option value="diesel">Diesel / Gasoil</option>
                    <option value="essence">Essence</option>
                    <option value="gpl">GPL</option>
                    <option value="gnv">GNV</option>
                    <option value="electrique">Électrique</option>
                    <option value="hybride">Hybride</option>
                  </select>
                  <Input name="capaciteReservoir" type="number" step="0.01" placeholder="Capacité réservoir carburant" />
                  <Input name="kilometrageActuel" type="number" step="0.01" placeholder="Kilométrage actuel" />
                  <Input name="paysImmatriculation" placeholder="Pays immatriculation" />
                  <select name="statut" defaultValue="disponible" className="h-11 rounded-md border border-input bg-background px-3 text-sm">
                    {statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}
                  </select>
                </div>
                {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setOpen(false)}>Annuler</Button>
                  <Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>{pending && <LoaderCircle className="size-4 animate-spin" />}Créer</Button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  )
}
