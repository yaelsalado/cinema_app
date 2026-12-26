import { pool } from '#lib/server/db/db.ts';

export async function load() {
    const result = await pool.query('SELECT NOW() AS hora');
    return { hora: result.rows[0].hora };
}