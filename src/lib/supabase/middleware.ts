import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { env } from "@/config/env"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  // Sans configuration Supabase, on ne peut pas créer de client.
  // En production c'est une erreur bloquante ; en développement on laisse
  // l'application démarrer pour permettre le travail UI/scaffold.
  if (!env.supabase.url || !env.supabase.publishableKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Supabase n'est pas configuré : renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY."
      )
    }
    console.warn(
      "[socle] Supabase non configuré — middleware d'authentification ignoré en développement."
    )
    return { user: null, response: supabaseResponse }
  }

  const supabase = createServerClient(
    env.supabase.url,
    env.supabase.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(
              name,
              value,
              options as Parameters<typeof supabaseResponse.cookies.set>[2]
            )
          )
        },
      },
    }
  )

  // IMPORTANT: always getUser() in middleware — never getSession()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { user, response: supabaseResponse }
}
