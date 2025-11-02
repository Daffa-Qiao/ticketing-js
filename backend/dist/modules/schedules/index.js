import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';
const router = Router();
// Ambil jadwal (admin, it, maintenance)
router.get('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin', 'it', 'maintenance'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { rows } = await dbQuery('SELECT id, user_id, division, start_time, end_time, is_active FROM schedules WHERE is_active = true ORDER BY start_time DESC');
    res.json({ items: rows });
});
// Unggah jadwal (admin)
router.post('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { user_id, division, start_time, end_time, is_active } = req.body || {};
    const { rows } = await dbQuery('INSERT INTO schedules (user_id, division, start_time, end_time, is_active) VALUES ($1,$2,$3,$4,COALESCE($5,true)) RETURNING *', [user_id, division, start_time, end_time, is_active]);
    res.status(201).json(rows[0]);
});
export default router;
