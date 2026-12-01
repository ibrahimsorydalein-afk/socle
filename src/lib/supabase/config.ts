/**
 * Détecte une configuration Supabase incomplète ou factice.
 * Évite de faire échouer le rendu en développement quand .env.local
 * contient encore les placeholders de .env.example.
 */
export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY

  if (!url || !key) return false
  if (url.includes("<ref>") || url.includes("example")) return false
  if (key.includes("xxx") || key.startsWith("sbp_")) return false

  return true
}
