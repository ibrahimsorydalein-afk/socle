"use client"

import { useCallback, useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Plus, Pencil, Eye, Trash2, Link2, Trailer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  createFmsCiterne,
  updateFmsCiterne,
  deleteFmsCiterne,
  affecterFmsCiterne,
  getFmsCiternesPage,
} from "@/lib/actions/fms-camions.action"
import { FMS_CITERNE_STATUTS, FMS_CITERNE_STATUT_LABELS } from "@/lib/fms/statuts"
import { ConformiteBadge, StatutBadge } from "./citernes-shared"
import {
  CiterneAffectDialog,
  CiterneCreateDialog,
  CiterneDeleteDialog,
  CiterneEditDialog,
  CiterneViewDialog,
} from "./citernes-dialogs"
import type { AffectationHistoryRow, CamionOption, CiterneRow } from "./citernes-types"

export type { AffectationHistoryRow, CamionOption, CiterneRow }

export function CiternesBoard({
  camionsLibres,
  historyByCiterne,
  canCreate,
  canUpdate,
  canDelete,
  canAffect,
}: {
  camionsLibres: CamionOption[]
  historyByCiterne: Record<string, AffectationHistoryRow[]>
  canCreate: boolean
  canUpdate: boolean
  canDelete: boolean
  canAffect: boolean
}) {
  const router = useRouter()

  // Filtrage + pagination côté serveur : seul le tableau se rafraîchit.
  const [fQ, setFQ] = useState("")
  const [fStatut, setFStatut] = useState("all")
  const [applied, setApplied] = useState({ q: "", statut: "all" })
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize] = useState(10)
  const [data, setData] = useState<{ rows: CiterneRow[]; total: number }>({ rows: [], total: 0 })
  const [acting, startActing] = useTransition()

  const [pending, startPending] = useTransition()
  const [formError, setFormError] = useState("")

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<CiterneRow | null>(null)
  const [viewing, setViewing] = useState<CiterneRow | null>(null)
  const [deleting, setDeleting] = useState<CiterneRow | null>(null)

  const [affecting, setAffecting] = useState<CiterneRow | null>(null)
  const [affectCamion, setAffectCamion] = useState("")
  const [affectMotif, setAffectMotif] = useState("")
  const [affectError, setAffectError] = useState("")

  const load = useCallback(
    async (params: { applied: { q: string; statut: string }; page: number }) => {
      const res = await getFmsCiternesPage({
        q: params.applied.q,
        statut: params.applied.statut,
        page: params.page + 1,
        pageSize,
      })
      setData(res)
    },
    [pageSize]
  )

  useEffect(() => {
    startActing(async () => {
      await load({ applied, page: pageIndex })
    })
  }, [applied, pageIndex, load])

  const applyFilters = () => {
    setApplied({ q: fQ, statut: fStatut })
    setPageIndex(0)
  }
  const clearFilters = () => {
    setFQ("")
    setFStatut("all")
    setApplied({ q: "", statut: "all" })
    setPageIndex(0)
  }

  const pageCount = Math.max(1, Math.ceil(data.total / pageSize))

  const submitCreate = (fd: FormData) => {
    setFormError("")
    startPending(async () => {
      const res = await createFmsCiterne(fd)
      if (!res.ok) return setFormError(res.error)
      setCreating(false)
      router.refresh()
      await load({ applied, page: pageIndex })
    })
  }

  const submitEdit = (fd: FormData) => {
    if (!editing) return
    setFormError("")
    startPending(async () => {
      const res = await updateFmsCiterne(editing.id, fd)
      if (!res.ok) return setFormError(res.error)
      setEditing(null)
      router.refresh()
      await load({ applied, page: pageIndex })
    })
  }

  const submitDelete = () => {
    if (!deleting) return
    setFormError("")
    startPending(async () => {
      const res = await deleteFmsCiterne(deleting.id)
      if (!res.ok) return setFormError(res.error)
      setDeleting(null)
      router.refresh()
      await load({ applied, page: pageIndex })
    })
  }

  const openAffect = (row: CiterneRow) => {
    setAffectError("")
    // Le camion actuel est occupé : il n'est jamais proposé. On part d'une sélection vide.
    setAffectCamion("")
    setAffectMotif("")
    setAffecting(row)
  }

  const submitAffect = (detach: boolean) => {
    if (!affecting) return
    setAffectError("")
    if (!detach && !affectCamion) {
      setAffectError("Sélectionnez un camion.")
      return
    }
    startPending(async () => {
      const res = await affecterFmsCiterne(
        detach
          ? { camionId: affecting.camionId, citerneId: null, motif: affectMotif }
          : { camionId: affectCamion, citerneId: affecting.id, motif: affectMotif }
      )
      if (!res.ok) return setAffectError(res.error)
      setAffecting(null)
      router.refresh()
      await load({ applied, page: pageIndex })
    })
  }

  const openEdit = (row: CiterneRow) => {
    setFormError("")
    setEditing(row)
  }
  const openDelete = (row: CiterneRow) => {
    setFormError("")
    setDeleting(row)
  }

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button type="button" variant="primary" className="min-h-11" onClick={() => { setFormError(""); setCreating(true) }}>
            <Plus className="size-4" />Nouvelle citerne
          </Button>
        </div>
      )}

      {/* Filtres côté serveur, seul le tableau bouge */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          value={fQ}
          onChange={(e) => setFQ(e.target.value)}
          placeholder="Rechercher un n° de citerne ou de série..."
          className="h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm"
          aria-label="Rechercher une citerne"
        />
        <Select
          value={fStatut}
          onChange={(e) => setFStatut(e.target.value)}
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous statuts</option>
          {FMS_CITERNE_STATUTS.map((s) => (
            <option key={s} value={s}>{FMS_CITERNE_STATUT_LABELS[s]}</option>
          ))}
        </Select>
        <button
          type="button"
          onClick={applyFilters}
          disabled={acting}
          className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
        >
          Filtrer
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex h-11 items-center justify-center rounded-md px-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          Réinitialiser
        </button>
      </div>

      <div className={`overflow-x-auto rounded-lg border border-border bg-card shadow-sm transition-opacity ${acting ? "opacity-60" : "opacity-100"}`}>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead>N° citerne</TableHead>
              <TableHead>N° série</TableHead>
              <TableHead>Capacité</TableHead>
              <TableHead>Compartiments</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Camion</TableHead>
              <TableHead>Conformité</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">Aucune citerne.</TableCell>
              </TableRow>
            ) : data.rows.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">
                  <span className="inline-flex items-center gap-2"><Trailer className="size-4" />{c.numero || "—"}</span>
                </TableCell>
                <TableCell>{c.numeroSerie || "—"}</TableCell>
                <TableCell>{c.capaciteTotale || "—"}</TableCell>
                <TableCell>{c.nombreCompartiments || "—"}</TableCell>
                <TableCell><StatutBadge statut={c.statut} /></TableCell>
                <TableCell className="text-muted-foreground">{c.camion || "—"}</TableCell>
                <TableCell>
                  <ConformiteBadge valeur={c.conformite} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" title="Voir" aria-label={`Voir ${c.numero}`} onClick={() => setViewing(c)}>
                      <Eye className="size-4" />
                    </Button>
                    {canAffect && (
                      <Button variant="ghost" size="icon" title="Affecter à un camion" aria-label={`Affecter ${c.numero} à un camion`} disabled={acting} onClick={() => openAffect(c)}>
                        <Link2 className="size-4" />
                      </Button>
                    )}
                    {canUpdate && (
                      <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${c.numero}`} disabled={acting} onClick={() => openEdit(c)}>
                        <Pencil className="size-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${c.numero}`} disabled={acting} onClick={() => openDelete(c)}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-col gap-2 border-t border-border px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Page {pageIndex + 1} / {pageCount} · {data.total} citerne{data.total > 1 ? "s" : ""}</span>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" disabled={acting || pageIndex === 0} onClick={() => setPageIndex((p) => Math.max(0, p - 1))}>
              Précédent
            </Button>
            <Button type="button" variant="secondary" size="sm" disabled={acting || pageIndex + 1 >= pageCount} onClick={() => setPageIndex((p) => p + 1)}>
              Suivant
            </Button>
          </div>
        </div>
      </div>

      <CiterneCreateDialog
        open={creating}
        canCreate={canCreate}
        error={formError}
        pending={pending}
        onSubmit={submitCreate}
        onClose={() => setCreating(false)}
      />

      <CiterneEditDialog
        editing={editing}
        canUpdate={canUpdate}
        error={formError}
        pending={pending}
        onSubmit={submitEdit}
        onClose={() => setEditing(null)}
      />

      <CiterneViewDialog
        viewing={viewing}
        history={viewing ? historyByCiterne[viewing.id] ?? [] : []}
        canAffect={canAffect}
        onClose={() => setViewing(null)}
        onAffect={(row) => { setViewing(null); openAffect(row) }}
      />

      <CiterneAffectDialog
        affecting={affecting}
        camionsLibres={camionsLibres}
        camionId={affectCamion}
        motif={affectMotif}
        error={affectError}
        pending={pending}
        onChangeCamion={setAffectCamion}
        onChangeMotif={setAffectMotif}
        onClose={() => setAffecting(null)}
        onAffect={() => submitAffect(false)}
        onDetach={() => submitAffect(true)}
      />

      <CiterneDeleteDialog
        deleting={deleting}
        error={formError}
        pending={pending}
        onClose={() => setDeleting(null)}
        onConfirm={submitDelete}
      />

      {acting && <span className="sr-only" role="status">Chargement…</span>}
    </div>
  )
}
