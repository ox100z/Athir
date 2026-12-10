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
  | 'audit:verify';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  RESEARCHER: ['assets:read', 'audit:verify'],
  SECURITY_SUPERVISOR: ['assets:read', 'telemetry:write', 'alerts:update', 'audit:verify'],
  SYSTEM_ADMIN: ['assets:read', 'assets:create', 'telemetry:write', 'alerts:update', 'audit:verify'],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
