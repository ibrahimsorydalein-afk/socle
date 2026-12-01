import { z } from "zod"

import { PERMISSION_KEYS, type PermissionKey } from "@/lib/auth/permissions"

export const permissionKeySchema = z.enum(PERMISSION_KEYS)

export const grantedSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true")

export const userPermissionSchema = z.object({
  userId: z.string().uuid("UUID d'utilisateur invalide"),
  permissionKey: permissionKeySchema,
  granted: grantedSchema,
})

export const rolePermissionSchema = z.object({
  role: z.string().trim().min(1, "Rôle invalide").max(80),
  permissionKey: permissionKeySchema,
  granted: grantedSchema,
})

export const permissionScopeSchema = z.enum(["user", "role"])

export type UserPermissionInput = z.infer<typeof userPermissionSchema>
export type RolePermissionInput = z.infer<typeof rolePermissionSchema>
export type PermissionScope = z.infer<typeof permissionScopeSchema>

export function isPermissionKeyValue(value: unknown): value is PermissionKey {
  return (
    typeof value === "string" &&
    (PERMISSION_KEYS as readonly string[]).includes(value)
  )
}
