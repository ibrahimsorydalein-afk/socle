import "server-only"

import { createClient } from "@supabase/supabase-js"

import { env } from "@/config/env"

/**
 * Client privilégié serveur uniquement.
 * Ne jamais importer depuis un Client Component.
 */
export function createAdminClient() {
  const key = env.supabase.legacyServiceRoleKey
  if (!key) {
    throw new Error("SUPABASE_LEGACY_SERVICE_ROLE_KEY manquant (serveur uniquement).")
  }

  return createClient(env.supabase.url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
