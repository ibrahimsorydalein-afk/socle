import { z } from "zod"

export const settingsSchema = z.object({
  instanceName: z.string().trim().min(2, "Nom trop court").max(80, "Nom trop long"),
  contactEmail: z.union([
    z.string().trim().email("Email invalide").max(255),
    z.literal(""),
  ]),
  locale: z.enum(["fr-GN", "fr-FR", "en"]),
})

export type SettingsInput = z.infer<typeof settingsSchema>

export const moduleFlagSchema = z.object({
  key: z.string().regex(/^[AB]-\d{3}$/, "Clé de module invalide"),
  enabled: z.boolean(),
})

export type ModuleFlagInput = z.infer<typeof moduleFlagSchema>
