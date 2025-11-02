import { pgPool } from '../config/database.js';

// Helper sederhana untuk menjalankan query
export async function dbQuery<T = any>(text: string, params?: any[]): Promise<{ rows: T[] }> {
	const res = await pgPool.query(text, params);
	return { rows: res.rows as T[] };
}
