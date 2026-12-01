// Génère src/types/database.ts depuis l'API Management Supabase.
// Nécessite SUPABASE_MCP_TOKEN (dans .env.local ou l'environnement).
import { readFile, writeFile } from "node:fs/promises"

const PROJECT_REF = "uqvvkjkfqwlhwkohcfye"
const OUTPUT = "src/types/database.ts"

function readEnvLocal(content) {
  const values = {}
  for (const line of content.split("\n")) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue
    const index = line.indexOf("=")
    values[line.slice(0, index).trim()] = line.slice(index + 1).trim()
  }
  return values
}

// Le fichier du projet est prioritaire : l'environnement peut contenir un autre token Supabase.
let token
try {
  token = readEnvLocal(await readFile(".env.local", "utf8")).SUPABASE_MCP_TOKEN
} catch {
  token = process.env.SUPABASE_MCP_TOKEN
}

if (!token) {
  console.error("SUPABASE_MCP_TOKEN manquant : impossible de générer les types.")
  process.exit(1)
}

const response = await fetch(
  `https://api.supabase.com/v1/projects/${PROJECT_REF}/types/typescript`,
  { headers: { Authorization: `Bearer ${token}` } }
)

if (!response.ok) {
  console.error(`API Supabase : HTTP ${response.status} — ${await response.text()}`)
  process.exit(1)
}

const payload = await response.json()
if (typeof payload.types !== "string") {
  console.error("Réponse inattendue de l'API Supabase (champ types absent).")
  process.exit(1)
}

await writeFile(OUTPUT, payload.types)
console.log(`${OUTPUT} généré depuis le projet ${PROJECT_REF}.`)
