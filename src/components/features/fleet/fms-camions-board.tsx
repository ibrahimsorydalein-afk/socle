"use client"

import { useCallback, useEffect, useState, useTransition, useActionState } from "react"
import { useRouter } from "next/navigation"
import { Truck, Plus, LoaderCircle, Eye, Pencil, Trash2 } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createFmsCamion, updateFmsCamion, archiveFmsCamion, getFmsCamionsPage } from "@/lib/actions/fms-camions.action"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS, MODAL_POPUP_SM_CLASS } from "@/components/ui/dialog-styles"
import type { ActionResult } from "@/types/actions"

const STATUT_LABELS: Record<string, string> = {
  disponible: "Disponible", affecte_mission: "Affecté", en_mission: "En mission",
  attente_maintenance: "Attente maintenance", en_reparation: "En réparation",
  immobilise_administratif: "Immobilisé admin.", immobilise_technique: "Immobilisé tech.", hors_service: "Hors service",
}

function StatutBadge({ statut }: { statut: string }) {
  const variant = statut === "disponible" ? "success" : statut.startsWith("immobilise") || statut === "hors_service" ? "danger" : "warning"
  return <Badge variant={variant}>{STATUT_LABELS[statut] ?? statut}</Badge>
}

type Row = { id: string; identifiantInterne: string; immatriculation: string; marque: string; modele: string; typeVehicule: string; typeCarburant: string; capaciteReservoir: string; kilometrageActuel: string; statut: string; paysImmatriculation: string; citerne: string; citerneId: string; capaciteCiterne: string; compartimentsCiterne: string }

