"use server"

import { revalidatePath } from "next/cache"

import { logAudit } from "@/lib/audit/server"
import { canManageSettings } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import type { ActionResult } from "@/types/actions"
import { moduleFlagSchema, settingsSchema } from "@/lib/validation/settings"

export async function updateSettings(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser()
  if (!canManageSettings(user.role)) {
    return { ok: false, error: "Accès refusé." }
  }

  const parsed = settingsSchema.safeParse({
    instanceName: formData.get("instanceName"),
    contactEmail: formData.get("contactEmail") ?? "",
    locale: formData.get("locale"),
  })

  if (!parsed.success) {
    return { ok: false, error: "Valeurs invalides." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("instance_settings")
    .update({
      instance_name: parsed.data.instanceName,
      contact_email: parsed.data.contactEmail || null,
      locale: parsed.data.locale,
    })
    .eq("id", 1)

  if (error) return { ok: false, error: "Enregistrement impossible." }

  await logAudit("update", "instance_settings", "1", {
    instanceName: parsed.data.instanceName,
  })
  revalidatePath("/settings")
  revalidatePath("/dashboard")
  return { ok: true, message: "Paramètres enregistrés." }
}

export async function toggleModule(formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!canManageSettings(user.role)) {
    return { ok: false, error: "Accès refusé." }
  }

  const parsed = moduleFlagSchema.safeParse({
    key: formData.get("key"),
    enabled: formData.get("enabled") === "true",
  })

  if (!parsed.success) return { ok: false, error: "Module invalide." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("module_flags")
    .update({ enabled: parsed.data.enabled })
    .eq("key", parsed.data.key)

  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit(
    parsed.data.enabled ? "module_enable" : "module_disable",
    "module_flags",
    parsed.data.key
  )
  revalidatePath("/settings")
  revalidatePath("/dashboard")
  return { ok: true }
}

/** Form action React (signature formData -> void) pour les boutons d'activation. */
export async function toggleModuleAction(formData: FormData) {
  await toggleModule(formData)
}
