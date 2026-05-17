require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function migrate() {
  const client = await pool.connect()
  try {
    console.log('Adicionando colunas à tabela agendamentos...')
    await client.query(`
      ALTER TABLE agendamentos
        ADD COLUMN IF NOT EXISTS candidatura_id UUID REFERENCES candidaturas(id) ON DELETE CASCADE,
        ADD COLUMN IF NOT EXISTS candidato_id   UUID REFERENCES candidatos(id) ON DELETE CASCADE,
        ADD COLUMN IF NOT EXISTS gestor_responsavel_id UUID REFERENCES users(id) ON DELETE SET NULL,
        ADD COLUMN IF NOT EXISTS link_reuniao   TEXT,
        ADD COLUMN IF NOT EXISTS endereco       TEXT,
        ADD COLUMN IF NOT EXISTS observacoes    TEXT,
        ADD COLUMN IF NOT EXISTS status         TEXT NOT NULL DEFAULT 'agendado';

      CREATE INDEX IF NOT EXISTS idx_agend_candidatura ON agendamentos(candidatura_id);
      CREATE INDEX IF NOT EXISTS idx_agend_candidato   ON agendamentos(candidato_id);
      CREATE INDEX IF NOT EXISTS idx_agend_empresa     ON agendamentos(empresa_id);
    `)
    console.log('✓ Colunas adicionadas com sucesso.')
  } catch (err) {
    console.error('Erro na migração:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
