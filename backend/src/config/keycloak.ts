// Placeholder konfigurasi Keycloak.
// Untuk produksi, gunakan keycloak-connect dengan konfigurasi JSON/env Keycloak yang sesuai.

export type Role = 'super-admin' | 'admin' | 'it' | 'maintenance' | 'user';

export function userHasAnyRole(req: any, roles: Role[]): boolean {
  const token = req.user as { realm_access?: { roles?: string[] } } | undefined;
  let tokenRoles = token?.realm_access?.roles || [];
  // Default-kan pengguna tanpa role eksplisit sebagai 'user'
  if (tokenRoles.length === 0) tokenRoles = ['user'];
  return roles.some((r) => tokenRoles.includes(r));
}


