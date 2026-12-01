import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { env } from "@/config/env"

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(env.supabase.url, env.supabase.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // setAll called from a Server Component — can be ignored
        }
      },
    },
  })
}
