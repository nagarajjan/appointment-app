export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    INSTITUTION_ADMIN = 'INSTITUTION_ADMIN',
    DOCTOR = 'DOCTOR',
    PATIENT = 'PATIENT',
    MANAGEMENT = 'MANAGEMENT'
}

export type Permission =
    | 'VIEW_DASHBOARD'
    | 'VIEW_ANALYTICS'
    | 'MANAGE_USERS'
    | 'VIEW_PATIENTS'
    | 'MANAGE_APPOINTMENTS'
    | 'VIEW_LOGS';

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
    [UserRole.SUPER_ADMIN]: ['VIEW_DASHBOARD', 'VIEW_ANALYTICS', 'MANAGE_USERS', 'VIEW_PATIENTS', 'MANAGE_APPOINTMENTS', 'VIEW_LOGS'],
    [UserRole.INSTITUTION_ADMIN]: ['VIEW_DASHBOARD', 'VIEW_ANALYTICS', 'MANAGE_USERS', 'VIEW_PATIENTS', 'MANAGE_APPOINTMENTS', 'VIEW_LOGS'],
    [UserRole.MANAGEMENT]: ['VIEW_DASHBOARD', 'VIEW_ANALYTICS', 'VIEW_LOGS'],
    [UserRole.DOCTOR]: ['VIEW_DASHBOARD', 'VIEW_PATIENTS', 'MANAGE_APPOINTMENTS'],
    [UserRole.PATIENT]: ['VIEW_DASHBOARD', 'MANAGE_APPOINTMENTS'],
};

export function hasPermission(role: string, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
}
