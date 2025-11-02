import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';
const router = Router();
// CRUD SLA - dibatasi untuk admin sesuai spesifikasi
router.get('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { rows } = await dbQuery('SELECT id, name, response_time, resolution_time FROM sla ORDER BY name ASC');
    res.json({ items: rows });
});
router.post('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { name, response_time, resolution_time } = req.body || {};
    const { rows } = await dbQuery('INSERT INTO sla (name, response_time, resolution_time) VALUES ($1,$2,$3) RETURNING *', [name, response_time, resolution_time]);
    res.status(201).json(rows[0]);
});
export default router;
