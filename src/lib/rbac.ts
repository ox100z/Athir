export type UserRole = 'RESEARCHER' | 'SECURITY_SUPERVISOR' | 'SYSTEM_ADMIN';

export enum PERMISSIONS {
  ASSETS_READ = 'assets:read',
  ASSETS_CREATE = 'assets:create',
  TELEMETRY_WRITE = 'telemetry:write',
  ALERTS_UPDATE = 'alerts:update',
  AUDIT_VERIFY = 'audit:verify',
  SURVEYS_READ = 'surveys:read',
  SURVEYS_CREATE = 'surveys:create',
  SURVEYS_REVIEW = 'surveys:review',
  ADMIN_ACCESS = 'admin:access',
}

export interface ActorContext {
  actorId: string;
  role: UserRole;
  displayName: string;
}

export type Permission = PERMISSIONS;

export const ROLE_PERMISSIONS: Record<UserRole, readonly PERMISSIONS[]> = {
  RESEARCHER: [PERMISSIONS.ASSETS_READ, PERMISSIONS.SURVEYS_READ, PERMISSIONS.SURVEYS_CREATE],
  SECURITY_SUPERVISOR: [
    PERMISSIONS.ASSETS_READ,
    PERMISSIONS.TELEMETRY_WRITE,
    PERMISSIONS.ALERTS_UPDATE,
    PERMISSIONS.AUDIT_VERIFY,
    PERMISSIONS.SURVEYS_READ,
    PERMISSIONS.SURVEYS_REVIEW,
  ],
  SYSTEM_ADMIN: Object.values(PERMISSIONS),
};

export const ROLE_ROUTES: Record<UserRole, readonly string[]> = {
  SYSTEM_ADMIN: ['/dashboard', '/assets', '/monitoring', '/audit-chain', '/admin'],
  SECURITY_SUPERVISOR: ['/dashboard', '/assets', '/approvals', '/monitoring', '/audit-chain'],
  RESEARCHER: ['/dashboard', '/assets', '/field-surveys'],
};

export const ROLE_PROFILES: Record<UserRole, { name: string; title: string; color: string }> = {
  SYSTEM_ADMIN: { name: 'م. عبدالله الغامدي', title: 'مدير النظام', color: '#C8A464' },
  SECURITY_SUPERVISOR: { name: 'أ. سارة الزهراني', title: 'مشرفة الأمن والصون', color: '#8DAD73' },
  RESEARCHER: { name: 'د. طارق الشهري', title: 'باحث ميداني', color: '#8AA8C8' },
};

export function hasPermission(role: UserRole, permission: Permission | string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission as PERMISSIONS) ?? false;
}

export function canAccessRoute(role: UserRole, route: string): boolean {
  return ROLE_ROUTES[role]?.includes(route) ?? false;
}

export function getRoleLabel(role: UserRole): string {
  return ROLE_PROFILES[role].title;
}
