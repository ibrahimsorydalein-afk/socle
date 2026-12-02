"use client"

import { useState, useTransition } from "react"
import { Plus, Pencil, Eye, Trash2 } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { createFmsCiterne, updateFmsCiterne, deleteFmsCiterne } from "@/lib/actions/fms-camions.action"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS, MODAL_POPUP_SM_CLASS } from "@/components/ui/dialog-styles"

export type CiterneRow = { id: string; numero: string; capaciteTotale: string; nombreCompartiments: string; equipements: string; conformite: string; camion: string }

export function CiternesBoard({ rows, canCreate, canUpdate, canDelete }: { rows: CiterneRow[]; canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<CiterneRow | null>(null)
  const [viewing, setViewing] = useState<CiterneRow | null>(null)
  const [deleting, setDeleting] = useState<CiterneRow | null>(null)
  const [pending, start] = useTransition()

  const submitCreate = (fd: FormData) => start(async () => { await createFmsCiterne(fd); setCreating(false) })
  const submitEdit = (id: string, fd: FormData) => start(async () => { await updateFmsCiterne(id, fd); setEditing(null) })
  const submitDelete = (id: string) => start(async () => { await deleteFmsCiterne(id); setDeleting(null) })

  return (
    <div className="space-y-4">
      {canCreate && <div className="flex justify-end"><Button type="button" variant="primary" className="min-h-11" onClick={() => setCreating(true)}><Plus className="size-4" />Nouvelle citerne</Button></div>}

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm"><Table>
        <TableHeader className="bg-muted/50"><TableRow className="hover:bg-transparent"><TableHead>N° citerne</TableHead><TableHead>Capacité</TableHead><TableHead>Compartiments</TableHead><TableHead>Équipements</TableHead><TableHead>Conformité</TableHead><TableHead>Camion</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 ? <TableRow className="hover:bg-transparent"><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">Aucune citerne.</TableCell></TableRow> :
            rows.map((c) => <TableRow key={c.id}>
              <TableCell className="font-medium">{c.numero || "—"}</TableCell><TableCell>{c.capaciteTotale || "—"}</TableCell><TableCell>{c.nombreCompartiments || "—"}</TableCell><TableCell>{c.equipements || "—"}</TableCell><TableCell><Badge variant={c.conformite ? "success" : "neutral"}>{c.conformite || "—"}</Badge></TableCell><TableCell className="text-muted-foreground">{c.camion || "—"}</TableCell>
              <TableCell className="text-right"><div className="flex justify-end gap-1">
                <Button variant="ghost" size="icon" title="Voir" aria-label={`Voir ${c.numero}`} onClick={() => setViewing(c)}><Eye className="size-4" /></Button>
                {canUpdate && <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${c.numero}`} onClick={() => setEditing(c)}><Pencil className="size-4" /></Button>}
                {canDelete && <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${c.numero}`} onClick={() => setDeleting(c)}><Trash2 className="size-4" /></Button>}
              </div></TableCell>
            </TableRow>)}
        </TableBody>
      </Table></div>

      {/* create modal */}
      {creating && canCreate && (
        <Dialog.Root open={true} onOpenChange={setCreating}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Nouvelle citerne</Dialog.Title>
          <form action={submitCreate} className="mt-5 space-y-3"><div className="grid gap-3 sm:grid-cols-2">
            <Input name="numero" placeholder="N° citerne" /><Input name="capaciteTotale" type="number" step="0.01" placeholder="Capacité totale" />
            <Input name="nombreCompartiments" type="number" placeholder="Compartiments" /><Input name="equipements" placeholder="Équipements" /><Input name="conformite" placeholder="Conformité" />
          </div><div className="flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setCreating(false)}>Annuler</Button><Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>Créer</Button></div></form>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}

      {/* edit modal */}
      {editing && canUpdate && (
        <Dialog.Root open={true} onOpenChange={() => setEditing(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Modifier {editing.numero || "citerne"}</Dialog.Title>
          <form action={(fd) => submitEdit(editing.id, fd)} className="mt-5 space-y-3"><div className="grid gap-3 sm:grid-cols-2">
            <Input name="numero" defaultValue={editing.numero} /><Input name="capaciteTotale" type="number" step="0.01" defaultValue={editing.capaciteTotale} />
            <Input name="nombreCompartiments" type="number" defaultValue={editing.nombreCompartiments} /><Input name="equipements" defaultValue={editing.equipements} /><Input name="conformite" defaultValue={editing.conformite} />
          </div><div className="flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setEditing(null)}>Annuler</Button><Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>Enregistrer</Button></div></form>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}

      {/* viewing modal */}
      {viewing && (
        <Dialog.Root open={true} onOpenChange={() => setViewing(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Citerne {viewing.numero || "—"}</Dialog.Title>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2"><D label="N° citerne" v={viewing.numero} /><D label="Capacité totale" v={viewing.capaciteTotale} /><D label="Compartiments" v={viewing.nombreCompartiments} /><D label="Équipements" v={viewing.equipements} /><D label="Conformité" v={viewing.conformite} /><D label="Camion associé" v={viewing.camion} /></dl>
          <div className="mt-5 flex justify-end"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setViewing(null)}>Fermer</Button></div>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}

      {/* delete confirm */}
      {deleting && canDelete && (
        <Dialog.Root open={true} onOpenChange={() => setDeleting(null)}><Dialog.Portal><Dialog.Backdrop className={MODAL_BACKDROP_CLASS} /><Dialog.Popup className={MODAL_POPUP_SM_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Supprimer cette citerne ?</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">{deleting.numero || "Cette citerne"}.</Dialog.Description>
          <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={() => setDeleting(null)}>Annuler</Button><Button type="button" variant="destructive" size="sm" className="min-h-11" disabled={pending} onClick={() => submitDelete(deleting.id)}>Supprimer</Button></div>
        </Dialog.Popup></Dialog.Portal></Dialog.Root>
      )}
    </div>
  )
}

function D({ label, v }: { label: string; v?: string }) {
  return <div className="space-y-1 rounded-md border border-border px-3 py-2"><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="truncate text-sm">{v || "—"}</dd></div>
}
