"use server"

import { redirect } from "next/navigation"

import { isSafeRedirectPath } from "@/lib/security"
import { createClient } from "@/lib/supabase/server"
import type { ActionResult } from "@/types/actions"
import { loginSchema } from "@/lib/validation/auth"

export async function signIn(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { ok: false, error: "Vérifiez l’adresse email et le mot de passe." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    return { ok: false, error: "Identifiants incorrects." }
  }

  const requested = formData.get("next")
  const safeNext = typeof requested === "string" ? requested : null

  redirect(isSafeRedirectPath(safeNext) ? safeNext : "/dashboard")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}
