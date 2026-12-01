import type { Metadata } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import "@/styles/globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Socle",
  description: "Plateforme modulaire de digitalisation des entreprises",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${geistMono.variable} min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  )
}
