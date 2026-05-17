require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const fs = require('fs')
const path = require('path')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function run() {
  const client = await pool.connect()
  const sql = fs.readFileSync(
    path.join(__dirname, '../database/migration_user_empresas.sql'),
    'utf8',
  )

  try {
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('COMMIT')
    console.log('✅ migration_user_empresas.sql aplicado com sucesso')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('❌ Erro ao aplicar migration:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

run()
