import { Pool } from 'pg'

// Postgres local (docker/dev) não aceita SSL; Supabase e afins exigem.
const isLocal = /@(localhost|127\.0\.0\.1|postgres|db)[:/]/.test(
  process.env.DATABASE_URL ?? '',
)

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 30000,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
})

export default pool
