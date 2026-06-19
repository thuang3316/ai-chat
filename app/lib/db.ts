import 'server-only'
import { Pool } from 'pg'

// A single shared connection pool. In dev, Next.js clears the module cache on
// every hot reload, which would otherwise leak a new Pool each time — so we
// stash it on globalThis.
const globalForPg = globalThis as unknown as { pgPool?: Pool }

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // Neon and most hosted Postgres require SSL. `rejectUnauthorized: false`
    // is fine for serverless Postgres providers that use shared certs.
    ssl: { rejectUnauthorized: false },
  })

if (process.env.NODE_ENV !== 'production') globalForPg.pgPool = pool

/** Run a parameterized query and return the typed rows. */
export async function query<T>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await pool.query(text, params)
  return result.rows as T[]
}
