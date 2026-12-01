import { ShieldX } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function AccessDenied() {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Accès refusé</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert variant="warning">
          <ShieldX className="size-4" aria-hidden />
          <AlertTitle className="font-medium">Permissions insuffisantes</AlertTitle>
          <AlertDescription>
            Votre rôle ne permet pas d’accéder à cette section.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
