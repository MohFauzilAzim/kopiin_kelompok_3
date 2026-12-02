import pg from "pg";

const { Pool } = pg;
let pool;

function convertSql(sql) {
  let index = 0;
  return sql
    .replace(/`([^`]+)`/g, '"$1"')
    .replace(/\?/g, () => `$${++index}`);
}

async function execute(sql, params = []) {
  const columnsMatch = sql.match(/^SHOW\s+COLUMNS\s+FROM\s+["`]?([\w]+)["`]?\s*$/i);

  if (columnsMatch) {
    const result = await pool.query(
      `SELECT column_name AS "Field"
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1
       ORDER BY ordinal_position`,
      [columnsMatch[1]]
    );
    return [result.rows];
  }

  const result = await pool.query(convertSql(sql), params);
  return [result.rows];
}

export function db() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;

    if (!connectionString) {
      throw new Error(
        "DATABASE_URL belum dikonfigurasi. Isi connection string PostgreSQL dari Supabase di .env.local."
      );
    }

    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }

  return { query: execute, execute };
}
