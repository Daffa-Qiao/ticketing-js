import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';
const router = Router();
// Daftar tipe tiket
router.get('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { rows } = await dbQuery('SELECT id, name, sla_id, description FROM ticket_types ORDER BY name ASC');
    res.json({ items: rows });
});
// Tambah tipe tiket
router.post('/', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { name, sla_id, description } = req.body || {};
    const { rows } = await dbQuery('INSERT INTO ticket_types (name, sla_id, description) VALUES ($1,$2,$3) RETURNING *', [name, sla_id || null, description || null]);
    res.status(201).json(rows[0]);
});
// Ubah tipe tiket
router.put('/:id', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { id } = req.params;
    const { name, sla_id, description } = req.body || {};
    const { rows } = await dbQuery('UPDATE ticket_types SET name=$1, sla_id=$2, description=$3 WHERE id=$4 RETURNING *', [name, sla_id || null, description || null, id]);
    res.json(rows[0]);
});
// Hapus tipe tiket
router.delete('/:id', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { id } = req.params;
    await dbQuery('DELETE FROM ticket_types WHERE id=$1', [id]);
    res.status(204).send();
});
export default router;
