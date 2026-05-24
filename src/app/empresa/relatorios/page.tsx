'use client'

import { useEffect, useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { BarChart3, Trophy, Medal, Star, Loader2, Search, ChevronRight, ChevronLeft } from 'lucide-react'

const PAGE_SIZE = 10
import { ClassificacaoBadge, MatchScoreBadge } from '@/components/ranking/ClassificacaoBadge'
import { CandidatoDetalheModal } from '@/components/relatorios/CandidatoDetalheModal'
import type { CandidatoRelatorio } from '@/app/api/relatorios/candidatos/route'

const COLORS = ['#F59E0B', '#94A3B8', '#CD7F32', '#00D4FF', '#10B981', '#8B5CF6']

const TIER_ORDER = { ouro: 0, prata: 1, bronze: 2 }

function scoreEfetivo(c: CandidatoRelatorio): number | null {
  const scores = [c.match_score, c.score_logica, c.score_vendas].filter(s => s !== null) as number[]
  if (!scores.length) return null
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
}

function tierEfetivo(c: CandidatoRelatorio): 'ouro' | 'prata' | 'bronze' | null {
  const s = scoreEfetivo(c)
  if (s !== null) return s >= 85 ? 'ouro' : s >= 70 ? 'prata' : s >= 50 ? 'bronze' : null
  return c.classificacao ?? null
}

const TIER_FILTER_OPTIONS = [
  { value: 'todos', label: 'Todos' },
  { value: 'ouro', label: 'Ouro', Icon: Trophy, color: '#F59E0B' },
  { value: 'prata', label: 'Prata', Icon: Medal, color: '#94A3B8' },
  { value: 'bronze', label: 'Bronze', Icon: Medal, color: '#CD7F32' },
] as const

type TierFilter = 'todos' | 'ouro' | 'prata' | 'bronze'

const TIER_COLOR = { ouro: '#F59E0B', prata: '#94A3B8', bronze: '#CD7F32' }

function PosBadge({ pos, tier }: { pos: number; tier: 'ouro' | 'prata' | 'bronze' | null }) {
  const color = tier ? TIER_COLOR[tier] : undefined
  return <span className="text-xs font-bold tabular-nums" style={{ color: color ?? '#6B7280' }}>#{pos}</span>
}

export default function RelatoriosPage() {
  const { user } = useAuth()
  const [candidatos, setCandidatos] = useState<CandidatoRelatorio[]>([])
  const [loading, setLoading] = useState(true)
  const [selecionado, setSelecionado] = useState<CandidatoRelatorio | null>(null)
  const [busca, setBusca] = useState('')
  const [filtroTier, setFiltroTier] = useState<TierFilter>('todos')
  const [pagina, setPagina] = useState(1)

  useEffect(() => {
    if (!user?.empresa_id) return
    setLoading(true)
    fetch('/api/relatorios/candidatos')
      .then(r => r.json())
      .then(data => { setCandidatos(Array.isArray(data) ? data : []) })
      .finally(() => setLoading(false))
  }, [user])

  const rankingSorted = useMemo(() => {
    return candidatos
      .filter(c => scoreEfetivo(c) !== null)
      .sort((a, b) => {
        const ta = tierEfetivo(a)
        const tb = tierEfetivo(b)
        const to = (TIER_ORDER[ta ?? 'bronze'] ?? 3) - (TIER_ORDER[tb ?? 'bronze'] ?? 3)
        if (to !== 0) return to
        return (scoreEfetivo(b) || 0) - (scoreEfetivo(a) || 0)
      })
  }, [candidatos])

  const rankingFiltrado = useMemo(() => {
    const q = busca.toLowerCase().trim()
    return rankingSorted.filter(c => {
      const matchTier = filtroTier === 'todos' || tierEfetivo(c) === filtroTier
      const matchBusca = !q || c.nome.toLowerCase().includes(q) || (c.vaga_titulo || '').toLowerCase().includes(q)
      return matchTier && matchBusca
    })
  }, [rankingSorted, busca, filtroTier])

  const totalPaginas = Math.max(1, Math.ceil(rankingFiltrado.length / PAGE_SIZE))
  const paginaAtual = Math.min(pagina, totalPaginas)
  const rankingPagina = rankingFiltrado.slice((paginaAtual - 1) * PAGE_SIZE, paginaAtual * PAGE_SIZE)

  function handleBusca(v: string) { setBusca(v); setPagina(1) }
  function handleFiltroTier(v: TierFilter) { setFiltroTier(v); setPagina(1) }

  const statusDist = useMemo(() => Object.entries(
    candidatos.reduce<Record<string, number>>((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1; return acc
    }, {})
  ).map(([name, value]) => ({ name, value })), [candidatos])

  const classifDist = useMemo(() => Object.entries(
    candidatos.reduce<Record<string, number>>((acc, c) => {
      const t = tierEfetivo(c)
      if (t) { acc[t] = (acc[t] || 0) + 1 }
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value })), [candidatos])

  return (
    <>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#00D4FF]" /> Relatórios
        </h1>

        {/* Ranking */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-[#F59E0B]" /> Ranking de Candidatos
          </h2>

          <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
            {/* Busca + Filtros */}
            <div className="px-4 py-3 border-b border-[#1e2a5e] flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar por nome ou vaga..."
                  value={busca}
                  onChange={e => handleBusca(e.target.value)}
                  className="w-full bg-[#0a0e27] border border-[#1e2a5e] rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#00D4FF]/50 transition-colors"
                />
              </div>

              <div className="flex gap-1.5 shrink-0">
                {TIER_FILTER_OPTIONS.map(opt => {
                  const active = filtroTier === opt.value
                  const iconColor = 'color' in opt ? opt.color : undefined
                  const Icon = 'Icon' in opt ? opt.Icon : null
                  return (
                    <button
                      key={opt.value}
                      onClick={() => handleFiltroTier(opt.value as TierFilter)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                        active
                          ? 'bg-white/10 border-white/20 text-white'
                          : 'bg-transparent border-[#1e2a5e] text-gray-500 hover:text-gray-300 hover:border-white/10'
                      }`}
                    >
                      {Icon && <Icon className="w-3 h-3" style={{ color: iconColor }} />}
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tabela */}
            {loading ? (
              <div className="p-8 flex items-center justify-center gap-2 text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin" /> Carregando...
              </div>
            ) : rankingFiltrado.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                {rankingSorted.length === 0
                  ? 'Nenhum candidato com avaliação encontrado.'
                  : 'Nenhum resultado para os filtros aplicados.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#1e2a5e]">
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5 w-12">#</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5">Candidato</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5 hidden md:table-cell">Vaga</th>
                      <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5">Score</th>
                      <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2.5">Nível</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2a5e]">
                    {rankingPagina.map((c, i) => {
                      const tier = tierEfetivo(c)
                      const score = scoreEfetivo(c)
                      const posReal = rankingSorted.indexOf(c) + 1
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelecionado(c)}
                          className="hover:bg-white/[0.02] cursor-pointer transition-colors group"
                        >
                          <td className="px-4 py-3.5 text-center">
                            <PosBadge pos={posReal} tier={tier} />
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-sm font-semibold text-white">{c.nome}</p>
                            <p className="text-xs text-gray-500 md:hidden mt-0.5">{c.vaga_titulo || 'Sem vaga'}</p>
                          </td>
                          <td className="px-4 py-3.5 hidden md:table-cell">
                            <p className="text-sm text-gray-400">{c.vaga_titulo || <span className="text-gray-600">—</span>}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex justify-center">
                              <MatchScoreBadge score={score} />
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex justify-center">
                              <ClassificacaoBadge classificacao={tier} />
                            </div>
                          </td>
                          <td className="pr-4 py-3.5 text-right">
                            <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-300 transition-colors inline" />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {rankingFiltrado.length > 0 && (
                  <div className="px-4 py-2.5 border-t border-[#1e2a5e] flex items-center justify-between gap-4">
                    <span className="text-xs text-gray-600">
                      {rankingFiltrado.length} candidato{rankingFiltrado.length !== 1 ? 's' : ''}
                      {filtroTier !== 'todos' || busca ? ` (${rankingSorted.length} no total)` : ''}
                    </span>
                    {totalPaginas > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setPagina(p => Math.max(1, p - 1))}
                          disabled={paginaAtual === 1}
                          className="p-1 rounded text-gray-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(p => (
                          <button
                            key={p}
                            onClick={() => setPagina(p)}
                            className={`w-6 h-6 rounded text-xs font-semibold transition-colors ${
                              p === paginaAtual
                                ? 'bg-[#00D4FF]/20 text-[#00D4FF]'
                                : 'text-gray-500 hover:text-white'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                        <button
                          onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                          disabled={paginaAtual === totalPaginas}
                          className="p-1 rounded text-gray-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-4">Candidatos por Status</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={statusDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a5e" />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#111633', border: '1px solid #1e2a5e', borderRadius: 8 }} labelStyle={{ color: '#fff' }} />
                <Bar dataKey="value" fill="#00D4FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-4">Distribuição de Classificação</p>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={classifDist} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={{ stroke: '#94A3B8' }}>
                  {classifDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#111633', border: '1px solid #1e2a5e', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {selecionado && (
        <CandidatoDetalheModal
          candidato={selecionado}
          scoreEfetivo={scoreEfetivo(selecionado)}
          tier={tierEfetivo(selecionado) ?? 'bronze'}
          onClose={() => setSelecionado(null)}
        />
      )}
    </>
  )
}
