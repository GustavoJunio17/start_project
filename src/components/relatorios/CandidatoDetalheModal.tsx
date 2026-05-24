'use client'

import { useState } from 'react'
import { X, Sparkles, Loader2, CheckCircle2, AlertCircle, ExternalLink, FileText, MessageSquare, Brain, ChevronRight } from 'lucide-react'
import { DISCBars } from '@/components/disc/DISCChart'
import { ClassificacaoBadge, MatchScoreBadge } from '@/components/ranking/ClassificacaoBadge'
import { TesteQuestoesModal } from '@/components/relatorios/TesteQuestoesModal'
import type { CandidatoRelatorio, TesteDetalhe } from '@/app/api/relatorios/candidatos/route'

interface AnaliseIA {
  candidato_id: string
  resumo: string
  pontos_fortes: string[]
  pontos_atencao: string[]
  recomendacao: string
  perfil_disc_interpretacao: string
}

interface Props {
  candidato: CandidatoRelatorio
  scoreEfetivo: number | null
  tier: 'ouro' | 'prata' | 'bronze'
  onClose: () => void
}

const TIPO_LABELS: Record<string, string> = {
  disc: 'Perfil DISC',
  logica: 'Raciocínio Lógico',
  tecnico: 'Técnico',
  vendas: 'Perfil de Vendas',
  atendimento: 'Atendimento',
}

function ScoreCircle({ score, label }: { score: number; label: string }) {
  const color = score >= 85 ? '#F59E0B' : score >= 70 ? '#10B981' : score >= 50 ? '#00D4FF' : '#EF4444'
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-14 h-14 rounded-full border-2 flex items-center justify-center" style={{ borderColor: color }}>
        <span className="text-sm font-bold" style={{ color }}>{score}%</span>
      </div>
      <span className="text-xs text-gray-500 text-center">{label}</span>
    </div>
  )
}

