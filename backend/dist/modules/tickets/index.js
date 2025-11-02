import { Router } from 'express';
import { userHasAnyRole } from '../../config/keycloak.js';
import { dbQuery } from '../../utils/db.js';
import { pushTicketNotification } from '../../utils/notify.js';
const router = Router();
// Buat tiket (user)
router.post('/', async (req, res) => {
    if (!userHasAnyRole(req, ['user', 'admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const user_id = req.user?.sub || null;
    const { title, description, type_id, priority, sla_id } = req.body || {};
    const { rows } = await dbQuery('INSERT INTO tickets (title, description, user_id, status, type_id, priority, sla_id) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *', [title, description, user_id, 'open', type_id || null, priority || null, sla_id || null]);
    const ticket = rows[0];
    // Publish notification async
    pushTicketNotification('ticket_created', { ticket });
    res.status(201).json(ticket);
});
// Daftar tiket (semua peran)
router.get('/', async (_req, res) => {
    const { rows } = await dbQuery(`SELECT t.*, u.name AS requester_name, a.name AS assignee_name
     FROM tickets t
     LEFT JOIN users u ON u.id = t.user_id
     LEFT JOIN users a ON a.id = t.assigned_to
     ORDER BY t.created_at DESC`);
    res.json({ items: rows });
});
// Assign tiket (admin)
router.put('/:id/assign', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { id } = req.params;
    const { assigned_to } = req.body || {};
    const { rows } = await dbQuery('UPDATE tickets SET assigned_to=$1 WHERE id=$2 RETURNING *', [assigned_to, id]);
    const result = rows[0] || { id, assigned_to };
    // Publish notification async
    pushTicketNotification('ticket_assigned', { ticket: result });
    res.json(result);
});
// Tutup tiket (admin, it, maintenance)
router.put('/:id/close', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin', 'it', 'maintenance'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const { id } = req.params;
    const { rows } = await dbQuery("UPDATE tickets SET status='closed', closed_at=now() WHERE id=$1 RETURNING *", [id]);
    const result = rows[0] || { id, status: 'closed' };
    // Publish notification async
    pushTicketNotification('ticket_closed', { ticket: result });
    res.json(result);
});
// Analytics: jumlah tiket per bulan dan SLA compliance
router.get('/analytics', async (req, res) => {
    if (!userHasAnyRole(req, ['admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    // Bulanan: hanya 12 bulan terakhir
    const monthly = await dbQuery(`SELECT date_trunc('month', created_at) AS bulan,
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed
     FROM tickets
     WHERE created_at > now() - interval '1 year'
     GROUP BY 1 ORDER BY 1 DESC LIMIT 12;`);
    // SLA compliance per bulan: % tiket closed tepat waktu dari total tiket closed
    const compliance = await dbQuery(`SELECT t.id, t.created_at, t.closed_at, t.sla_id, s.resolution_time,
      date_trunc('month', t.created_at) AS bulan
     FROM tickets t
     LEFT JOIN sla s ON s.id = t.sla_id
     WHERE t.status = 'closed' AND t.created_at > now() - interval '1 year' AND t.sla_id IS NOT NULL AND t.closed_at IS NOT NULL`);
    // Hitung compliance
    const byMonth = {};
    for (const row of compliance.rows) {
        const month = row.bulan.toISOString().slice(0, 7);
        const diff = (new Date(row.closed_at).getTime() - new Date(row.created_at).getTime()) / 60000; // menit
        const ok = diff <= row.resolution_time;
        if (!byMonth[month])
            byMonth[month] = { total: 0, ok: 0 };
        byMonth[month].total += 1;
        if (ok)
            byMonth[month].ok += 1;
    }
    const slaComplianceGraph = Object.entries(byMonth).map(([bulan, v]) => ({ bulan, compliance: v.total ? Math.round(100 * v.ok / v.total) : 0 }));
    // Monthly ticket stat
    const monthlyStats = (monthly.rows || []).map((r) => ({
        bulan: r.bulan?.toISOString?.().slice(0, 7),
        total: Number(r.total || 0),
        closed: Number(r.closed || 0),
    }));
    res.json({ monthly: monthlyStats.reverse(), slaCompliance: slaComplianceGraph.reverse() });
});
// Endpoint publik: statistik bulanan tiket (tanpa login)
router.get('/public-analytics', async (_req, res) => {
    const monthly = await dbQuery(`SELECT date_trunc('month', created_at) AS bulan,
            COUNT(*) AS total
     FROM tickets
     WHERE created_at > now() - interval '1 year'
     GROUP BY 1 ORDER BY 1 DESC LIMIT 12;`);
    const monthlyStats = (monthly.rows || []).map((r) => ({
        bulan: r.bulan?.toISOString?.().slice(0, 7),
        total: Number(r.total || 0)
    }));
    res.json({ monthly: monthlyStats.reverse() });
});
// Endpoint untuk dash IT/Maintenance: jumlah tiket assigned/closed/selesai per bulan (user login)
router.get('/assigned-stats', async (req, res) => {
    const user_id = req.user?.sub;
    if (!userHasAnyRole(req, ['it', 'maintenance', 'admin', 'super-admin'])) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    // 12 bulan terakhir assigned to this user
    const rows = (await dbQuery(`SELECT date_trunc('month', created_at) AS bulan,
        COUNT(*) FILTER (WHERE assigned_to = $1) AS assigned,
        COUNT(*) FILTER (WHERE assigned_to = $1 AND status='closed') AS closed
      FROM tickets
      WHERE assigned_to = $1 AND created_at > now() - interval '1 year'
      GROUP BY 1 ORDER BY 1 DESC LIMIT 12`, [user_id])).rows;
    res.json({ items: (rows || []).map((r) => ({ bulan: r.bulan?.toISOString?.().slice(0, 7), assigned: Number(r.assigned), closed: Number(r.closed) })) });
});
export default router;
