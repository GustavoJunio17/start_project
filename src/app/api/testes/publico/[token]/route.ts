import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db/pool'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT tl.id, tl.respondido, tl.expires_at,
              tt.nome AS template_nome, tt.questoes_ids, tt.tipo_teste,
              COALESCE(c.nome, cand.nome_completo) AS nome, 'candidato' AS tipo
       FROM teste_links tl
       JOIN templates_testes tt ON tt.id = tl.template_id
       LEFT JOIN candidaturas c ON c.id = tl.candidatura_id
       LEFT JOIN candidatos cand ON cand.id = tl.candidato_id
       WHERE tl.token = $1
       UNION ALL
       SELECT ctl.id, ctl.respondido, ctl.expires_at,
              tt.nome AS template_nome, tt.questoes_ids, tt.tipo_teste,
              col.nome AS nome, 'colaborador' AS tipo
       FROM colaborador_teste_links ctl
       JOIN templates_testes tt ON tt.id = ctl.template_id
       JOIN colaboradores col ON col.id = ctl.colaborador_id
       WHERE ctl.token = $1
     ) combined LIMIT 1`,
    [token],
  )

  if (rows.length === 0) return NextResponse.json({ error: 'Link não encontrado' }, { status: 404 })

  const link = rows[0]
  if (link.respondido) return NextResponse.json({ error: 'Este teste já foi respondido' }, { status: 410 })
  if (new Date(link.expires_at) < new Date()) return NextResponse.json({ error: 'Este link expirou' }, { status: 410 })

  let questoes: any[]

  if (link.tipo_teste === 'disc') {
    const { rows: qs } = await pool.query(
      `SELECT id, pergunta, opcoes FROM questoes_disc WHERE id = ANY($1)`,
      [link.questoes_ids],
    )
    questoes = (link.questoes_ids as string[])
      .map((id: string) => qs.find((q: any) => q.id === id))
      .filter(Boolean)
      .map((q: any) => ({ ...q, tipo_questao: 'disc' }))
  } else {
    const { rows: qs } = await pool.query(
      `SELECT id, pergunta, tipo_questao, opcoes FROM questoes WHERE id = ANY($1)`,
      [link.questoes_ids],
    )
    questoes = (link.questoes_ids as string[])
      .map((id: string) => qs.find((q: any) => q.id === id))
      .filter(Boolean)
  }

  return NextResponse.json({
    nome: link.nome,
    tipo: link.tipo,
    tipo_teste: link.tipo_teste,
    template_nome: link.template_nome,
    questoes,
  })
}
