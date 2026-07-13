import type { UserRole } from "@/types";

export const permissions = {
  CUSTOMER: ["account:read", "account:update", "order:create", "order:read-own"],
  ADMIN: ["catalog:manage", "inventory:manage", "order:manage", "payment:verify", "invoice:manage", "customer:read", "report:read"],
  SUPER_ADMIN: ["*"]
} satisfies Record<UserRole, string[]>;

export function can(role: UserRole, permission: string) {
  const allowed = permissions[role];
  return allowed.includes("*") || allowed.includes(permission);
}

export function assertPermission(role: UserRole, permission: string) {
  if (!can(role, permission)) throw new Error("FORBIDDEN");
}
