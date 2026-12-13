import { neon } from '@neondatabase/serverless';

function getSql() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw new Error('CUSTOMERS_DATABASE_NOT_CONFIGURED');
  return neon(connectionString);
}

let schemaPromise: Promise<unknown> | undefined;

async function ensureSchema() {
  if (!schemaPromise) {
    const sql = getSql();
    schemaPromise = sql`
      CREATE TABLE IF NOT EXISTS ollits_customers (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name VARCHAR(120),
        image TEXT,
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
  }
  await schemaPromise;
}

export async function upsertCustomer({ email, name, image }: { email: string; name?: string | null; image?: string | null }) {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO ollits_customers (id, email, name, image)
    VALUES (${`google:${email.toLowerCase()}`}, ${email.toLowerCase()}, ${name || null}, ${image || null})
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, image = EXCLUDED.image, last_seen_at = NOW()
  `;
}

export async function listCustomers() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT email, name, image, last_seen_at, created_at
    FROM ollits_customers
    ORDER BY last_seen_at DESC
  `;
  return rows.map((row: Record<string, unknown>) => ({
    email: String(row.email),
    name: row.name ? String(row.name) : null,
    image: row.image ? String(row.image) : null,
    lastSeenAt: new Date(String(row.last_seen_at)).toISOString(),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }));
}
