require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function migrate() {
  const client = await pool.connect()
  try {
    console.log('Criando tabela observacoes_candidato...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS observacoes_candidato (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        empresa_id    UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
        autor_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        candidatura_id UUID REFERENCES candidaturas(id) ON DELETE CASCADE,
        candidato_id  UUID REFERENCES candidatos(id) ON DELETE CASCADE,
        texto         TEXT NOT NULL,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT chk_observacao_ref CHECK (
          candidatura_id IS NOT NULL OR candidato_id IS NOT NULL
        )
      );

      CREATE INDEX IF NOT EXISTS idx_obs_candidatura ON observacoes_candidato(candidatura_id);
      CREATE INDEX IF NOT EXISTS idx_obs_candidato   ON observacoes_candidato(candidato_id);
      CREATE INDEX IF NOT EXISTS idx_obs_empresa     ON observacoes_candidato(empresa_id);
    `)
    console.log('✓ Tabela observacoes_candidato criada com sucesso.')
  } catch (err) {
    console.error('Erro na migração:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
