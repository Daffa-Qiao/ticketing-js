import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
// Skrip sederhana untuk menjalankan semua file SQL di folder migrations
async function run() {
    const migrationsDir = path.join(process.cwd(), 'src', 'db', 'migrations');
    const files = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort();
    const makePool = () => {
        const connectionString = process.env.DATABASE_URL;
        return connectionString
            ? new Pool({ connectionString })
            : new Pool({
                host: process.env.PGHOST || '127.0.0.1',
                port: Number(process.env.PGPORT || 5432),
                user: process.env.PGUSER || 'postgres',
                password: process.env.PGPASSWORD || 'postgres',
                database: (process.env.PGDATABASE || 'ticketing').trim(),
            });
    };
    let pool = makePool();
    try {
        await pool.query('SELECT 1');
    }
    catch (err) {
        if (err?.code === '3D000') {
            // Buat koneksi ke DB default 'postgres' untuk membuat DB target
            const url = process.env.DATABASE_URL;
            if (url) {
                const adminUrl = url.replace(/\/(.+?)(\?|$)/, '/postgres$2');
                const adminPool = new Pool({ connectionString: adminUrl });
                await adminPool
                    .query(`CREATE DATABASE ${(process.env.PGDATABASE || 'ticketing').trim()};`)
                    .catch(() => { });
                await adminPool.end();
            }
            else {
                const adminPool = new Pool({
                    host: process.env.PGHOST || '127.0.0.1',
                    port: Number(process.env.PGPORT || 5432),
                    user: process.env.PGUSER || 'postgres',
                    password: process.env.PGPASSWORD || 'postgres',
                    database: 'postgres',
                });
                await adminPool
                    .query(`CREATE DATABASE ${(process.env.PGDATABASE || 'ticketing').trim()};`)
                    .catch(() => { });
                await adminPool.end();
            }
            await pool.end();
            pool = makePool();
        }
        else {
            throw err;
        }
    }
    for (const file of files) {
        const full = path.join(migrationsDir, file);
        const sql = fs.readFileSync(full, 'utf8');
        // eslint-disable-next-line no-console
        console.log('Menjalankan migrasi:', file);
        await pool.query(sql);
    }
    // eslint-disable-next-line no-console
    console.log('Selesai menjalankan migrasi.');
    // Tutup koneksi pool setelah migrasi selesai
    await pool.end();
}
run()
    .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Gagal menjalankan migrasi:', err);
    process.exit(1);
})
    .finally(async () => { });