export function CandidatoDetalheModal({ candidato, scoreEfetivo, tier, onClose }: Props) {
  const [analise, setAnalise] = useState<AnaliseIA | null>(null)
  const [loadingIA, setLoadingIA] = useState(false)
  const [erroIA, setErroIA] = useState<string | null>(null)
  const [testeAberto, setTesteAberto] = useState<TesteDetalhe | null>(null)

  const gerarAnalise = async () => {
    setLoadingIA(true)
    setErroIA(null)
    try {
      const res = await fetch('/api/relatorios/analise-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidato: {
          id: candidato.id,
          nome: candidato.nome,
          email: candidato.email,
          cargo: candidato.vaga_titulo,
          match_score: candidato.match_score,
          classificacao: candidato.classificacao ?? tier,
          perfil_disc: candidato.perfil_disc,
          score_logica: candidato.score_logica,
          score_vendas: candidato.score_vendas,
          testes: candidato.testes,
          curriculo_url: candidato.curriculo_url,
          mensagem: candidato.mensagem,
        }}),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Erro ao gerar análise')
      }
      const { analise: a } = await res.json()
      setAnalise(a)
    } catch (e) {
      setErroIA(e instanceof Error ? e.message : 'Erro desconhecido')
    } finally {
      setLoadingIA(false)
    }
  }

  const testesNaoDisc = candidato.testes.filter(t => t.tipo !== 'disc')
  const testeDisc = candidato.testes.find(t => t.tipo === 'disc')

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0a0e27] border-l border-[#1e2a5e] w-full max-w-xl h-full overflow-y-auto shadow-2xl flex flex-col">

        {/* Header */}
        <div className="sticky top-0 bg-[#0a0e27] border-b border-[#1e2a5e] px-6 py-4 flex items-start justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-white">{candidato.nome}</h2>
            <p className="text-sm text-gray-500">{candidato.email}</p>
            <p className="text-xs text-[#00D4FF] mt-0.5">{candidato.vaga_titulo || 'Vaga não especificada'}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 px-6 py-5 space-y-6">

          {/* Scores resumo */}
          <div className="flex items-center gap-4 flex-wrap">
            <MatchScoreBadge score={scoreEfetivo} />
            <ClassificacaoBadge classificacao={candidato.classificacao ?? tier} />
            {candidato.score_logica !== null && <ScoreCircle score={candidato.score_logica} label="Lógica" />}
            {candidato.score_vendas !== null && <ScoreCircle score={candidato.score_vendas} label="Vendas" />}
          </div>

          {/* Currículo */}
          {candidato.curriculo_url && (
            <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#00D4FF]" />
                <span className="text-sm text-gray-300">{candidato.curriculo_nome || 'Currículo enviado'}</span>
              </div>
              <a href={candidato.curriculo_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-[#00D4FF] hover:underline">
                Abrir <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Mensagem */}
          {candidato.mensagem && (
            <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Mensagem do Candidato</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{candidato.mensagem}</p>
            </div>
          )}

          {/* Perfil DISC */}
          {testeDisc && candidato.perfil_disc && (
            <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Perfil DISC</p>
              <DISCBars perfil={candidato.perfil_disc} />
            </div>
          )}

          {/* Outros testes */}
          {testesNaoDisc.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Resultados dos Testes</p>
              {testesNaoDisc.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setTesteAberto(t)}
                  className="w-full bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden hover:border-[#00D4FF]/30 hover:bg-[#111633]/80 transition-all group text-left"
                >
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-white">{TIPO_LABELS[t.tipo] || t.tipo}</span>
                      {t.score !== null && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          t.score >= 70 ? 'bg-emerald-500/20 text-emerald-400' :
                          t.score >= 50 ? 'bg-amber-500/20 text-amber-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {t.score}% de acertos
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
                      Ver perguntas e respostas
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  {t.score !== null && (
                    <div className="px-4 pb-3">
                      <div className="w-full h-1.5 bg-[#1e2a5e] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${t.score}%`,
                            backgroundColor: t.score >= 70 ? '#10B981' : t.score >= 50 ? '#F59E0B' : '#EF4444',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Análise IA */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5" /> Análise com IA
              </p>
              <button
                onClick={gerarAnalise}
                disabled={loadingIA}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-all"
              >
                {loadingIA ? <><Loader2 className="w-3 h-3 animate-spin" /> Analisando...</> : <><Sparkles className="w-3 h-3" /> Gerar Análise</>}
              </button>
            </div>

            {erroIA && (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {erroIA}
              </div>
            )}

            {analise ? (
              <div className="bg-[#111633] border border-[#7C3AED]/30 rounded-xl p-4 space-y-4">
                <p className="text-sm text-gray-300 leading-relaxed">{analise.resumo}</p>

                {analise.perfil_disc_interpretacao && (
                  <div className="bg-[#0a0e27] rounded-lg p-3 border border-[#1e2a5e]">
                    <p className="text-xs text-gray-500 font-medium mb-1">Perfil DISC</p>
                    <p className="text-xs text-gray-300 leading-relaxed">{analise.perfil_disc_interpretacao}</p>
                  </div>
                )}

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-400">Pontos fortes</p>
                  {analise.pontos_fortes.map((p, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                      <span className="text-xs text-gray-300">{p}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-amber-400">Pontos de atenção</p>
                  {analise.pontos_atencao.map((p, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                      <span className="text-xs text-gray-300">{p}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3">
                  <p className="text-xs text-violet-300 font-medium mb-1">Recomendação</p>
                  <p className="text-xs text-gray-300">{analise.recomendacao}</p>
                </div>
              </div>
            ) : !loadingIA && (
              <div className="bg-[#111633] border border-dashed border-[#1e2a5e] rounded-xl p-6 text-center text-gray-600 text-xs">
                Clique em "Gerar Análise" para obter um parecer detalhado deste candidato com base nos dados de testes e currículo.
              </div>
            )}
          </div>
        </div>
      </div>

      {testeAberto && (
        <TesteQuestoesModal
          teste={testeAberto}
          nomeCandidato={candidato.nome}
          onClose={() => setTesteAberto(null)}
        />
      )}
    </div>
  )
}
