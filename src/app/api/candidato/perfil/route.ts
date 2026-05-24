import { NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export async function GET() {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (user.role !== 'candidato') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const [userRow, formacoes, experiencias, preferencias] = await Promise.all([
    pool.query(
      'SELECT cpf, data_nascimento, cidade, estado, linkedin_url FROM users WHERE id = $1',
      [user.id],
    ),
    pool.query(
      'SELECT id, instituicao, curso, grau, status_formacao, data_inicio, data_conclusao FROM candidato_formacoes WHERE user_id = $1 ORDER BY created_at',
      [user.id],
    ),
    pool.query(
      'SELECT id, empresa, cargo, tipo, data_inicio, data_fim, trabalha_atualmente, descricao FROM candidato_experiencias WHERE user_id = $1 ORDER BY created_at',
      [user.id],
    ),
    pool.query(
      'SELECT area_desejada, modalidade, pretensao_salarial, disponibilidade, tipo_vaga FROM candidato_preferencias WHERE user_id = $1',
      [user.id],
    ),
  ])

  return NextResponse.json({
    dados_pessoais: userRow.rows[0] ?? {},
    formacoes: formacoes.rows,
    experiencias: experiencias.rows,
    preferencias: preferencias.rows[0] ?? {},
  })
}
