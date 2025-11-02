import { pgPool } from '../config/database.js';
// Helper sederhana untuk menjalankan query
export async function dbQuery(text, params) {
    const res = await pgPool.query(text, params);
    return { rows: res.rows };
}
