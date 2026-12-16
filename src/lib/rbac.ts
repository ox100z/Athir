export type UserRole = 'RESEARCHER' | 'SECURITY_SUPERVISOR' | 'SYSTEM_ADMIN';

export interface ActorContext {
  actorId: string;
  role: UserRole;
  displayName: string;
}

export type Permission =
  | 'assets:read'
  | 'assets:create'
  | 'telemetry:write'
  | 'alerts:update'
  | 'audit:verify'
  | 'surveys:read'
  | 'surveys:create'
  | 'surveys:review';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  RESEARCHER: ['assets:read', 'audit:verify', 'surveys:read', 'surveys:create'],
  SECURITY_SUPERVISOR: ['assets:read', 'telemetry:write', 'alerts:update', 'audit:verify', 'surveys:read', 'surveys:review'],
  SYSTEM_ADMIN: ['assets:read', 'assets:create', 'telemetry:write', 'alerts:update', 'audit:verify', 'surveys:read', 'surveys:create', 'surveys:review'],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
