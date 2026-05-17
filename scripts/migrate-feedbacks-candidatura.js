require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('🔄 Adicionando candidatura_id na tabela feedbacks...\n');

    await client.query(`
      ALTER TABLE feedbacks
        ADD COLUMN IF NOT EXISTS candidatura_id UUID REFERENCES candidaturas(id) ON DELETE CASCADE;
    `);

    console.log('✅ Migração concluída: feedbacks.candidatura_id adicionado.');
  } catch (error) {
    console.error('❌ Erro na migração:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
