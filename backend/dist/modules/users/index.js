import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';
const router = Router();
// Contoh: daftar pengguna (hanya admin). Pada aplikasi nyata, gunakan Keycloak Admin API.
router.get('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { rows } = await dbQuery('SELECT id, keycloak_id, name, email, role FROM users ORDER BY name ASC');
    res.json({ items: rows });
});
export default router;
