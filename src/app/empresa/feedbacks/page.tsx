'use client'

import { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/db/client'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { QuadranteFeedback } from '@/components/feedback/QuadranteFeedback'
import type { Feedback, Colaborador, TipoFeedback } from '@/types/database'
import {
  Plus, MessageSquare, StopCircle, Play, RefreshCw, Zap,
  Search, Users, UserCheck, ChevronRight, ArrowLeft, ArrowUpDown,
} from 'lucide-react'

const supabase = createClient()

type FilterTipo = 'todos' | 'interno_colaborador' | 'externo_candidato'
type SortOrder = 'recentes' | 'antigos'

interface Recipient {
  key: string
  nome: string
  tipo: TipoFeedback
  feedbacks: Feedback[]
}

export default function FeedbacksPage() {
  const { user } = useAuth()
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [colaboradores, setColaboradores] = useState<Pick<Colaborador, 'id' | 'nome'>[]>([])
  const [candidatos, setCandidatos] = useState<{ id: string; nome: string }[]>([])
  const [loading, setLoading] = useState(true)

  // Form
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tipo, setTipo] = useState<TipoFeedback>('interno_colaborador')
  const [targetId, setTargetId] = useState('')
  const [visivel, setVisivel] = useState(false)

  // List filters
  const [search, setSearch] = useState('')
  const [filterTipo, setFilterTipo] = useState<FilterTipo>('todos')

  // History dialog
  const [selected, setSelected] = useState<Recipient | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [sheetSort, setSheetSort] = useState<SortOrder>('recentes')
  const [sheetSearch, setSheetSearch] = useState('')

  // Detail dialog
  const [detailFb, setDetailFb] = useState<Feedback | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    if (!user?.empresa_id) return
    async function load() {
      const [fbRes, colRes, candRes] = await Promise.all([
        supabase.from('feedbacks').select('*').eq('empresa_id', user!.empresa_id!).order('created_at', { ascending: false }),
        supabase.from('colaboradores').select('id, nome').eq('empresa_id', user!.empresa_id!),
        fetch('/api/candidaturas/empresa').then(r => r.json()),
      ])
      setFeedbacks(fbRes.data || [])
      setColaboradores(colRes.data || [])
      const seen = new Map<string, { id: string; nome: string }>()
      for (const c of (candRes as { id: string; nome: string }[])) {
        const key = c.nome.toLowerCase().trim()
        if (!seen.has(key)) seen.set(key, { id: c.id, nome: c.nome })
      }
      setCandidatos(Array.from(seen.values()))
      setLoading(false)
    }
    load()
  }, [user])

  const resolveName = (fb: Feedback): string => {
    if (fb.tipo === 'interno_colaborador') {
      return colaboradores.find(c => c.id === fb.colaborador_id)?.nome ?? 'Colaborador'
    }
    return (
      candidatos.find(c => c.id === fb.candidatura_id)?.nome ??
      candidatos.find(c => c.id === fb.candidato_id)?.nome ??
      'Candidato'
    )
  }

  const getKey = (fb: Feedback) =>
    fb.tipo === 'interno_colaborador'
      ? (fb.colaborador_id ?? '')
      : (fb.candidatura_id ?? fb.candidato_id ?? '')

  const recipients = useMemo<Recipient[]>(() => {
    if (!feedbacks.length) return []
    const map = new Map<string, Recipient>()
    for (const fb of feedbacks) {
      const key = getKey(fb)
      if (!key) continue
      if (!map.has(key)) map.set(key, { key, nome: resolveName(fb), tipo: fb.tipo, feedbacks: [] })
      map.get(key)!.feedbacks.push(fb)
    }
    let list = Array.from(map.values())
    if (filterTipo !== 'todos') list = list.filter(r => r.tipo === filterTipo)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(r =>
        r.nome.toLowerCase().includes(q) ||
        r.feedbacks.some(fb =>
          [fb.parar, fb.comecar, fb.continuar, fb.acao].some(v => (v ?? '').toLowerCase().includes(q))
        )
      )
    }
    return list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedbacks, colaboradores, candidatos, filterTipo, search])

  const stats = useMemo(() => ({
    total: feedbacks.length,
    colaboradores: feedbacks.filter(f => f.tipo === 'interno_colaborador').length,
    candidatos: feedbacks.filter(f => f.tipo === 'externo_candidato').length,
  }), [feedbacks])

  // Sheet feedbacks filtered + sorted
  const sheetFeedbacks = useMemo(() => {
    if (!selected) return []
    let list = [...selected.feedbacks]
    if (sheetSearch.trim()) {
      const q = sheetSearch.toLowerCase()
      list = list.filter(fb =>
        [fb.parar, fb.comecar, fb.continuar, fb.acao].some(v => (v ?? '').toLowerCase().includes(q))
      )
    }
    return sheetSort === 'recentes'
      ? list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      : list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  }, [selected, sheetSort, sheetSearch])

  const handleSubmit = async (data: { parar: string; comecar: string; continuar: string; acao: string }) => {
    if (!user?.empresa_id || !targetId) return
    setSaving(true)
    const { error } = await supabase.from('feedbacks').insert({
      empresa_id: user.empresa_id,
      autor_id: user.id,
      tipo,
      colaborador_id: tipo === 'interno_colaborador' ? targetId : null,
      candidatura_id: tipo === 'externo_candidato' ? targetId : null,
      candidato_id: null,
      visivel_para_candidato: visivel,
      data_envio: new Date().toISOString(),
      ...data,
    })
    setSaving(false)
    if (error) { console.error('Erro ao salvar feedback:', error); return }
    setDialogOpen(false)
    setTargetId('')
    setFilterTipo('todos')
    setSearch('')
    const { data: updatedFbs } = await supabase.from('feedbacks').select('*').eq('empresa_id', user.empresa_id).order('created_at', { ascending: false })
    setFeedbacks(updatedFbs || [])
  }

  const openRecipient = (r: Recipient) => {
    setSelected(r)
    setHistoryOpen(true)
    setSheetSort('recentes')
    setSheetSearch('')
  }

  const openDetail = (fb: Feedback) => {
    setDetailFb(fb)
    setDetailOpen(true)
  }

  const QUADRANTS = [
    { key: 'parar' as const, label: 'Parar', icon: StopCircle, color: '#EF4444' },
    { key: 'comecar' as const, label: 'Começar', icon: Play, color: '#10B981' },
    { key: 'continuar' as const, label: 'Continuar', icon: RefreshCw, color: '#0066FF' },
    { key: 'acao' as const, label: 'Ação', icon: Zap, color: '#F59E0B' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Feedbacks</h1>
          <p className="text-gray-400 text-sm mt-1">{feedbacks.length} feedbacks enviados</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF]" />}>
            <Plus className="w-4 h-4 mr-2" /> Novo Feedback
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle className="text-lg">Enviar Feedback</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">Tipo</Label>
                  <Select value={tipo} onValueChange={v => { setTipo(v as TipoFeedback); setTargetId('') }}>
                    <SelectTrigger className="bg-background">
                      <span>{tipo === 'interno_colaborador' ? 'Colaborador' : 'Candidato'}</span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="interno_colaborador">Colaborador</SelectItem>
                      <SelectItem value="externo_candidato">Candidato</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">Destinatário</Label>
                  <Select value={targetId} onValueChange={val => setTargetId(val || '')}>
                    <SelectTrigger className="bg-background">
                      <span className={!targetId ? 'text-muted-foreground' : ''}>
                        {targetId
                          ? (tipo === 'interno_colaborador'
                              ? colaboradores.find(c => c.id === targetId)?.nome
                              : candidatos.find(c => c.id === targetId)?.nome) ?? 'Selecionar'
                          : 'Selecionar'}
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {tipo === 'interno_colaborador'
                        ? colaboradores.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)
                        : candidatos.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)
                      }
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {tipo === 'externo_candidato' && (
                <div className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border">
                  <Switch checked={visivel} onCheckedChange={setVisivel} />
                  <Label className="text-sm font-medium">Visível para o candidato</Label>
                </div>
              )}
              <div className="border-t border-border pt-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-4">Feedback em Quadrantes</p>
                <QuadranteFeedback onSubmit={handleSubmit} loading={saving} />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', value: stats.total, icon: MessageSquare, color: '#00D4FF', bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.2)' },
            { label: 'Colaboradores', value: stats.colaboradores, icon: Users, color: '#10B981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
            { label: 'Candidatos', value: stats.candidatos, icon: UserCheck, color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4 flex items-center gap-3" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <div className="rounded-lg p-2" style={{ background: s.bg }}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            placeholder="Buscar por nome ou conteúdo..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-[#111633] border-[#1e2a5e] text-white placeholder:text-gray-500"
          />
        </div>
        <Select value={filterTipo} onValueChange={v => setFilterTipo(v as FilterTipo)}>
          <SelectTrigger className="w-44 bg-[#111633] border-[#1e2a5e]">
            <span>{{ todos: 'Todos os tipos', interno_colaborador: 'Colaboradores', externo_candidato: 'Candidatos' }[filterTipo]}</span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="interno_colaborador">Colaboradores</SelectItem>
            <SelectItem value="externo_candidato">Candidatos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-7 h-7 border-2 border-[#00D4FF]/20 border-t-[#00D4FF] rounded-full animate-spin" />
        </div>
      ) : recipients.length === 0 ? (
        <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl py-14 text-center">
          <MessageSquare size={28} className="text-gray-600 mx-auto mb-2" />
          <p className="text-gray-400 text-sm font-medium">Nenhum feedback encontrado</p>
        </div>
      ) : (
        <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
          {recipients.map((r, i) => {
            const isCol = r.tipo === 'interno_colaborador'
            const last = r.feedbacks[0]
            return (
              <button
                key={r.key}
                onClick={() => openRecipient(r)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-[#141a3d] transition-colors group ${i < recipients.length - 1 ? 'border-b border-[#1e2a5e]' : ''}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${isCol ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                  {r.nome.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">{r.nome}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${isCol ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                      {isCol ? 'Colaborador' : 'Candidato'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Último em {new Date(last.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#00D4FF]" />
                    <span className="text-xs text-gray-400 tabular-nums">{r.feedbacks.length}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* History Dialog */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="bg-[#0A0E27] border-[#1e2a5e] sm:max-w-lg p-0 overflow-hidden flex flex-col max-h-[80vh]">
          {selected && (
            <>
              <DialogHeader className="p-5 pb-4 border-b border-[#1e2a5e] shrink-0">
                <div className="flex items-center gap-3 pr-6">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${selected.tipo === 'interno_colaborador' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                    {selected.nome.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <DialogTitle className="text-white text-base leading-tight">{selected.nome}</DialogTitle>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {selected.feedbacks.length} {selected.feedbacks.length === 1 ? 'feedback' : 'feedbacks'} · {selected.tipo === 'interno_colaborador' ? 'Colaborador' : 'Candidato'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                    <Input
                      placeholder="Filtrar feedbacks..."
                      value={sheetSearch}
                      onChange={e => setSheetSearch(e.target.value)}
                      className="pl-8 h-8 text-xs bg-[#111633] border-[#1e2a5e] text-white placeholder:text-gray-500"
                    />
                  </div>
                  <button
                    onClick={() => setSheetSort(s => s === 'recentes' ? 'antigos' : 'recentes')}
                    className="flex items-center gap-1.5 px-3 h-8 rounded-lg border border-[#1e2a5e] bg-[#111633] text-xs text-gray-400 hover:text-white hover:border-[#2a3a7e] transition-colors shrink-0"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    {sheetSort === 'recentes' ? 'Mais recentes' : 'Mais antigos'}
                  </button>
                </div>
              </DialogHeader>

              <div className="overflow-y-auto flex-1">
                {sheetFeedbacks.length === 0 ? (
                  <div className="py-12 text-center">
                    <MessageSquare size={24} className="text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">Nenhum resultado</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#1e2a5e]">
                    {sheetFeedbacks.map(fb => {
                      const preview = [fb.parar, fb.comecar, fb.continuar, fb.acao].find(v => v?.trim()) ?? ''
                      return (
                        <button
                          key={fb.id}
                          onClick={() => openDetail(fb)}
                          className="w-full flex items-center gap-3 px-5 py-4 hover:bg-[#111633] transition-colors text-left group"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#1e2a5e] flex items-center justify-center shrink-0">
                            <MessageSquare className="w-3.5 h-3.5 text-[#00D4FF]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-white">
                              {new Date(fb.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </p>
                            {preview && (
                              <p className="text-xs text-gray-500 truncate mt-0.5">{preview}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {fb.visivel_para_candidato && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/20">
                                Visível
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-[#0A0E27] border-[#1e2a5e] sm:max-w-lg p-0 overflow-hidden flex flex-col max-h-[80vh]">
          {detailFb && selected && (
            <>
              <DialogHeader className="p-5 pb-4 border-b border-[#1e2a5e] shrink-0">
                <div className="flex items-center gap-3 pr-6">
                  <button
                    onClick={() => setDetailOpen(false)}
                    className="w-7 h-7 rounded-lg bg-[#111633] border border-[#1e2a5e] flex items-center justify-center hover:border-[#2a3a7e] transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                  <div>
                    <DialogTitle className="text-white text-sm font-semibold leading-tight">
                      {new Date(detailFb.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </DialogTitle>
                    <p className="text-xs text-gray-500 mt-0.5">{selected.nome} · {selected.tipo === 'interno_colaborador' ? 'Colaborador' : 'Candidato'}</p>
                  </div>
                </div>
              </DialogHeader>

              <div className="p-5 space-y-3 overflow-y-auto flex-1">
                {QUADRANTS.map(q => (
                  <div
                    key={q.key}
                    className="p-4 rounded-xl bg-[#111633] border border-[#1e2a5e]"
                    style={{ borderLeftWidth: 3, borderLeftColor: q.color }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <q.icon className="w-4 h-4" style={{ color: q.color }} />
                      <span className="text-sm font-semibold" style={{ color: q.color }}>{q.label}</span>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto">
                      {detailFb[q.key] || <span className="text-gray-600 italic">Não preenchido</span>}
                    </p>
                  </div>
                ))}
                {detailFb.visivel_para_candidato && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <span className="text-xs text-blue-400">Este feedback está visível para o candidato</span>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
