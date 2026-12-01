import { createBrowserClient } from "@supabase/ssr"
import { publicEnv } from "@/config/env.public"

const globalForClient = globalThis as unknown as {
  supabaseClient?: ReturnType<typeof createBrowserClient>
}

export function createClient() {
  if (globalForClient.supabaseClient) return globalForClient.supabaseClient
  globalForClient.supabaseClient = createBrowserClient(
    publicEnv.supabase.url,
    publicEnv.supabase.publishableKey
  )
  return globalForClient.supabaseClient
}
