"use client"

import { useState, useTransition } from "react"
import { Plus, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { createFmsCiterne, updateFmsCiterne } from "@/lib/actions/fms-camions.action"

export type CiterneRow = { id: string; numero: string; capaciteTotale: string; nombreCompartiments: string; equipements: string; conformite: string }

export function CiternesBoard({ rows, canCreate, canUpdate }: { rows: CiterneRow[]; canCreate: boolean; canUpdate: boolean }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CiterneRow | null>(null)
  const [viewing, setViewing] = useState<CiterneRow | null>(null)
  const [pending, start] = useTransition()

  const submitCreate = (fd: FormData) => start(async () => { await createFmsCiterne(fd); setOpen(false) })
  const submitEdit = (id: string, fd: FormData) => start(async () => { await updateFmsCiterne(id, fd); setEditing(null) })

  return (
    <div className="space-y-4">
      {canCreate && <div className="flex justify-end"><Button type="button" variant="primary" className="min-h-11" onClick={() => setOpen((v) => !v)}><Plus className="size-4" />Nouvelle citerne</Button></div>}

      {open && canCreate && (
        <form action={submitCreate} className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
          <Input name="numero" placeholder="N° citerne" /><Input name="capaciteTotale" type="number" step="0.01" placeholder="Capacité totale" />
          <Input name="nombreCompartiments" type="number" placeholder="Compartiments" /><Input name="equipements" placeholder="Équipements" />
          <Input name="conformite" placeholder="Conformité" />
          <div className="flex justify-end gap-2 sm:col-span-2"><Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>Créer</Button></div>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm"><Table>
        <TableHeader className="bg-muted/50"><TableRow className="hover:bg-transparent"><TableHead>N° citerne</TableHead><TableHead>Capacité</TableHead><TableHead>Compartiments</TableHead><TableHead>Équipements</TableHead><TableHead>Conformité</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 ? <TableRow className="hover:bg-transparent"><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">Aucune citerne.</TableCell></TableRow> :
            rows.map((c) => <TableRow key={c.id}>
              <TableCell className="font-medium">{c.numero || "—"}</TableCell><TableCell>{c.capaciteTotale || "—"}</TableCell><TableCell>{c.nombreCompartiments || "—"}</TableCell><TableCell>{c.equipements || "—"}</TableCell><TableCell><Badge variant={c.conformite ? "success" : "neutral"}>{c.conformite || "—"}</Badge></TableCell>
              <TableCell className="text-right"><div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => setViewing(c)}>Voir</Button>
                {canUpdate && <Button variant="ghost" size="sm" onClick={() => setEditing(c)}><Pencil className="size-4" />Modifier</Button>}
              </div></TableCell>
            </TableRow>)}
        </TableBody>
      </Table></div>

      {editing && canUpdate && (
        <form action={(fd) => submitEdit(editing.id, fd)} className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
          <Input name="numero" defaultValue={editing.numero} placeholder="N°" /><Input name="capaciteTotale" type="number" step="0.01" defaultValue={editing.capaciteTotale} placeholder="Capacité" />
          <Input name="nombreCompartiments" type="number" defaultValue={editing.nombreCompartiments} placeholder="Compartiments" /><Input name="equipements" defaultValue={editing.equipements} placeholder="Équipements" />
          <Input name="conformite" defaultValue={editing.conformite} placeholder="Conformité" />
          <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>Annuler</Button><Button type="submit" variant="primary" size="sm" disabled={pending}>Enregistrer</Button></div>
        </form>
      )}

      {viewing && (
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <h2 className="font-semibold">Détail citerne {viewing.numero}</h2>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2"><div>Capacité: {viewing.capaciteTotale || "—"}</div><div>Compartiments: {viewing.nombreCompartiments || "—"}</div><div>Équipements: {viewing.equipements || "—"}</div><div>Conformité: {viewing.conformite || "—"}</div></dl>
          <Button variant="secondary" size="sm" className="mt-2" onClick={() => setViewing(null)}>Fermer</Button>
        </div>
      )}
    </div>
  )
}
