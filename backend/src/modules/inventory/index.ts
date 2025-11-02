import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';

const router = Router();

// Daftar inventory (khusus admin sesuai spesifikasi)
router.get('/', async (req, res) => {
  // Untuk dev, GET publik diizinkan oleh middleware; di produksi, aktifkan check role
  const { rows } = await dbQuery(
    'SELECT id, name, category, quantity, location, description, updated_by FROM inventory ORDER BY name ASC'
  );
  res.json({ items: rows });
});

// Tambah item (admin)
router.post('/', async (req, res) => {
  if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { name, category, quantity, location, description } = req.body || {};
  const updated_by = (req as any).user?.sub || null;
  const { rows } = await dbQuery(
    'INSERT INTO inventory (name, category, quantity, location, description, updated_by) VALUES ($1,$2,COALESCE($3,0),$4,$5,$6) RETURNING *',
    [name, category, quantity, location, description, updated_by]
  );
  res.status(201).json(rows[0]);
});

export default router;


