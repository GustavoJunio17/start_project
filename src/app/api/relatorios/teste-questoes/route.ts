import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export interface QuestaoComResposta {
  id: string
  pergunta: string
  tipo_questao: 'multipla_escolha' | 'dissertativa'
  opcoes: { texto: string; correta: boolean }[] | null
  resposta_candidato: string | null
}

export async function GET(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const templateId = request.nextUrl.searchParams.get('template_id')
  if (!templateId) return NextResponse.json({ error: 'template_id obrigatório' }, { status: 400 })

  const { rows: templates } = await pool.query(
    `SELECT questoes_ids FROM templates_testes WHERE id = $1`,
    [templateId],
  )

  if (!templates[0]) return NextResponse.json({ error: 'Template não encontrado' }, { status: 404 })

  const questoesIds: string[] = templates[0].questoes_ids ?? []
  if (!questoesIds.length) return NextResponse.json([])

  const { rows: questoes } = await pool.query(
    `SELECT id, pergunta, tipo_questao, opcoes FROM questoes WHERE id = ANY($1) ORDER BY created_at`,
    [questoesIds],
  )

  return NextResponse.json(questoes)
}
