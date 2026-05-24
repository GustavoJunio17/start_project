import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getServerUser } from '@/lib/auth/session'

interface TesteInput {
  tipo: string
  score: number | null
  resultado: Record<string, unknown> | null
  respostas_dissertativas: { questao_id: string; resposta: string }[]
}

interface CandidatoInput {
  id: string
  nome: string
  email: string
  cargo: string | null
  match_score: number | null
  classificacao: string | null
  perfil_disc: { D: number; I: number; S: number; C: number } | null
  score_logica: number | null
  score_vendas: number | null
  testes: TesteInput[]
  curriculo_url: string | null
  mensagem: string | null
}

export async function POST(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!user.empresa_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY não configurada no servidor' }, { status: 500 })

  const { candidato }: { candidato: CandidatoInput } = await request.json()
  if (!candidato) return NextResponse.json({ error: 'Dados do candidato não informados' }, { status: 400 })

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const discTexto = candidato.perfil_disc
    ? `Perfil DISC: D=${candidato.perfil_disc.D}% | I=${candidato.perfil_disc.I}% | S=${candidato.perfil_disc.S}% | C=${candidato.perfil_disc.C}%`
    : 'Perfil DISC: não avaliado'

  const scoresTexto = [
    candidato.match_score !== null ? `Match com a vaga: ${candidato.match_score}%` : null,
    candidato.score_logica !== null ? `Raciocínio lógico: ${candidato.score_logica}%` : null,
    candidato.score_vendas !== null ? `Perfil de vendas: ${candidato.score_vendas}%` : null,
  ].filter(Boolean).join(' | ')

  const testesTexto = candidato.testes.map(t => {
    let texto = `- Teste de ${t.tipo}`
    if (t.score !== null) texto += `: ${t.score}% de acertos`
    if (t.tipo === 'disc' && t.resultado) {
      const r = t.resultado as Record<string, number>
      texto += `: D=${r.D}% I=${r.I}% S=${r.S}% C=${r.C}%`
    }
    if (t.respostas_dissertativas?.length) {
      texto += `\n  Respostas abertas:\n` + t.respostas_dissertativas.map(rd => `    - "${rd.resposta}"`).join('\n')
    }
    return texto
  }).join('\n') || 'Nenhum teste detalhado disponível.'

  const curriculoTexto = candidato.curriculo_url
    ? `O candidato possui currículo enviado (${candidato.curriculo_url}).`
    : 'Candidato não enviou currículo.'

  const mensagemTexto = candidato.mensagem
    ? `Mensagem de apresentação: "${candidato.mensagem}"`
    : ''

  const classificacaoAtual = candidato.classificacao || 'não classificado'

  const prompt = `Você é um especialista em recrutamento e seleção. Analise o seguinte candidato e gere um parecer profissional completo.

CANDIDATO: ${candidato.nome}
EMAIL: ${candidato.email}
CARGO/VAGA: ${candidato.cargo || 'Não especificado'}
CLASSIFICAÇÃO: ${classificacaoAtual.toUpperCase()}
${scoresTexto ? `SCORES: ${scoresTexto}` : ''}
${discTexto}

TESTES REALIZADOS:
${testesTexto}

${curriculoTexto}
${mensagemTexto}

Com base nesses dados, forneça uma análise profissional estruturada. Responda SOMENTE com JSON válido (sem markdown, sem \`\`\`json):
{
  "resumo": "2-3 frases explicando o perfil geral do candidato e por que tem essa classificação",
  "pontos_fortes": ["ponto 1", "ponto 2", "ponto 3"],
  "pontos_atencao": ["ponto 1", "ponto 2"],
  "recomendacao": "uma frase com recomendação objetiva sobre contratar ou avançar no processo",
  "perfil_disc_interpretacao": "interpretação do perfil DISC deste candidato (se disponível)"
}`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()

    let parsed: {
      resumo: string
      pontos_fortes: string[]
      pontos_atencao: string[]
      recomendacao: string
      perfil_disc_interpretacao: string
    }

    try {
      parsed = JSON.parse(text)
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) return NextResponse.json({ error: 'Resposta inválida da IA' }, { status: 500 })
      parsed = JSON.parse(jsonMatch[0])
    }

    return NextResponse.json({ analise: { candidato_id: candidato.id, ...parsed } })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido'
    return NextResponse.json({ error: `Erro na API Gemini: ${msg}` }, { status: 500 })
  }
}
