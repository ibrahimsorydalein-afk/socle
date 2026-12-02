import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

/**
 * Écrit une trace d'audit.
 *
 * L'écriture passe par le `service_role` (serveur uniquement) via
 * `log_audit_event_as`, car `log_audit_event` n'est plus exécutable par les
 * clients (`anon` / `authenticated`). L'acteur est résolu côté serveur à partir
 * de la session, jamais fourni par le client.
 */
export async function logAudit(
  action: string,
  resourceType: string,
  resourceId?: string,
  metadata: Record<string, unknown> = {}
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      console.error("[socle] audit non enregistré : acteur introuvable")
      return
    }

    const admin = createAdminClient()
    const { error } = await admin.rpc("log_audit_event_as", {
      p_actor: user.id,
      p_action: action,
      p_resource_type: resourceType,
      p_resource_id: resourceId ?? null,
      p_metadata: metadata,
    })

    if (error) {
      console.error("[socle] audit non enregistré :", error.message)
    }
  } catch (error) {
    console.error("[socle] audit non enregistré :", error)
  }
}