export function FmsCamionsBoard({ canCreate, statuts, citernes }: { canCreate: boolean; statuts: string[]; citernes?: { id: string; numero: string }[] }) {
  const router = useRouter()
  // Filtrage + pagination CÔTÉ SERVEUR + seul tableau bouge (useTransition), pas reload page.
  const [fQ, setFQ] = useState("")
  const [fStatut, setFStatut] = useState("all")
  const [fType, setFType] = useState("")
  const [applied, setApplied] = useState({ q: "", statut: "all", type: "" })
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize] = useState(10)
  const [data, setData] = useState<{ rows: Row[]; total: number }>({ rows: [], total: 0 })
  const [acting, startActing] = useTransition()

  const load = useCallback((params: { applied: { q: string; statut: string; type: string }; page: number }) => {
    startActing(async () => {
      const res = await getFmsCamionsPage({ q: params.applied.q, statut: params.applied.statut, type: params.applied.type, page: params.page + 1, pageSize })
      setData(res)
    })
  }, [pageSize])

  const [open, setOpen] = useState(false)
  const [viewing, setViewing] = useState<Row | null>(null)
  const [editing, setEditing] = useState<Row | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [editError, setEditError] = useState("")
  const [editPending, startEdit] = useTransition()

  const [createState, createAction, createPending] = useActionState(
    async (prev: ActionResult | undefined, fd: FormData) => {
      const res = await createFmsCamion(prev, fd)
      if (res.ok) {
        setOpen(false)
        router.refresh()
        load({ applied, page: pageIndex })
      }
      return res
    },
    undefined
  )

  useEffect(() => { load({ applied, page: pageIndex }) }, [applied, pageIndex, load])

  const applyFilters = () => { setApplied({ q: fQ, statut: fStatut, type: fType }); setPageIndex(0) }
  const clearFilters = () => { setFQ(""); setFStatut("all"); setFType(""); setApplied({ q: "", statut: "all", type: "" }); setPageIndex(0) }

  const pageCount = Math.max(1, Math.ceil(data.total / pageSize))
  const active = acting

  // À l'édition, la citerne actuelle est déjà montée (exclue des citernes libres côté serveur).
  const citerneOptions = editing?.citerneId
    ? [{ id: editing.citerneId, numero: editing.citerne || "Citerne actuelle" }, ...(citernes ?? []).filter((c) => c.id !== editing.citerneId)]
    : citernes ?? []

  return (
    <div className="space-y-6">
      {canCreate && (
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <span className="sr-only">Actions</span>
          <Button type="button" variant="primary" className="min-h-11 shrink-0" onClick={() => setOpen(true)}><Plus className="size-4" />Nouveau camion</Button>
        </header>
      )}

      {/* Filtres côté serveur, seul tableau bouge, pas reload */}
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <input value={fQ} onChange={(e) => setFQ(e.target.value)} placeholder="Rechercher..." className="h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm" aria-label="Rechercher" />
        <Select value={fStatut} onChange={(e) => setFStatut(e.target.value)} aria-label="Filtrer statut">
          <option value="all">Tous statuts</option>
          {statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}
        </Select>
        <input value={fType} onChange={(e) => setFType(e.target.value)} placeholder="Type véhicule" className="h-11 rounded-md border border-input bg-background px-3 text-sm" aria-label="Type véhicule" />
        <button type="button" onClick={applyFilters} disabled={active} className="inline-flex h-11 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 border border-border">Filtrer</button>
        <button type="button" onClick={clearFilters} className="inline-flex h-11 items-center justify-center rounded-md px-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">Réinitialiser</button>
      </div>

      <div className={`overflow-x-auto rounded-lg border border-border bg-card shadow-sm transition-opacity ${active ? "opacity-60" : "opacity-100"}`}>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead>Camion</TableHead><TableHead>Immatriculation</TableHead><TableHead>Marque / modèle</TableHead><TableHead>Type</TableHead><TableHead>Carburant</TableHead><TableHead>Capacité</TableHead><TableHead>Kilométrage</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.length === 0 ? (
              <TableRow className="hover:bg-transparent"><TableCell colSpan={9} className="h-32 text-center text-muted-foreground">Aucun camion.</TableCell></TableRow>
            ) : data.rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium"><span className="inline-flex items-center gap-2"><Truck className="size-4" />{r.identifiantInterne || "—"}</span></TableCell>
                <TableCell>{r.immatriculation || "—"}</TableCell>
                <TableCell>{[r.marque, r.modele].filter(Boolean).join(" ") || "—"}</TableCell>
                <TableCell>{r.typeVehicule || "—"}</TableCell>
                <TableCell>{r.typeCarburant || "—"}</TableCell>
                <TableCell>{r.capaciteReservoir || "—"}</TableCell>
                <TableCell>{r.kilometrageActuel || "0"}</TableCell>
                <TableCell><StatutBadge statut={r.statut} /></TableCell>
                <TableCell className="text-right"><div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" title="Voir" aria-label={`Voir ${r.identifiantInterne}`} onClick={() => setViewing(r)}><Eye className="size-4" /></Button>
                  <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${r.identifiantInterne}`} disabled={active} onClick={() => { setEditError(""); setEditing(r) }}><Pencil className="size-4" /></Button>
                  <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${r.identifiantInterne}`} disabled={active} onClick={() => setDeleting(r)}><Trash2 className="size-4" /></Button>
                </div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-end gap-2 border-t border-border px-4 py-3 text-sm text-muted-foreground">
          <span>Page {pageIndex + 1} / {pageCount} · {data.total}</span>
        </div>
      </div>

      {/* create modal */}
      {open && canCreate && (
        <Dialog.Root open={true} onOpenChange={setOpen}>
          <Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
            <Dialog.Title className="text-lg font-semibold">Nouveau camion</Dialog.Title>
            <form action={createAction} className="mt-5 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input name="identifiantInterne" placeholder="Identifiant interne" /><Input name="immatriculation" placeholder="Immatriculation" />
                <Input name="numeroChassis" placeholder="N° châssis" /><Input name="marque" placeholder="Marque" /><Input name="modele" placeholder="Modèle" />
                <Input name="anneeFabrication" type="number" placeholder="Année" /><Input name="typeVehicule" placeholder="Type véhicule" />
                <Select name="typeCarburant" defaultValue="" aria-label="Type de carburant">
                  <option value="">Carburant…</option><option value="diesel">Diesel/Gasoil</option><option value="essence">Essence</option><option value="gpl">GPL</option><option value="gnv">GNV</option><option value="electrique">Électrique</option><option value="hybride">Hybride</option>
                </Select>
                <Input name="capaciteReservoir" type="number" step="0.01" placeholder="Capacité réservoir carburant" /><Input name="kilometrageActuel" type="number" step="0.01" placeholder="Kilométrage" />
                <Input name="paysImmatriculation" placeholder="Pays immatriculation" />
                <Select name="fmsCiterneId" defaultValue="" aria-label="Citerne associée">
                  <option value="">Aucune citerne</option>{(citernes ?? []).map((c) => <option key={c.id} value={c.id}>{c.numero || c.id}</option>)}
                </Select>
                <Select name="statut" defaultValue="disponible" aria-label="Statut">{statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}</Select>
              </div>
              {createState && !createState.ok && <Alert variant="error">{createState.error}</Alert>}
              <div className="flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setOpen(false)}>Annuler</Button><Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={createPending}>{createPending && <LoaderCircle className="size-4 animate-spin" />}Créer</Button></div>
            </form>
          </Dialog.Popup></Dialog.Portal>
        </Dialog.Root>
      )}

      {/* edit modal */}
      {editing && (
        <Dialog.Root open={true} onOpenChange={() => setEditing(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Modifier {editing.identifiantInterne || "camion"}</Dialog.Title>
          <form action={(fd) => {
            setEditError("")
            startEdit(async () => {
              const res = await updateFmsCamion(editing.id, fd)
              if (!res.ok) return setEditError(res.error)
              setEditing(null)
              router.refresh()
              await load({ applied, page: pageIndex })
            })
          }} className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2"><Input name="identifiantInterne" defaultValue={editing.identifiantInterne} /><Input name="immatriculation" defaultValue={editing.immatriculation} /><Input name="marque" defaultValue={editing.marque} /><Input name="modele" defaultValue={editing.modele} /><Input name="kilometrageActuel" type="number" step="0.01" defaultValue={editing.kilometrageActuel} /><Select name="fmsCiterneId" defaultValue={editing.citerneId} aria-label="Citerne associée"><option value="">Aucune citerne</option>{citerneOptions.map((c) => <option key={c.id} value={c.id}>{c.numero || c.id}</option>)}</Select><Select name="statut" defaultValue={editing.statut} aria-label="Statut">{statuts.map((s) => <option key={s} value={s}>{STATUT_LABELS[s] ?? s}</option>)}</Select></div>
            {editError && <Alert variant="error">{editError}</Alert>}
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setEditing(null)}>Annuler</Button><Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={editPending}>{editPending && <LoaderCircle className="size-4 animate-spin" />}Enregistrer</Button></div>
          </form>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}

      {/* delete confirm modal */}
      {deleting && (
        <Dialog.Root open={true} onOpenChange={() => setDeleting(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_SM_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Supprimer ce camion ?</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">{deleting.identifiantInterne || "Ce camion"} sera archivé. Action traçée.</Dialog.Description>
          <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setDeleting(null)}>Annuler</Button><Button type="button" variant="destructive" size="sm" className="min-h-11" disabled={active} onClick={() => startActing(async () => { await archiveFmsCamion(deleting.id); setDeleting(null); await load({ applied, page: pageIndex }) })}>{active && <LoaderCircle className="size-4 animate-spin" />}Supprimer</Button></div>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}

      {/* viewing modal */}
      {viewing && (
        <Dialog.Root open={true} onOpenChange={() => setViewing(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
          <div className="flex items-start gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Truck className="size-5" /></span><div className="min-w-0 flex-1"><Dialog.Title className="truncate text-lg font-semibold">{viewing.identifiantInterne || "Camion"}</Dialog.Title><p className="truncate text-sm text-muted-foreground">{[viewing.marque, viewing.modele].filter(Boolean).join(" ") || "—"}</p></div><StatutBadge statut={viewing.statut} /></div>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2"><D label="Immatriculation" v={viewing.immatriculation} /><D label="Type" v={viewing.typeVehicule} /><D label="Carburant" v={viewing.typeCarburant} /><D label="Capacité réservoir" v={viewing.capaciteReservoir} /><D label="Citerne" v={viewing.citerne} /><D label="Capacité citerne" v={viewing.capaciteCiterne} /><D label="Compartiments citerne" v={viewing.compartimentsCiterne} /><D label="Kilométrage" v={viewing.kilometrageActuel} /><D label="Pays immatriculation" v={viewing.paysImmatriculation} /></dl>
          <div className="mt-5 flex justify-end"><Button variant="secondary" size="sm" className="min-h-11" onClick={() => setViewing(null)}>Fermer</Button></div>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}
    </div>
  )
}

function D({ label, v }: { label: string; v?: string }) {
  return <div className="space-y-1 rounded-md border border-border px-3 py-2"><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="truncate text-sm">{v || "—"}</dd></div>
}
