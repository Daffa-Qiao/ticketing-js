// Placeholder konfigurasi Keycloak.
// Untuk produksi, gunakan keycloak-connect dengan konfigurasi JSON/env Keycloak yang sesuai.
export function userHasAnyRole(req, roles) {
    const token = req.user;
    let tokenRoles = token?.realm_access?.roles || [];
    // Default-kan pengguna tanpa role eksplisit sebagai 'user'
    if (tokenRoles.length === 0)
        tokenRoles = ['user'];
    return roles.some((r) => tokenRoles.includes(r));
}
