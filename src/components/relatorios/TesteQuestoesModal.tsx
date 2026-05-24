'use client'

import { useEffect, useState } from 'react'
import { X, Loader2, CheckCircle2, XCircle, MessageSquare, ListChecks } from 'lucide-react'
import type { TesteDetalhe } from '@/app/api/relatorios/candidatos/route'

interface Questao {
  id: string
  pergunta: string
  tipo_questao: 'multipla_escolha' | 'dissertativa'
  opcoes: { texto: string; correta: boolean }[] | null
}

const TIPO_LABELS: Record<string, string> = {
  logica: 'Raciocínio Lógico',
  tecnico: 'Técnico',
  vendas: 'Perfil de Vendas',
  atendimento: 'Atendimento',
}

interface Props {
  teste: TesteDetalhe
  nomeCandidato: string
  onClose: () => void
}

export function TesteQuestoesModal({ teste, nomeCandidato, onClose }: Props) {
  const [questoes, setQuestoes] = useState<Questao[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  const respostasDisc = new Map(
    teste.respostas_dissertativas.map(r => [r.questao_id, r.resposta])
  )
  const respostasMC = teste.respostas_mc ?? {}

  useEffect(() => {
    if (!teste.template_id) {
      setErro('Não foi possível carregar as questões deste teste.')
      setLoading(false)
      return
    }
    fetch(`/api/relatorios/teste-questoes?template_id=${teste.template_id}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setQuestoes(data)
        else setErro(data.error || 'Erro ao carregar questões')
      })
      .catch(() => setErro('Erro de conexão'))
      .finally(() => setLoading(false))
  }, [teste.template_id])

  const label = TIPO_LABELS[teste.tipo] || teste.tipo

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0d1130] border border-[#1e2a5e] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2a5e] shrink-0">
          <div>
            <h2 className="text-base font-bold text-white">Teste — {label}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{nomeCandidato}</p>
          </div>
          <div className="flex items-center gap-3">
            {teste.score !== null && (
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                teste.score >= 70 ? 'bg-emerald-500/20 text-emerald-400' :
                teste.score >= 50 ? 'bg-amber-500/20 text-amber-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {teste.score}% de acertos
              </span>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="overflow-y-auto flex-1 px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" /> Carregando questões...
            </div>
          ) : erro ? (
            <div className="py-8 text-center text-red-400 text-sm">{erro}</div>
          ) : questoes.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-sm">Nenhuma questão encontrada.</div>
          ) : (
            <div className="space-y-5">
              {questoes.map((q, i) => {
                const respostaDissertativa = respostasDisc.get(q.id)
                const idxEscolhido = respostasMC[q.id] ?? null
                const temRespostaMC = Object.keys(respostasMC).length > 0
                return (
                  <div key={q.id} className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4 space-y-3">
                    {/* Pergunta */}
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-[#1e2a5e] flex items-center justify-center text-xs font-bold text-gray-400">
                        {i + 1}
                      </span>
                      <p className="text-sm text-white leading-relaxed">{q.pergunta}</p>
                    </div>

                    {/* Múltipla escolha */}
                    {q.tipo_questao === 'multipla_escolha' && q.opcoes && (
                      <div className="space-y-2 pl-9">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                          <ListChecks className="w-3.5 h-3.5" />
                          Alternativas
                        </div>
                        {q.opcoes.map((op, j) => {
                          const foiEscolhida = temRespostaMC && idxEscolhido === j
                          const errou = foiEscolhida && !op.correta

                          let cls = 'border-[#1e2a5e] bg-[#0a0e27] text-gray-400'
                          if (op.correta) cls = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          if (errou) cls = 'border-red-500/40 bg-red-500/10 text-red-300'

                          return (
                            <div key={j} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-sm transition-all ${cls}`}>
                              {op.correta
                                ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                : errou
                                  ? <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                                  : <XCircle className="w-3.5 h-3.5 text-gray-600 shrink-0" />}
                              {op.texto}
                              <div className="ml-auto flex items-center gap-2">
                                {foiEscolhida && (
                                  <span className={`text-xs font-medium ${op.correta ? 'text-emerald-500' : 'text-red-400'}`}>
                                    Candidato escolheu
                                  </span>
                                )}
                                {op.correta && <span className="text-xs font-medium text-emerald-500">Correta</span>}
                              </div>
                            </div>
                          )
                        })}
                        {!temRespostaMC && (
                          <p className="text-xs text-gray-600 mt-1 pl-1">
                            * Alternativa escolhida não registrada (resposta anterior ao rastreamento).
                          </p>
                        )}
                      </div>
                    )}

                    {/* Dissertativa */}
                    {q.tipo_questao === 'dissertativa' && (
                      <div className="pl-9 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Resposta do candidato
                        </div>
                        {respostaDissertativa ? (
                          <div className="bg-[#0a0e27] border border-[#1e2a5e] rounded-lg p-3">
                            <p className="text-sm text-gray-200 leading-relaxed">"{respostaDissertativa}"</p>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-600 italic">Sem resposta registrada.</p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
