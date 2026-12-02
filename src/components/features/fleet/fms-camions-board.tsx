"use client"

import { useState } from "react"
import { useActionState } from "react"
import { Truck, Plus, LoaderCircle, Eye, Pencil, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { Dialog } from "@base-ui/react/dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createFmsCamion, updateFmsCamion, archiveFmsCamion } from "@/lib/actions/fms-camions.action"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS, MODAL_POPUP_SM_CLASS } from "@/components/ui/dialog-styles"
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

export function FmsCamionsBoard({ rows, canCreate, statuts, filters }: { rows: FmsCamionRow[]; canCreate: boolean; statuts: string[]; filters: { q: string; statut: string; pays: string; type: string } }) {
  const [open, setOpen] = useState(false)
  const [viewing, setViewing] = useState<FmsCamionRow | null>(null)
  const [editing, setEditing] = useState<FmsCamionRow | null>(null)
  const [deleting, setDeleting] = useState<FmsCamionRow | null>(null)
  const [state, formAction, pending] = useActionState(createFmsCamion, undefined)
  const router = useRouter()
  const [acting, startActing] = useTransition()

  return (
    <div className="space-y-4">
      {/* Toolbar : filtres côté serveur + action */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form method="get" className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <input name="q" defaultValue={filters.q} placeholder="Rechercher..." className="h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm" aria-label="Rechercher" />
          <select name="statut" defaultValue={filters.statut} className="h-11 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filtrer statut">
            <option value="all">Tous statuts</option>
            {statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}
          </select>
          <input name="pays" defaultValue={filters.pays} placeholder="Pays immatriculation" className="h-11 rounded-md border border-input bg-background px-3 text-sm" aria-label="Pays immatriculation" />
          <input name="type" defaultValue={filters.type} placeholder="Type véhicule" className="h-11 rounded-md border border-input bg-background px-3 text-sm" aria-label="Type véhicule" />
          <button type="submit" className="inline-flex h-11 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 border border-border">Filtrer</button>
          <a href="/fleet" className="inline-flex h-11 items-center justify-center rounded-md px-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">Réinitialiser</a>
        </form>
        {canCreate && (
          <Button type="button" variant="primary" className="min-h-11 shrink-0" onClick={() => setOpen(true)}><Plus className="size-4" />Nouveau camion</Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead>Camion</TableHead><TableHead>Immatriculation</TableHead><TableHead>Marque / modèle</TableHead>
              <TableHead>Type</TableHead><TableHead>Carburant</TableHead><TableHead>Capacité</TableHead>
              <TableHead>Kilométrage</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent"><TableCell colSpan={9} className="h-32 text-center text-muted-foreground">Aucun camion.</TableCell></TableRow>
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
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" title="Voir" aria-label={`Voir ${r.identifiantInterne}`} onClick={() => setViewing(r)}><Eye className="size-4" /></Button>
                    <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${r.identifiantInterne}`} disabled={acting} onClick={() => setEditing(r)}><Pencil className="size-4" /></Button>
                    <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${r.identifiantInterne}`} disabled={acting} onClick={() => setDeleting(r)}><Trash2 className="size-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editing && (
        <Dialog.Root open={true} onOpenChange={() => setEditing(null)}>
          <Dialog.Portal>
            <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
            <Dialog.Popup className={MODAL_POPUP_CLASS}>
              <Dialog.Title className="text-lg font-semibold">Modifier {editing.identifiantInterne || "camion"}</Dialog.Title>
              <form action={async (fd) => { await updateFmsCamion(editing.id, fd); setEditing(null); router.refresh() }} className="mt-5 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input name="identifiantInterne" defaultValue={editing.identifiantInterne} placeholder="Identifiant interne" />
                  <Input name="immatriculation" defaultValue={editing.immatriculation} placeholder="Immatriculation" />
                  <Input name="marque" defaultValue={editing.marque} placeholder="Marque" />
                  <Input name="modele" defaultValue={editing.modele} placeholder="Modèle" />
                  <Input name="kilometrageActuel" type="number" step="0.01" defaultValue={editing.kilometrageActuel} placeholder="Kilométrage" />
                  <select name="statut" defaultValue={editing.statut} className="h-11 rounded-md border border-input bg-background px-3 text-sm">
                    {statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setEditing(null)}>Annuler</Button>
                  <Button type="submit" variant="primary" size="sm" className="min-h-11">Enregistrer</Button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}

      {deleting && (
        <Dialog.Root open={true} onOpenChange={() => setDeleting(null)}>
          <Dialog.Portal>
            <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
            <Dialog.Popup className={MODAL_POPUP_SM_CLASS}>
              <Dialog.Title className="text-lg font-semibold">Supprimer ce camion ?</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {deleting.identifiantInterne || "Ce camion"} sera archivé (retiré de la liste). Action traçée. Irréversible depuis l’interface.
              </Dialog.Description>
              <div className="mt-5 flex justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setDeleting(null)}>Annuler</Button>
                <Button type="button" variant="destructive" size="sm" className="min-h-11" disabled={acting} onClick={() => startActing(async () => { await archiveFmsCamion(deleting.id); setDeleting(null); router.refresh() })}>
                  {acting && <LoaderCircle className="size-4 animate-spin" />}Supprimer
                </Button>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}

      {viewing && (
        <Dialog.Root open={true} onOpenChange={() => setViewing(null)}>
          <Dialog.Portal>
            <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
            <Dialog.Popup className={MODAL_POPUP_CLASS}>
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Truck className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="truncate text-lg font-semibold">{viewing.identifiantInterne || "Camion"}</Dialog.Title>
                  <p className="truncate text-sm text-muted-foreground">{[viewing.marque, viewing.modele].filter(Boolean).join(" ") || "—"}</p>
                </div>
                <StatutBadge statut={viewing.statut} />
              </div>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <D label="Immatriculation" v={viewing.immatriculation} />
                <D label="Marque / modèle" v={[viewing.marque, viewing.modele].filter(Boolean).join(" ")} />
                <D label="Type" v={viewing.typeVehicule} />
                <D label="Carburant" v={viewing.typeCarburant} />
                <D label="Capacité réservoir" v={viewing.capaciteReservoir} />
                <D label="Capacité citerne" v={viewing.citerne} />
                <D label="Kilométrage" v={viewing.kilometrageActuel} />
                <D label="Pays immatriculation" v={viewing.paysImmatriculation} />
                <D label="Statut"><StatutBadge statut={viewing.statut} /></D>
              </dl>
              <div className="mt-5 flex justify-end"><Button variant="secondary" size="sm" className="min-h-11" onClick={() => setViewing(null)}>Fermer</Button></div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}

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

function D({ label, v, children }: { label: string; v?: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-1 rounded-md border border-border px-3 py-2">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm">{children ?? (v || "—")}</dd>
    </div>
  )
}
