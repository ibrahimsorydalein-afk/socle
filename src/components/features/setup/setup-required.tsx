import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function SetupRequired() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Configuration Supabase requise</CardTitle>
          <CardDescription>
            Les variables de connexion ne sont pas encore valides dans <code>.env.local</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Alert variant="warning">
            <AlertTitle className="font-medium">À vérifier</AlertTitle>
            <AlertDescription>
              NEXT_PUBLIC_SUPABASE_URL doit contenir la référence réelle du projet, et
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY doit commencer par sb_publishable_.
            </AlertDescription>
          </Alert>
          <p className="text-muted-foreground">
            Redémarrez le serveur de développement après correction.
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
