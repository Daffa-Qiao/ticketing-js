import { Router } from 'express';
import { dbQuery } from '../../utils/db.js';
import { userHasAnyRole } from '../../config/keycloak.js';
import { createKeycloakUser } from '../../utils/keycloakAdmin.js';
const router = Router();
// Endpoint publik untuk verifikasi integrasi Keycloak dari frontend
router.get('/public/ping', (_req, res) => {
    res.json({ ok: true });
});
// Menampilkan info token pengguna saat ini (dilindungi oleh middleware global)
router.get('/me', (req, res) => {
    res.json({ user: req.user || null });
});
// Sinkronisasi user dari token Keycloak ke tabel users
router.post('/sync', async (req, res) => {
    const token = req.user;
    if (!token)
        return res.status(401).json({ message: 'Unauthorized' });
    const keycloakId = token.sub;
    const email = token.email;
    const name = token.name || token.preferred_username || email || 'User';
    const roles = token?.realm_access?.roles || [];
    const role = pickPrimaryRole(roles);
    // upsert berdasarkan keycloak_id atau email
    const { rows } = await dbQuery(`INSERT INTO users (keycloak_id, name, email, role)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO UPDATE SET keycloak_id=EXCLUDED.keycloak_id, name=EXCLUDED.name, role=EXCLUDED.role
     RETURNING id, keycloak_id, name, email, role`, [keycloakId || null, name, email || null, role]);
    res.json({ user: rows[0], roles });
});
// Endpoint admin: super-admin dapat membuat user baru Keycloak langsung
router.post('/admin/create-user', async (req, res) => {
    if (!userHasAnyRole(req, ['super-admin'])) {
        return res.status(403).json({ message: 'Forbidden (super-admin only)' });
    }
    const { username, email, firstName, lastName, password } = req.body || {};
    if (!username || !password) {
        return res.status(400).json({ message: 'Username dan password wajib diisi' });
    }
    try {
        await createKeycloakUser({ username, email, firstName, lastName, password });
        res.status(201).json({ success: true });
    }
    catch (err) {
        res.status(500).json({ message: err?.response?.data?.errorMessage || err?.message || 'Keycloak error' });
    }
});
function pickPrimaryRole(roles) {
    // urutan prioritas tertinggi ke terendah
    const priority = ['super-admin', 'admin', 'it', 'maintenance', 'user'];
    for (const r of priority) {
        if (roles.includes(r))
            return r;
    }
    return 'user';
}
export default router;
