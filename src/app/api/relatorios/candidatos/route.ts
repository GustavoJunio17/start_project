import { NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export interface TesteDetalhe {
  tipo: string
  template_id: string | null
  score: number | null
  resultado: Record<string, unknown> | null
  respostas_mc: Record<string, number | null>
  respostas_dissertativas: { questao_id: string; resposta: string }[]
}

export interface CandidatoRelatorio {
  id: string
  source: 'candidatura' | 'candidato'
  nome: string
  email: string
  vaga_titulo: string | null
  vaga_departamento: string | null
  status: string
  match_score: number | null
  score_logica: number | null
  score_vendas: number | null
  classificacao: 'ouro' | 'prata' | 'bronze' | null
  perfil_disc: { D: number; I: number; S: number; C: number } | null
  curriculo_url: string | null
  curriculo_nome: string | null
  testes: TesteDetalhe[]
  mensagem: string | null
}

function calcMatchScore(perfil: Record<string, number>, ideal: Record<string, number>): number {
  const diffs = ['D', 'I', 'S', 'C'].map(k => Math.abs((perfil[k] || 0) - (ideal[k] || 0)))
  return Math.max(0, Math.round(100 - diffs.reduce((a, b) => a + b, 0) / 4))
}

function toClassificacao(score: number): 'ouro' | 'prata' | 'bronze' | null {
  return score >= 85 ? 'ouro' : score >= 70 ? 'prata' : score >= 50 ? 'bronze' : null
}

export async function GET() {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!user.empresa_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const results: CandidatoRelatorio[] = []

  // 1. Candidatos internos da empresa
  const { rows: candidatos } = await pool.query(
    `SELECT c.id, c.nome_completo, c.email, c.status_candidatura, c.match_score,
            c.score_logica, c.score_vendas, c.classificacao, c.perfil_disc, c.curriculo_url,
            v.titulo AS vaga_titulo, v.departamento AS vaga_departamento
     FROM candidatos c
     LEFT JOIN vagas v ON v.id = c.vaga_id
     WHERE c.empresa_id = $1 AND c.status_candidatura != 'reprovado'`,
    [user.empresa_id],
  )

  for (const c of candidatos) {
    // Busca respostas de testes diretos do candidato
    const { rows: respostas } = await pool.query(
      `SELECT tipo, score, resultado FROM respostas_teste WHERE candidato_id = $1 ORDER BY created_at DESC`,
      [c.id],
    )

    const testesDetalhe: TesteDetalhe[] = respostas.map(r => ({
      tipo: r.tipo,
      template_id: null,
      score: r.score,
      resultado: r.resultado,
      respostas_mc: (r.resultado as any)?.respostas_mc ?? {},
      respostas_dissertativas: (r.resultado as any)?.respostas_dissertativas ?? [],
    }))

    results.push({
      id: c.id,
      source: 'candidato',
      nome: c.nome_completo,
      email: c.email,
      vaga_titulo: c.vaga_titulo,
      vaga_departamento: c.vaga_departamento,
      status: c.status_candidatura,
      match_score: c.match_score,
      score_logica: c.score_logica,
      score_vendas: c.score_vendas,
      classificacao: c.classificacao,
      perfil_disc: c.perfil_disc,
      curriculo_url: c.curriculo_url,
      curriculo_nome: null,
      testes: testesDetalhe,
      mensagem: null,
    })
  }

  // 2. Candidaturas do job board com testes respondidos
  const { rows: candidaturas } = await pool.query(
    `SELECT can.id, can.nome, can.email, can.status, (can.curriculo IS NOT NULL) AS has_curriculo, can.curriculo_nome, can.mensagem,
            v.titulo AS vaga_titulo, v.departamento AS vaga_departamento, v.perfil_disc_ideal,
            json_agg(
              json_build_object(
                'tipo', tt.tipo_teste,
                'template_id', tl.template_id,
                'resultado', tl.resultado
              ) ORDER BY tl.created_at
            ) FILTER (WHERE tl.respondido = true) AS testes_raw
     FROM candidaturas can
     JOIN vagas v ON v.id = can.vaga_id
     LEFT JOIN teste_links tl ON tl.candidatura_id = can.id AND tl.respondido = true
     LEFT JOIN templates_testes tt ON tt.id = tl.template_id
     WHERE v.empresa_id = $1 AND can.status != 'rejeito'
     GROUP BY can.id, can.nome, can.email, can.status, (can.curriculo IS NOT NULL), can.curriculo_nome, can.mensagem,
              v.titulo, v.departamento, v.perfil_disc_ideal`,
    [user.empresa_id],
  )

  for (const can of candidaturas) {
    const testesRaw: { tipo: string; template_id: string | null; resultado: Record<string, unknown> }[] = can.testes_raw ?? []
    if (!testesRaw.length) continue

    let perfil_disc: { D: number; I: number; S: number; C: number } | null = null
    let score_logica: number | null = null
    let score_vendas: number | null = null
    let match_score: number | null = null
    let classificacao: 'ouro' | 'prata' | 'bronze' | null = null
    const testesDetalhe: TesteDetalhe[] = []

    for (const t of testesRaw) {
      if (!t.resultado) continue

      if (t.tipo === 'disc') {
        const r = t.resultado as Record<string, number>
        if (r.D !== undefined) {
          perfil_disc = { D: r.D, I: r.I, S: r.S, C: r.C }
          if (can.perfil_disc_ideal) {
            match_score = calcMatchScore(perfil_disc, can.perfil_disc_ideal as Record<string, number>)
            classificacao = toClassificacao(match_score)
          }
          testesDetalhe.push({ tipo: 'disc', template_id: t.template_id ?? null, score: null, resultado: r, respostas_mc: {}, respostas_dissertativas: [] })
        }
      } else if (t.tipo === 'logica' || t.tipo === 'tecnico' || t.tipo === 'vendas') {
        const r = t.resultado as { score: number; acertos: number; total_mc: number; respostas_mc?: Record<string, number | null>; respostas_dissertativas?: { questao_id: string; resposta: string }[] }
        if (t.tipo === 'logica') score_logica = r.score ?? null
        if (t.tipo === 'vendas') score_vendas = r.score ?? null
        testesDetalhe.push({
          tipo: t.tipo,
          template_id: t.template_id ?? null,
          score: r.score ?? null,
          resultado: t.resultado,
          respostas_mc: r.respostas_mc ?? {},
          respostas_dissertativas: r.respostas_dissertativas ?? [],
        })
      }
    }

    results.push({
      id: can.id,
      source: 'candidatura',
      nome: can.nome,
      email: can.email,
      vaga_titulo: can.vaga_titulo,
      vaga_departamento: can.vaga_departamento,
      status: can.status,
      match_score,
      score_logica,
      score_vendas,
      classificacao,
      perfil_disc,
      curriculo_url: can.has_curriculo ? `/api/candidaturas/${can.id}/curriculo` : null,
      curriculo_nome: can.curriculo_nome,
      testes: testesDetalhe,
      mensagem: can.mensagem,
    })
  }

  return NextResponse.json(results)
}
