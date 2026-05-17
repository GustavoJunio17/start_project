'use client'

import { useEffect, useState, use, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface OpcaoDisc {
  texto: string
  dimensao: 'D' | 'I' | 'S' | 'C'
}

interface OpcaoMC {
  texto: string
  correta: boolean
}

interface Questao {
  id: string
  pergunta: string
  // tipo_questao: 'disc' para DISC, 'multipla_escolha' | 'dissertativa' para os demais
  tipo_questao: 'disc' | 'multipla_escolha' | 'dissertativa'
  opcoes: (OpcaoDisc | OpcaoMC)[]
}

type TipoTeste = 'disc' | 'logica' | 'tecnico'
type PageState = 'loading' | 'error' | 'test' | 'done'

function ResponderTesteInner({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const searchParams = useSearchParams()
  const router = useRouter()
  const nextTokens = searchParams.get('next')?.split(',').filter(Boolean) ?? []

  const [pageState, setPageState] = useState<PageState>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [candidatoNome, setCandidatoNome] = useState('')
  const [templateNome, setTemplateNome] = useState('')
  const [tipoTeste, setTipoTeste] = useState<TipoTeste>('disc')
  const [tipoParticipante, setTipoParticipante] = useState<'candidato' | 'colaborador'>('candidato')
  const [questoes, setQuestoes] = useState<Questao[]>([])
  const [current, setCurrent] = useState(0)
  // DISC: { questaoId: 'D'|'I'|'S'|'C' }
  // Múltipla escolha: { questaoId: opcaoIndex (number) }
  // Dissertativa: { questaoId: texto }
  const [respostas, setRespostas] = useState<Record<string, unknown>>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`/api/testes/publico/${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setErrorMsg(data.error); setPageState('error'); return }
        setCandidatoNome(data.nome || data.candidato_nome || '')
        setTemplateNome(data.template_nome)
        if (data.tipo) setTipoParticipante(data.tipo)
        if (data.tipo_teste) setTipoTeste(data.tipo_teste)
        setQuestoes(data.questoes)
        setPageState('test')
      })
      .catch(() => { setErrorMsg('Erro ao carregar o teste.'); setPageState('error') })
  }, [token])

  const questao = questoes[current]
  const totalQ = questoes.length
  const progress = totalQ > 0 ? Math.round(((current) / totalQ) * 100) : 0
  const answered = Object.keys(respostas).length
  const allAnswered = answered === totalQ

  const isAnswered = (q: Questao) => {
    if (!q) return false
    const r = respostas[q.id]
    if (q.tipo_questao === 'dissertativa') return typeof r === 'string' && (r as string).trim().length > 0
    return r !== undefined && r !== null && r !== ''
  }

  const allRequiredAnswered = questoes.every(q => {
    if (q.tipo_questao === 'dissertativa') return true // dissertativa é opcional para avançar
    return respostas[q.id] !== undefined && respostas[q.id] !== null && respostas[q.id] !== ''
  })

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/testes/publico/${token}/responder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ respostas }),
      })
      if (res.ok) setPageState('done')
      else {
        const d = await res.json()
        setErrorMsg(d.error || 'Erro ao enviar respostas')
        setPageState('error')
      }
    } catch {
      setErrorMsg('Erro ao enviar respostas')
      setPageState('error')
    } finally {
      setSubmitting(false)
    }
  }

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-[#080d1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-white">
          <Loader2 className="w-10 h-10 animate-spin text-[#00D4FF]" />
          <p className="text-muted-foreground">Carregando teste...</p>
        </div>
      </div>
    )
  }

  if (pageState === 'error') {
    const jaRespondido = errorMsg.includes('respondido')
    return (
      <div className="min-h-screen bg-[#080d1a] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto">
            <span className="text-3xl">⚠️</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">
              {jaRespondido ? 'Teste já realizado' : 'Link inválido'}
            </h1>
            <p className="text-muted-foreground">{errorMsg}</p>
          </div>
          {nextTokens.length > 0 ? (
            <button
              onClick={() => {
                const [next, ...rest] = nextTokens
                const query = rest.length > 0 ? `?next=${rest.join(',')}` : ''
                router.push(`/testes/responder/${next}${query}`)
              }}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Continuar para o próximo teste →
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl border border-white/10 text-gray-300 text-sm font-semibold hover:bg-white/5 transition-colors"
              >
                ← Voltar
              </button>
              <a
                href="/candidato/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Ir para meu painel
              </a>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (pageState === 'done') {
    return (
      <div className="min-h-screen bg-[#080d1a] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Teste concluído!</h1>
            <p className="text-muted-foreground">
              Obrigado, <strong className="text-white">{candidatoNome}</strong>.<br />
              Suas respostas foram registradas com sucesso.
            </p>
          </div>
          {nextTokens.length > 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Há mais {nextTokens.length} teste{nextTokens.length > 1 ? 's' : ''} para completar.
              </p>
              <button
                onClick={() => {
                  const [next, ...rest] = nextTokens
                  const query = rest.length > 0 ? `?next=${rest.join(',')}` : ''
                  router.push(`/testes/responder/${next}${query}`)
                }}
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Continuar para o próximo teste →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {tipoParticipante === 'colaborador'
                  ? tipoTeste === 'disc'
                    ? 'Seu perfil DISC foi atualizado. Acesse a plataforma para ver seus resultados.'
                    : 'Suas respostas foram enviadas para análise da empresa.'
                  : tipoTeste === 'disc'
                    ? 'O resultado será analisado pela empresa e você será notificado em breve.'
                    : 'Suas respostas foram enviadas. A empresa entrará em contato em breve.'
                }
              </p>
              <a
                href={tipoParticipante === 'colaborador' ? '/auth/login' : '/candidato/dashboard'}
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                {tipoParticipante === 'colaborador' ? 'Acessar minha área' : 'Ir para meu painel'}
              </a>
            </div>
          )}
        </div>
      </div>
    )
  }

  const tipoLabel: Record<TipoTeste, string> = {
    disc: 'Perfil Comportamental',
    logica: 'Raciocínio Lógico',
    tecnico: 'Avaliação Técnica',
  }

  return (
    <div className="min-h-screen bg-[#080d1a] flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">START PRO · {tipoLabel[tipoTeste]}</p>
            <p className="text-sm font-medium text-white">{templateNome}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground capitalize">{tipoParticipante}</p>
            <p className="text-sm text-white font-medium">{candidatoNome}</p>
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-white/10">
        <div
          className="h-1 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="max-w-2xl w-full space-y-8">
          {/* Counter */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Pergunta <span className="text-white font-semibold">{current + 1}</span> de <span className="text-white font-semibold">{totalQ}</span>
            </span>
            <span className="text-sm text-muted-foreground">
              {answered} de {totalQ} respondidas
            </span>
          </div>

          {/* Question */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
            <div className="flex items-start justify-between gap-3 mb-2">
              <p className="text-lg md:text-xl font-medium text-white leading-relaxed">
                {questao?.pergunta}
              </p>
              {questao?.tipo_questao === 'dissertativa' && (
                <span className="flex-shrink-0 text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 mt-1">Dissertativa</span>
              )}
            </div>
          </div>

          {/* Options */}
          {questao?.tipo_questao === 'dissertativa' ? (
            <div>
              <textarea
                value={(respostas[questao.id] as string) || ''}
                onChange={(e) => setRespostas(prev => ({ ...prev, [questao.id]: e.target.value }))}
                rows={5}
                placeholder="Digite sua resposta aqui..."
                className="w-full px-5 py-4 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder-gray-500 resize-none focus:outline-none focus:border-[#00D4FF]/50 transition-all"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {questao?.opcoes.map((op, i) => {
                const isDisc = questao.tipo_questao === 'disc'
                const selected = isDisc
                  ? respostas[questao.id] === (op as OpcaoDisc).dimensao
                  : respostas[questao.id] === i

                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (isDisc) {
                        setRespostas(prev => ({ ...prev, [questao.id]: (op as OpcaoDisc).dimensao }))
                      } else {
                        setRespostas(prev => ({ ...prev, [questao.id]: i }))
                      }
                    }}
                    className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 ${
                      selected
                        ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-white'
                        : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/30 hover:bg-white/10'
                    }`}
                  >
                    <span className="font-medium">{op.texto}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              className="text-muted-foreground hover:text-white gap-2"
              disabled={current === 0}
              onClick={() => setCurrent(c => c - 1)}
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </Button>

            {current < totalQ - 1 ? (
              <Button
                className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF] hover:opacity-90 gap-2 px-6"
                disabled={questao?.tipo_questao !== 'dissertativa' && !isAnswered(questao)}
                onClick={() => setCurrent(c => c + 1)}
              >
                Próxima <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                className="bg-gradient-to-r from-green-500 to-green-600 hover:opacity-90 px-8"
                disabled={!allRequiredAnswered || submitting}
                onClick={handleSubmit}
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar Respostas'}
              </Button>
            )}
          </div>

          {/* Dots navigation */}
          {totalQ <= 30 && (
            <div className="flex justify-center gap-1.5 flex-wrap pt-2">
              {questoes.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setCurrent(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    i === current
                      ? 'bg-[#00D4FF] w-6'
                      : isAnswered(q)
                      ? 'bg-[#00D4FF]/40'
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ResponderTestePage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#080d1a] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#00D4FF]" />
      </div>
    }>
      <ResponderTesteInner params={params} />
    </Suspense>
  )
}
