require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function migrate() {
  const client = await pool.connect()
  try {
    console.log('Adicionando coluna departamentos na tabela convites...')
    await client.query(`
      ALTER TABLE convites
      ADD COLUMN IF NOT EXISTS departamentos UUID[] DEFAULT '{}';
    `)
    console.log('✓ Coluna departamentos adicionada com sucesso.')
  } catch (err) {
    console.error('Erro na migração:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
