"use client"

import { LoaderCircle, Link2, Unlink, Trailer } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Alert } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { FMS_CITERNE_CONFORMITES, FMS_CITERNE_EQUIPEMENTS, FMS_CITERNE_STATUT_LABELS } from "@/lib/fms/statuts"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS, MODAL_POPUP_SM_CLASS } from "@/components/ui/dialog-styles"
import { MANUAL_STATUTS, StatutBadge, formatDate, formatDateTime } from "./citernes-shared"
import type { AffectationHistoryRow, CamionOption, CiterneRow } from "./citernes-types"

export function CiterneCreateDialog({
  open,
  canCreate,
  error,
  pending,
  onSubmit,
  onClose,
}: {
  open: boolean
  canCreate: boolean
  error: string
  pending: boolean
  onSubmit: (fd: FormData) => void
  onClose: () => void
}) {
  if (!open || !canCreate) return null
  return (
    <Dialog.Root open={true} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Nouvelle citerne</Dialog.Title>
          <form action={onSubmit} className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input name="numero" placeholder="N° citerne" aria-label="Numéro de citerne" />
              <Input name="numeroSerie" placeholder="N° de série" aria-label="Numéro de série" />
              <Input name="capaciteTotale" type="number" step="0.01" placeholder="Capacité totale (L)" aria-label="Capacité totale en litres" />
              <Input name="nombreCompartiments" type="number" min="0" placeholder="Nombre de compartiments" aria-label="Nombre de compartiments" />
              <Input name="paysImmatriculation" placeholder="Pays d'immatriculation" aria-label="Pays d'immatriculation" />
              <Input name="dateMiseEnService" type="date" aria-label="Date de mise en service" />
              <Select name="statut" defaultValue="disponible" aria-label="Statut">
                {MANUAL_STATUTS.map((s) => <option key={s} value={s}>{FMS_CITERNE_STATUT_LABELS[s]}</option>)}
              </Select>
              <Select name="conformite" defaultValue="" aria-label="Conformité">
                <option value="">Sélectionner la conformité…</option>
                {FMS_CITERNE_CONFORMITES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <EquipementsField />
            </div>
            {error && <Alert variant="error">{error}</Alert>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onClose}>Annuler</Button>
              <Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" />}Créer
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function CiterneEditDialog({
  editing,
  canUpdate,
  error,
  pending,
  onSubmit,
  onClose,
}: {
  editing: CiterneRow | null
  canUpdate: boolean
  error: string
  pending: boolean
  onSubmit: (fd: FormData) => void
  onClose: () => void
}) {
  if (!editing || !canUpdate) return null
  return (
    <Dialog.Root open={true} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Modifier {editing.numero || "la citerne"}</Dialog.Title>
          <form action={onSubmit} className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input name="numero" defaultValue={editing.numero} placeholder="N° citerne" aria-label="Numéro de citerne" />
              <Input name="numeroSerie" defaultValue={editing.numeroSerie} placeholder="N° de série" aria-label="Numéro de série" />
              <Input name="capaciteTotale" type="number" step="0.01" defaultValue={editing.capaciteTotale} placeholder="Capacité totale (L)" aria-label="Capacité totale en litres" />
              <Input name="nombreCompartiments" type="number" min="0" defaultValue={editing.nombreCompartiments} placeholder="Nombre de compartiments" aria-label="Nombre de compartiments" />
              <Input name="paysImmatriculation" defaultValue={editing.paysImmatriculation} placeholder="Pays d'immatriculation" aria-label="Pays d'immatriculation" />
              <Input name="dateMiseEnService" type="date" defaultValue={editing.dateMiseEnService} aria-label="Date de mise en service" />
              {editing.statut === "montee" ? (
                <div className="flex h-11 items-center rounded-md border border-border bg-muted px-3 text-sm text-muted-foreground">
                  Statut : Montée (géré par l&apos;affectation)
                </div>
              ) : (
                <Select name="statut" defaultValue={editing.statut} aria-label="Statut">
                  {MANUAL_STATUTS.map((s) => <option key={s} value={s}>{FMS_CITERNE_STATUT_LABELS[s]}</option>)}
                </Select>
              )}
              <Select name="conformite" defaultValue={editing.conformite} aria-label="Conformité">
                <option value="">Non renseignée</option>
                {FMS_CITERNE_CONFORMITES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <EquipementsField defaultValue={editing.equipements} />
            </div>
            {error && <Alert variant="error">{error}</Alert>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onClose}>Annuler</Button>
              <Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" />}Enregistrer
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function CiterneViewDialog({
  viewing,
  history,
  canAffect,
  onClose,
  onAffect,
}: {
  viewing: CiterneRow | null
  history: AffectationHistoryRow[]
  canAffect: boolean
  onClose: () => void
  onAffect: (row: CiterneRow) => void
}) {
  if (!viewing) return null
  return (
    <Dialog.Root open={true} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Trailer className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-lg font-semibold">Citerne {viewing.numero || "—"}</Dialog.Title>
              <p className="truncate text-sm text-muted-foreground">{viewing.numeroSerie ? `Série ${viewing.numeroSerie}` : "Sans numéro de série"}</p>
            </div>
            <StatutBadge statut={viewing.statut} />
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <D label="N° citerne" v={viewing.numero} />
            <D label="N° de série" v={viewing.numeroSerie} />
            <D label="Capacité totale (L)" v={viewing.capaciteTotale} />
            <D label="Compartiments" v={viewing.nombreCompartiments} />
            <D label="Pays d'immatriculation" v={viewing.paysImmatriculation} />
            <D label="Mise en service" v={formatDate(viewing.dateMiseEnService)} />
            <D label="Conformité" v={viewing.conformite} />
            <D label="Camion actuel" v={viewing.camion} />
            <div className="space-y-1 rounded-md border border-border px-3 py-2 sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">Équipements</dt>
              <dd className="text-sm">{viewing.equipements || "—"}</dd>
            </div>
          </dl>

          <div className="mt-5 space-y-2">
            <h3 className="text-sm font-semibold">Historique des affectations</h3>
            {history.length === 0 ? (
              <p className="rounded-md border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                Aucune affectation enregistrée pour cette citerne.
              </p>
            ) : (
              <ul className="space-y-2">
                {history.map((h) => (
                  <li key={h.id} className="rounded-md border border-border px-3 py-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{h.camion || "Camion inconnu"}</span>
                      {h.dateFin ? <Badge variant="neutral">Terminée</Badge> : <Badge variant="success">En cours</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Du {formatDateTime(h.dateDebut)}{h.dateFin ? ` au ${formatDateTime(h.dateFin)}` : " à aujourd'hui"}
                    </p>
                    {h.motif && <p className="mt-1 text-xs text-muted-foreground">Motif : {h.motif}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onClose}>Fermer</Button>
            {canAffect && (
              <Button type="button" variant="primary" size="sm" className="min-h-11" onClick={() => onAffect(viewing)}>
                <Link2 className="size-4" />Affecter à un camion
              </Button>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function CiterneAffectDialog({
  affecting,
  camionsLibres,
  camionId,
  motif,
  error,
  pending,
  onChangeCamion,
  onChangeMotif,
  onClose,
  onAffect,
  onDetach,
}: {
  affecting: CiterneRow | null
  camionsLibres: CamionOption[]
  camionId: string
  motif: string
  error: string
  pending: boolean
  onChangeCamion: (id: string) => void
  onChangeMotif: (motif: string) => void
  onClose: () => void
  onAffect: () => void
  onDetach: () => void
}) {
  if (!affecting) return null
  const options = camionsLibres

  return (
    <Dialog.Root open={true} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_SM_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Affecter {affecting.numero || "la citerne"}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Une seule citerne par camion et une seule affectation active par citerne.
          </Dialog.Description>
          <div className="mt-5 space-y-3">
            {affecting.camion && (
              <Alert variant="info">
                Actuellement montée sur {affecting.camion}. Enregistrer une nouvelle affectation clôturera celle-ci.
              </Alert>
            )}
            {options.length === 0 && (
              <Alert variant="warning">
                Aucun camion disponible. Tous les camions ont déjà une citerne : détachez-en une d&apos;abord.
              </Alert>
            )}
            <Select
              value={camionId}
              onChange={(e) => onChangeCamion(e.target.value)}
              aria-label="Camion à associer"
              disabled={options.length === 0}
            >
              <option value="">Sélectionner un camion…</option>
              {options.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
            <Input
              value={motif}
              onChange={(e) => onChangeMotif(e.target.value)}
              placeholder="Motif (optionnel)"
              aria-label="Motif de l'affectation"
            />
            {error && <Alert variant="error">{error}</Alert>}
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onClose}>Annuler</Button>
            {affecting.camionId && (
              <Button type="button" variant="outline" size="sm" className="min-h-11" disabled={pending} onClick={onDetach}>
                {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Unlink className="size-4" />}Détacher
              </Button>
            )}
            <Button type="button" variant="primary" size="sm" className="min-h-11" disabled={pending || options.length === 0 || !camionId} onClick={onAffect}>
              {pending && <LoaderCircle className="size-4 animate-spin" />}Affecter
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function CiterneDeleteDialog({
  deleting,
  error,
  pending,
  onClose,
  onConfirm,
}: {
  deleting: CiterneRow | null
  error: string
  pending: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  if (!deleting) return null
  return (
    <Dialog.Root open={true} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_SM_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Supprimer cette citerne ?</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {deleting.numero || "Cette citerne"} sera archivée. L&apos;historique des affectations est conservé. Action traçée.
          </Dialog.Description>
          {error && <Alert variant="error" className="mt-3">{error}</Alert>}
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onClose}>Annuler</Button>
            <Button type="button" variant="destructive" size="sm" className="min-h-11" disabled={pending} onClick={onConfirm}>
              {pending && <LoaderCircle className="size-4 animate-spin" />}Supprimer
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function EquipementsField({ defaultValue }: { defaultValue?: string }) {
  const selected = (defaultValue ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
  const options = Array.from(new Set([...FMS_CITERNE_EQUIPEMENTS, ...selected]))

  return (
    <fieldset className="space-y-2 sm:col-span-2">
      <legend className="text-sm font-medium">Équipements présents</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((equipement) => (
          <label key={equipement} className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm">
            <input
              type="checkbox"
              name="equipements"
              value={equipement}
              defaultChecked={selected.includes(equipement)}
              className="size-4 accent-primary"
            />
            {equipement}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function D({ label, v }: { label: string; v?: string }) {
  return (
    <div className="space-y-1 rounded-md border border-border px-3 py-2">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm">{v || "—"}</dd>
    </div>
  )
}
