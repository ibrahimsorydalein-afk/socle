import "server-only"

import { createClient } from "@/lib/supabase/server"

export async function logAudit(
  action: string,
  resourceType: string,
  resourceId?: string,
  metadata: Record<string, unknown> = {}
) {
  const supabase = await createClient()
  const { error } = await supabase.rpc("log_audit_event", {
    p_action: action,
    p_resource_type: resourceType,
    p_resource_id: resourceId ?? null,
    p_metadata: metadata,
  })

  if (error) {
    console.error("[socle] audit non enregistré :", error.message)
  }
}
