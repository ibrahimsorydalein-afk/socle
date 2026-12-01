import { APP_PRIMARY_COLOR } from "@/lib/constants"

export const siteConfig = {
  name: "Socle",
  description: "Plateforme modulaire de digitalisation des entreprises",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  primaryColor: APP_PRIMARY_COLOR,
  locale: "fr-GN",
} as const
