import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db/pool'

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const { respostas } = await request.json()

  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT id, respondido, expires_at, 'candidato' AS tipo, NULL::uuid AS colaborador_id,
              tl.template_id
       FROM teste_links tl WHERE token = $1
       UNION ALL
       SELECT id, respondido, expires_at, 'colaborador' AS tipo, colaborador_id,
              ctl.template_id
       FROM colaborador_teste_links ctl WHERE token = $1
     ) combined LIMIT 1`,
    [token],
  )

  if (rows.length === 0) return NextResponse.json({ error: 'Link não encontrado' }, { status: 404 })
  const link = rows[0]
  if (link.respondido) return NextResponse.json({ error: 'Já respondido' }, { status: 400 })
  if (new Date(link.expires_at) < new Date()) return NextResponse.json({ error: 'Link expirado' }, { status: 400 })

  const { rows: [template] } = await pool.query(
    `SELECT tipo_teste, questoes_ids FROM templates_testes WHERE id = $1`,
    [link.template_id],
  )

  const table = link.tipo === 'colaborador' ? 'colaborador_teste_links' : 'teste_links'

  if (template.tipo_teste === 'disc') {
    const counts = { D: 0, I: 0, S: 0, C: 0 }
    const dims = Object.values(respostas) as string[]
    dims.forEach(d => {
      if (d === 'D' || d === 'I' || d === 'S' || d === 'C') counts[d]++
    })
    const total = dims.length || 1
    const perfil = {
      D: Math.round((counts.D / total) * 100),
      I: Math.round((counts.I / total) * 100),
      S: Math.round((counts.S / total) * 100),
      C: Math.round((counts.C / total) * 100),
    }

    await pool.query(
      `UPDATE ${table} SET respondido = true, resultado = $1 WHERE id = $2`,
      [JSON.stringify(perfil), link.id],
    )

    if (link.tipo === 'colaborador' && link.colaborador_id) {
      await pool.query(
        `UPDATE colaboradores SET perfil_disc = $1 WHERE id = $2`,
        [JSON.stringify(perfil), link.colaborador_id],
      )
    }

    return NextResponse.json({ success: true, perfil })
  }

  // logica ou tecnico: calcula score por acertos em multipla_escolha
  const { rows: questoes } = await pool.query(
    `SELECT id, tipo_questao, opcoes FROM questoes WHERE id = ANY($1)`,
    [template.questoes_ids],
  )

  let acertos = 0
  let totalMC = 0

  for (const q of questoes) {
    if (q.tipo_questao !== 'multipla_escolha') continue
    totalMC++
    const respostaIdx = respostas[q.id]
    if (respostaIdx === undefined || respostaIdx === null) continue
    const opcoes = q.opcoes as { texto: string; correta: boolean }[]
    const escolhida = opcoes[Number(respostaIdx)]
    if (escolhida?.correta) acertos++
  }

  const score = totalMC > 0 ? Math.round((acertos / totalMC) * 100) : null

  const resultado = {
    tipo_teste: template.tipo_teste,
    acertos,
    total_mc: totalMC,
    score,
    respostas_dissertativas: questoes
      .filter((q: any) => q.tipo_questao === 'dissertativa')
      .map((q: any) => ({ questao_id: q.id, resposta: respostas[q.id] ?? '' })),
  }

  await pool.query(
    `UPDATE ${table} SET respondido = true, resultado = $1 WHERE id = $2`,
    [JSON.stringify(resultado), link.id],
  )

  return NextResponse.json({ success: true, score, acertos, total: totalMC })
}
