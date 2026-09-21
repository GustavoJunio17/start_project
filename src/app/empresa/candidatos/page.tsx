'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useCargosEDepartamentos } from '@/hooks/useCargosEDepartamentos'
import { createClient } from '@/lib/db/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Pagination } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Download, CheckCircle, ThumbsDown, Star, MoreVertical, X, Link2, Copy, Eye, EyeOff, RefreshCw, UserCheck, Calendar, StickyNote, MessageSquare, Briefcase, History, RotateCcw, UserPlus, Shield, Clock } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { ClassificacaoBadge, MatchScoreBadge } from '@/components/ranking/ClassificacaoBadge'
import { DISCBars } from '@/components/disc/DISCChart'
import type { Candidato, Vaga } from '@/types/database'
import { maskDate, maskCPF, maskPhone, maskCurrency, validateEmail, dateDisplayToISO, dateISOToDisplay } from '@/lib/utils/masks'
import { AgendarEntrevistaModal } from '@/components/empresa/candidatos/AgendarEntrevistaModal'
import { ObservacaoInternaModal } from '@/components/empresa/candidatos/ObservacaoInternaModal'
import { FeedbackCandidatoModal } from '@/components/empresa/candidatos/FeedbackCandidatoModal'
import { ConvidarVagaModal } from '@/components/empresa/candidatos/ConvidarVagaModal'
import { HistoricoCandidatoModal } from '@/components/empresa/candidatos/HistoricoCandidatoModal'

type CandidatoAvaliado = Candidato

const supabase = createClient()

interface Candidatura {
  id: string
  nome: string
  email: string
  telefone: string
  status: 'pendente' | 'lido' | 'rejeito' | 'contratado' | 'banco_talentos'
  vaga_titulo: string
  vaga_id: string
  vaga_cargo?: string
  vaga_departamento?: string
  vaga_salario?: number
  created_at: string
  mensagem?: string
  linkedin?: string
  pretensao_salarial?: string
  curriculo_nome?: string
  candidato_id?: string
}

interface Template {
  id: string
  nome: string
}

const ITEMS_PER_PAGE = 20
const TABS = ['pendente', 'contratado', 'rejeito', 'banco_talentos'] as const
type TabType = typeof TABS[number]

export default function CandidatosPage() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const { cargos, departamentos, loading: cargosDeptLoading } = useCargosEDepartamentos(user?.empresa_id)
  const [candidaturas, setCandidaturas] = useState<Candidatura[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterVaga, setFilterVaga] = useState('')
  const [activeTab, setActiveTab] = useState<TabType>('pendente')
  const [page, setPage] = useState(1)
  const [selectedCandidatura, setSelectedCandidatura] = useState<Candidatura | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const [candidaturaForTest, setCandidaturaForTest] = useState<Candidatura | null>(null)
  const [testLink, setTestLink] = useState('')
  const [showTestLink, setShowTestLink] = useState(false)
  const [testeLinksExistentes, setTesteLinksExistentes] = useState<{ id: string; token: string; respondido: boolean; created_at: string; template_nome: string; expires_at: string }[]>([])
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false)
  const [candidaturaForApproval, setCandidaturaForApproval] = useState<Candidatura | null>(null)
  const [formData, setFormData] = useState({
    data_contratacao: dateISOToDisplay(new Date().toISOString().split('T')[0]),
    departamento: '',
    cargo: '',
    modelo_trabalho: 'presencial',
    regime_contrato: 'CLT',
    salario: '',
    criar_conta: true,
    email_conta: '',
    senha_conta: '',
  })
  const [showSenhaConta, setShowSenhaConta] = useState(true)

  function gerarSenhaColaborador(): string {
    const maiusculas = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    const minusculas = 'abcdefghijkmnpqrstuvwxyz'
    const numeros = '23456789'
    const especiais = '!@#$%&*'
    const todos = maiusculas + minusculas + numeros + especiais

    const pick = (set: string) => set[Math.floor(Math.random() * set.length)]

    const chars = [
      pick(maiusculas),
      pick(minusculas),
      pick(numeros),
      pick(especiais),
    ]
    for (let i = 0; i < 8; i++) chars.push(pick(todos))

    return chars.sort(() => Math.random() - 0.5).join('')
  }
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [isActionsModalOpen, setIsActionsModalOpen] = useState(false)
  const [candidaturaForAction, setCandidaturaForAction] = useState<Candidatura | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const [candidatosAvaliados, setCandidatosAvaliados] = useState<CandidatoAvaliado[]>([])
  const [selectedCandidatoAvaliado, setSelectedCandidatoAvaliado] = useState<CandidatoAvaliado | null>(null)
  const [isCandidatoOpen, setIsCandidatoOpen] = useState(false)
  const [gestorDepartamentos, setGestorDepartamentos] = useState<string[]>([])
  const [candidatoAvaliadoForAction, setCandidatoAvaliadoForAction] = useState<CandidatoAvaliado | null>(null)
  const [isAvaliadoActionsOpen, setIsAvaliadoActionsOpen] = useState(false)

  // Novos modais de gerenciamento
  const [agendarTarget, setAgendarTarget] = useState<{ candidaturaId?: string; candidatoId?: string; nome: string } | null>(null)
  const [observacaoTarget, setObservacaoTarget] = useState<{ candidaturaId?: string; candidatoId?: string; nome: string } | null>(null)
  const [feedbackTarget, setFeedbackTarget] = useState<{ candidaturaId?: string; candidatoId?: string; nome: string } | null>(null)
  const [convidarTarget, setConvidarTarget] = useState<{ candidaturaOrigemId?: string; candidatoId?: string; nome: string } | null>(null)
  const [historicoTarget, setHistoricoTarget] = useState<{ email: string; nome: string } | null>(null)

  // Filtros adicionais (Banco de Talentos)
  const [filterDisc, setFilterDisc] = useState<'todos' | 'D' | 'I' | 'S' | 'C'>('todos')
  const [filterCargo, setFilterCargo] = useState('')

  // Modal "Em breve" — análise de antecedentes
  const [isEmBreveOpen, setIsEmBreveOpen] = useState(false)

  // Modal de cadastro manual
  const [isManualModalOpen, setIsManualModalOpen] = useState(false)
  const [vagasDisponiveis, setVagasDisponiveis] = useState<{ id: string; titulo: string }[]>([])
  const [manualForm, setManualForm] = useState({ nome: '', email: '', telefone: '', cpf: '', vaga_id: '', linkedin: '', pretensao_salarial: '', mensagem: '' })
  const [manualCurriculo, setManualCurriculo] = useState<File | null>(null)
  const [manualLoading, setManualLoading] = useState(false)

  const handleOpenManualModal = async () => {
    setManualForm({ nome: '', email: '', telefone: '', cpf: '', vaga_id: '', linkedin: '', pretensao_salarial: '', mensagem: '' })
    setManualCurriculo(null)
    if (vagasDisponiveis.length === 0) {
      const res = await fetch('/api/empresa/vagas')
      if (res.ok) {
        const data = await res.json()
        setVagasDisponiveis(Array.isArray(data) ? data.map((v: any) => ({ id: v.id, titulo: v.titulo })) : [])
      }
    }
    setIsManualModalOpen(true)
  }

  const handleSubmitManual = async () => {
    if (!manualForm.nome.trim() || !manualForm.email.trim() || !manualForm.telefone.trim() || !manualForm.vaga_id) {
      toast.error('Preencha nome, email, telefone e vaga')
      return
    }
    if (!validateEmail(manualForm.email)) {
      toast.error('Email inválido')
      return
    }
    setManualLoading(true)
    try {
      const fd = new FormData()
      fd.append('nome', manualForm.nome.trim())
      fd.append('email', manualForm.email.trim())
      fd.append('telefone', manualForm.telefone.trim())
      if (manualForm.cpf) fd.append('cpf', manualForm.cpf)
      fd.append('vaga_id', manualForm.vaga_id)
      if (manualForm.linkedin) fd.append('linkedin', manualForm.linkedin)
      if (manualForm.pretensao_salarial) fd.append('pretensao_salarial', manualForm.pretensao_salarial)
      if (manualForm.mensagem) fd.append('mensagem', manualForm.mensagem)
      if (manualCurriculo) fd.append('curriculo', manualCurriculo)

      const res = await fetch('/api/candidaturas/manual', {
        method: 'POST',
        body: fd,
      })
      if (res.ok) {
        toast.success('Candidato cadastrado com sucesso!')
        setIsManualModalOpen(false)
        const updated = await fetch('/api/candidaturas/empresa').then(r => r.json())
        if (Array.isArray(updated)) setCandidaturas(updated)
      } else {
        const err = await res.json()
        toast.error(err.error || 'Erro ao cadastrar candidato')
      }
    } finally {
      setManualLoading(false)
    }
  }

  const verId = searchParams.get('ver')

  useEffect(() => {
    if (!user?.empresa_id) return

    const gestorSetoresPromise = user.role === 'gestor_rh'
      ? supabase.from('gestor_rh_setores').select('cargos_departamento_id').eq('user_id', user.id!)
      : Promise.resolve({ data: null as null })

    Promise.all([
      fetch('/api/candidaturas/empresa').then(r => r.json()),
      fetch('/api/empresa/templates').then(r => r.json()),
      supabase
        .from('candidatos')
        .select('*, vaga:vagas(titulo, departamento)')
        .eq('empresa_id', user.empresa_id)
        .order('match_score', { ascending: false, nullsFirst: false }),
      gestorSetoresPromise,
    ]).then(async ([candidaturas, templates, candRes, setoresRes]) => {
      const loaded: Candidatura[] = Array.isArray(candidaturas) ? candidaturas : []
      setCandidaturas(loaded)
      setTemplates(Array.isArray(templates) ? templates : [])
      setCandidatosAvaliados(candRes.data || [])
      setLoading(false)

      if (setoresRes.data && setoresRes.data.length > 0) {
        const ids = setoresRes.data.map((s: any) => s.cargos_departamento_id)
        const deptRes = await supabase.from('cargos_departamentos').select('nome').in('id', ids)
        if (deptRes.data) setGestorDepartamentos(deptRes.data.map((d: any) => d.nome))
      }

      if (verId) {
        const candidatura = loaded.find(c => c.candidato_id === verId)
        if (candidatura) { setSelectedCandidatura(candidatura); setIsOpen(true) }
        else {
          const cand = (candRes.data || []).find((c: CandidatoAvaliado) => c.id === verId)
          if (cand) { setSelectedCandidatoAvaliado(cand); setIsCandidatoOpen(true) }
        }
      }
    }).catch(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const vagas = [...new Set(candidaturas.map(c => c.vaga_titulo))].filter(Boolean)
  const isGestorRH = user?.role === 'gestor_rh'

  const filtered = candidaturas.filter(c => {
    const matchSearch = c.nome.toLowerCase().includes(search.toLowerCase())
    const matchVaga = !filterVaga || c.vaga_titulo === filterVaga
    const matchStatus = c.status === activeTab
    const matchDept = !isGestorRH || gestorDepartamentos.length === 0 || gestorDepartamentos.includes(c.vaga_departamento || '')
    return matchSearch && matchVaga && matchStatus && matchDept
  })

  // Mapear status de candidatos para abas
  const filteredAvaliados = candidatosAvaliados.filter(c => {
    const matchSearch = c.nome_completo.toLowerCase().includes(search.toLowerCase())
    const matchVaga = !filterVaga || (c.vaga as Vaga)?.titulo === filterVaga
    let matchTab = false
    if (activeTab === 'pendente') matchTab = c.status_candidatura === 'inscrito' || c.status_candidatura === 'em_avaliacao'
    if (activeTab === 'contratado') matchTab = c.status_candidatura === 'aprovado' || c.status_candidatura === 'contratado'
    if (activeTab === 'rejeito') matchTab = c.status_candidatura === 'reprovado'
    if (activeTab === 'banco_talentos') matchTab = c.disponivel_banco_talentos
    const matchDept = !isGestorRH || gestorDepartamentos.length === 0 || gestorDepartamentos.includes((c.vaga as any)?.departamento || '')

    // Filtros extras (só para Banco de Talentos)
    let matchDisc = true
    let matchCargo = true
    if (activeTab === 'banco_talentos') {
      if (filterDisc !== 'todos' && c.perfil_disc) {
        const perfil = c.perfil_disc as { D: number; I: number; S: number; C: number }
        const dominante = (Object.entries(perfil) as [keyof typeof perfil, number][])
          .sort(([, a], [, b]) => b - a)[0]?.[0]
        matchDisc = dominante === filterDisc
      } else if (filterDisc !== 'todos') {
        matchDisc = false
      }
      if (filterCargo.trim()) {
        const term = filterCargo.toLowerCase()
        matchCargo = (c.cargo_pretendido || '').toLowerCase().includes(term)
          || ((c.vaga as Vaga)?.titulo || '').toLowerCase().includes(term)
      }
    }

    return matchSearch && matchVaga && matchTab && matchDept && matchDisc && matchCargo
  })

  useEffect(() => setPage(1), [search, filterVaga, activeTab])

  useEffect(() => {
    if (isTestModalOpen && candidaturaForTest?.id) {
      const isCandidatoDireto = !!(candidaturaForTest as any)._candidato_only
      const param = isCandidatoDireto
        ? `candidato_id=${candidaturaForTest.id}`
        : `candidatura_id=${candidaturaForTest.id}`
      fetch(`/api/testes/links?${param}`)
        .then(r => r.json()).then(setTesteLinksExistentes).catch(() => {})
    }
  }, [isTestModalOpen, candidaturaForTest?.id])

  const handleReject = async () => {
    if (!candidaturaForAction) return
    setActionLoading(true)

    try {
      const res = await fetch('/api/candidaturas/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidatura_id: candidaturaForAction.id, status: 'rejeito' }),
      })

      if (res.ok) {
        setCandidaturas(prev =>
          prev.map(c => (c.id === candidaturaForAction.id ? { ...c, status: 'rejeito' } : c))
        )
        setIsActionsModalOpen(false)
        toast.success('Candidato rejeitado')
      } else {
        toast.error('Erro ao rejeitar candidato')
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleTalentBank = async () => {
    if (!candidaturaForAction) return
    setActionLoading(true)

    try {
      const res = await fetch('/api/candidaturas/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidatura_id: candidaturaForAction.id,
          status: 'banco_talentos',
        }),
      })

      if (res.ok) {
        setCandidaturas(prev =>
          prev.map(c => (c.id === candidaturaForAction.id ? { ...c, status: 'banco_talentos' } : c))
        )
        setIsActionsModalOpen(false)
        toast.success('Candidato movido para banco de talentos')
      } else {
        toast.error('Erro ao mover para banco de talentos')
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleChangeStatus = async (newStatus: Candidatura['status'], successMsg: string) => {
    if (!candidaturaForAction) return
    setActionLoading(true)
    try {
      const res = await fetch('/api/candidaturas/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidatura_id: candidaturaForAction.id, status: newStatus }),
      })
      if (res.ok) {
        setCandidaturas(prev =>
          prev.map(c => (c.id === candidaturaForAction.id ? { ...c, status: newStatus } : c))
        )
        setIsActionsModalOpen(false)
        toast.success(successMsg)
      } else {
        toast.error('Erro ao atualizar status')
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleBackToPending = async () => {
    if (!candidaturaForAction) return
    setActionLoading(true)

    try {
      const res = await fetch('/api/candidaturas/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidatura_id: candidaturaForAction.id,
          status: 'pendente',
        }),
      })

      if (res.ok) {
        setCandidaturas(prev =>
          prev.map(c => (c.id === candidaturaForAction.id ? { ...c, status: 'pendente' } : c))
        )
        setIsActionsModalOpen(false)
        toast.success('Candidato voltou para pendentes')
      } else {
        toast.error('Erro ao voltar para pendentes')
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteCandidatura = async () => {
    if (!candidaturaForAction) return
    if (!confirm('Tem certeza que deseja excluir esta candidatura? Esta ação não pode ser desfeita.')) {
      return
    }
    setActionLoading(true)

    try {
      const res = await fetch(`/api/candidaturas/status?id=${candidaturaForAction.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setCandidaturas(prev => prev.filter(c => c.id !== candidaturaForAction.id))
        setIsActionsModalOpen(false)
        toast.success('Candidatura excluída com sucesso')
      } else {
        toast.error('Erro ao excluir candidatura')
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleAvaliadoStatusChange = async (newStatus: string) => {
    if (!candidatoAvaliadoForAction) return
    await supabase.from('candidatos').update({ status_candidatura: newStatus }).eq('id', candidatoAvaliadoForAction.id)
    setCandidatosAvaliados(prev =>
      prev.map(c => c.id === candidatoAvaliadoForAction.id ? { ...c, status_candidatura: newStatus as any } : c)
    )
    setIsAvaliadoActionsOpen(false)
    toast.success('Status atualizado')
  }

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleDownload = async (id: string, nome: string) => {
    const res = await fetch(`/api/candidaturas/${id}/curriculo`)
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `curriculo-${nome}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleOpenApprovalModal = (c: Candidatura) => {
    setCandidaturaForApproval(c)
    setShowSenhaConta(true)
    setFormData({
      data_contratacao: dateISOToDisplay(new Date().toISOString().split('T')[0]),
      departamento: c.vaga_departamento || '',
      cargo: c.vaga_cargo || '',
      modelo_trabalho: 'presencial',
      regime_contrato: 'CLT',
      salario: c.vaga_salario ? String(c.vaga_salario) : '',
      criar_conta: true,
      email_conta: '',
      senha_conta: gerarSenhaColaborador(),
    })
    setIsApprovalModalOpen(true)
  }

  const handleApproveCandidate = async () => {
    if (!candidaturaForApproval) return

    if (!formData.email_conta.trim()) {
      toast.error('Informe o email da empresa para criar a conta')
      return
    }
    if (!formData.senha_conta.trim()) {
      toast.error('Defina ou gere uma senha para a conta')
      return
    }

    setApprovingId(candidaturaForApproval.id)
    try {
      const isoDataContratacao = dateDisplayToISO(formData.data_contratacao)
      const res = await fetch('/api/candidatos/aprovar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidatura_id: candidaturaForApproval.id,
          candidato_id: candidaturaForApproval.candidato_id,
          nome: candidaturaForApproval.nome,
          email: candidaturaForApproval.email,
          ...formData,
          data_contratacao: isoDataContratacao || formData.data_contratacao,
        }),
      })

      if (res.ok) {
        await res.json()
        setCandidaturas(prev =>
          prev.map(c =>
            c.id === candidaturaForApproval.id ? { ...c, status: 'contratado' } : c
          )
        )
        setIsApprovalModalOpen(false)
        toast.success('Candidato aprovado e cadastrado como colaborador!')
      } else {
        const error = await res.json()
        toast.error(`Erro: ${error.error}`)
      }
    } catch (error) {
      console.error('Erro ao aprovar:', error)
      toast.error('Erro ao aprovar candidato')
    } finally {
      setApprovingId(null)
    }
  }

  const statusLabels: Record<string, string> = {
    pendente: 'Pendente',
    lido: 'Lido',
    rejeito: 'Rejeitado',
    contratado: 'Contratado',
    banco_talentos: 'Banco de Talentos',
  }

  const statusColors: Record<string, string> = {
    pendente: 'bg-yellow-500/20 text-yellow-400',
    lido: 'bg-blue-500/20 text-blue-400',
    rejeito: 'bg-red-500/20 text-red-400',
    contratado: 'bg-green-500/20 text-green-400',
    banco_talentos: 'bg-purple-500/20 text-purple-400',
  }

  const tabLabels: Record<TabType, string> = {
    pendente: 'Pendentes',
    contratado: 'Aprovados',
    rejeito: 'Rejeitados',
    banco_talentos: 'Banco de Talentos',
  }

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Candidatos</h1>
          <p className="text-sm text-muted-foreground">{candidaturas.length} candidaturas recebidas</p>
        </div>

        <div className="flex gap-3 items-end">
          <Button
            onClick={handleOpenManualModal}
            className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF] hover:opacity-90 h-10 gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Cadastrar Manualmente
          </Button>

          <div className="w-64">
            <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Buscar</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 bg-card border-border h-10"
              />
            </div>
          </div>

          <div className="w-64">
            <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Filtrar por Vaga</Label>
            <Select value={filterVaga} onValueChange={(val) => setFilterVaga(val || "")}>
              <SelectTrigger className="bg-card border-border h-10 w-full">
                <SelectValue placeholder="Todas as Vagas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas as Vagas</SelectItem>
                {vagas.map(vaga => (
                  <SelectItem key={vaga} value={vaga}>{vaga}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

        </div>
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
              activeTab === tab
                ? 'border-[#00D4FF] text-[#00D4FF]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      {/* Filtros extras — Banco de Talentos */}
      {activeTab === 'banco_talentos' && (
        <div className="flex flex-wrap gap-3 items-end bg-[#0f1530] border border-[#1e2a5e] rounded-lg p-3">
          <div>
            <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Perfil DISC dominante</Label>
            <Select value={filterDisc} onValueChange={(v) => setFilterDisc(v as 'todos' | 'D' | 'I' | 'S' | 'C')}>
              <SelectTrigger className="w-44 bg-card border-border h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="D">D — Dominância</SelectItem>
                <SelectItem value="I">I — Influência</SelectItem>
                <SelectItem value="S">S — Estabilidade</SelectItem>
                <SelectItem value="C">C — Conformidade</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Cargo / Vaga</Label>
            <Input
              value={filterCargo}
              onChange={e => setFilterCargo(e.target.value)}
              placeholder="Ex: Desenvolvedor, Analista..."
              className="w-64 bg-card border-border h-9"
            />
          </div>
          {(filterDisc !== 'todos' || filterCargo) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setFilterDisc('todos'); setFilterCargo('') }}
            >
              Limpar
            </Button>
          )}
        </div>
      )}

      <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
        <div className="p-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e2a5e]">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 w-[35%]">Nome</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 w-[30%]">Vaga</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Match</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Classificação</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 w-20">Ação</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="border-b border-[#1e2a5e]/50 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3.5 text-gray-300">Carregando...</td>
                </tr>
              ) : (
                <>
                  {/* Candidatos Avaliados (tabela candidatos com DISC/match) */}
                  {filteredAvaliados.map(c => (
                    <tr key={`avaliado-${c.id}`}
                      className="border-b border-[#1e2a5e]/50 hover:bg-white/[0.02] transition-colors cursor-pointer"
                      onClick={() => { setSelectedCandidatoAvaliado(c); setIsCandidatoOpen(true) }}
                    >
                      <td className="px-4 py-3.5 text-gray-300">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-medium text-white text-sm">{c.nome_completo}</p>
                            <p className="text-xs text-gray-500">{c.email}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/20">DISC</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-gray-400">{(c.vaga as Vaga)?.titulo || c.cargo_pretendido || '-'}</td>
                      <td className="px-4 py-3.5"><MatchScoreBadge score={c.match_score} /></td>
                      <td className="px-4 py-3.5"><ClassificacaoBadge classificacao={c.classificacao} /></td>
                      <td className="px-4 py-3.5 text-right">
                        <button className="p-1.5 rounded-lg text-gray-500 hover:text-[#00D4FF] hover:bg-[#00D4FF]/10 transition-colors"
                          onClick={e => { e.stopPropagation(); setCandidatoAvaliadoForAction(c); setIsAvaliadoActionsOpen(true) }}>
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* Candidaturas brutas (formulário público) */}
                  {paginated.map(c => (
                    <tr key={c.id} className="border-b border-[#1e2a5e]/50 hover:bg-white/[0.02] transition-colors cursor-pointer"
                      onClick={() => { setSelectedCandidatura(c); setIsOpen(true) }}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-white text-sm">{c.nome}</p>
                        <p className="text-xs text-gray-500">{c.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-gray-400">{c.vaga_titulo}</td>
                      <td className="px-4 py-3.5"><span className="text-xs text-gray-600">—</span></td>
                      <td className="px-4 py-3.5"><span className="text-xs text-gray-500">{new Date(c.created_at).toLocaleDateString('pt-BR')}</span></td>
                      <td className="px-4 py-3.5 text-right">
                        <button className="p-1.5 rounded-lg text-gray-500 hover:text-[#00D4FF] hover:bg-[#00D4FF]/10 transition-colors"
                          onClick={e => { e.stopPropagation(); setCandidaturaForAction(c); setIsActionsModalOpen(true) }}>
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredAvaliados.length === 0 && paginated.length === 0 && (
                    <tr className="border-b border-[#1e2a5e]/50 hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3.5 text-gray-300">
                        Nenhum candidato encontrado
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setPage}
        />
      </div>

      {/* Modal de Detalhes */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh]">
          {selectedCandidatura && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedCandidatura.nome}</DialogTitle>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Status e Vaga */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold mb-1">Vaga</p>
                    <p className="text-foreground font-medium">{selectedCandidatura.vaga_titulo}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold border border-[#1e2a5e] text-gray-300">
                    {statusLabels[selectedCandidatura.status]}
                  </span>
                </div>

                {/* Informações de Contato */}
                <div className="bg-secondary/30 rounded-lg p-4 border border-border space-y-3">
                  <h3 className="font-semibold text-sm">Informações de Contato</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Email</p>
                      <a href={`mailto:${selectedCandidatura.email}`} className="text-[#00D4FF] hover:underline break-all">
                        {selectedCandidatura.email}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Telefone</p>
                      <a href={`tel:${selectedCandidatura.telefone}`} className="text-[#00D4FF] hover:underline">
                        {selectedCandidatura.telefone}
                      </a>
                    </div>
                    {selectedCandidatura.linkedin && (
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">LinkedIn</p>
                        <a
                          href={`https://${selectedCandidatura.linkedin.replace(/^https?:\/\//, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#00D4FF] hover:underline break-all"
                        >
                          {selectedCandidatura.linkedin}
                        </a>
                      </div>
                    )}
                    {selectedCandidatura.pretensao_salarial && (
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Pretensão Salarial</p>
                        <p className="text-foreground font-medium">{selectedCandidatura.pretensao_salarial}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Mensagem */}
                {selectedCandidatura.mensagem && (
                  <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                    <p className="text-xs text-muted-foreground font-semibold mb-2">Mensagem</p>
                    <p className="text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed">
                      {selectedCandidatura.mensagem}
                    </p>
                  </div>
                )}

                {/* Currículo */}
                <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                  <p className="text-xs text-muted-foreground font-semibold mb-3">Currículo</p>
                  {selectedCandidatura.curriculo_nome ? (
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => handleDownload(selectedCandidatura.id, selectedCandidatura.curriculo_nome || '')}
                    >
                      <Download className="w-4 h-4" />
                      Baixar {selectedCandidatura.curriculo_nome}
                    </Button>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Nenhum currículo enviado</p>
                  )}
                </div>

                {/* Datas */}
                <div className="text-xs text-muted-foreground">
                  <p>Candidatou-se em: {new Date(selectedCandidatura.created_at).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Candidato Avaliado (perfil DISC) */}
      <Dialog open={isCandidatoOpen} onOpenChange={setIsCandidatoOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh]">
          {selectedCandidatoAvaliado && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedCandidatoAvaliado.nome_completo}</DialogTitle>
              </DialogHeader>
              <div className="space-y-5 py-4">
                <div className="flex items-center gap-3">
                  <MatchScoreBadge score={selectedCandidatoAvaliado.match_score} />
                  <ClassificacaoBadge classificacao={selectedCandidatoAvaliado.classificacao} />
                </div>
                <div className="bg-secondary/30 rounded-lg p-4 border border-border space-y-3">
                  <h3 className="font-semibold text-sm">Informações de Contato</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Email</p>
                      <a href={`mailto:${selectedCandidatoAvaliado.email}`} className="text-[#00D4FF] hover:underline break-all">
                        {selectedCandidatoAvaliado.email}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">WhatsApp</p>
                      <p className="text-foreground">{selectedCandidatoAvaliado.whatsapp || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Cargo Pretendido</p>
                      <p className="text-foreground">{selectedCandidatoAvaliado.cargo_pretendido || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Vaga</p>
                      <p className="text-foreground">{(selectedCandidatoAvaliado.vaga as Vaga)?.titulo || '—'}</p>
                    </div>
                  </div>
                </div>
                {selectedCandidatoAvaliado.perfil_disc && (
                  <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                    <h3 className="font-semibold text-sm mb-3">Perfil DISC</h3>
                    <DISCBars perfil={selectedCandidatoAvaliado.perfil_disc} />
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Teste DISC */}
      <Dialog
        open={isTestModalOpen}
        onOpenChange={open => {
          if (!open) {
            setIsTestModalOpen(false)
            setSelectedTemplate('')
            setCandidaturaForTest(null)
            setTestLink('')
            setShowTestLink(false)
            setTesteLinksExistentes([])
          }
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {showTestLink ? '✅ Link Gerado' : 'Enviar Teste'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Candidato */}
            <div className="bg-secondary/40 rounded-lg p-4 border border-border">
              <p className="text-xs text-muted-foreground font-semibold mb-1">Candidato</p>
              <p className="text-sm font-semibold text-foreground">{candidaturaForTest?.nome}</p>
              <p className="text-xs text-muted-foreground">{candidaturaForTest?.email}</p>
            </div>

            {showTestLink ? (
              /* Exibe link recém-gerado */
              <>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Link para compartilhar:</p>
                  <div className="bg-secondary/50 border border-border rounded-lg p-3.5 flex items-center gap-2">
                    <code className="text-xs break-all text-foreground flex-1 font-mono">{testLink}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 shrink-0 text-[#00D4FF] hover:bg-[#00D4FF]/10"
                      onClick={() => { navigator.clipboard.writeText(testLink); toast.success('Link copiado!') }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">Válido por 30 dias</p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => { setShowTestLink(false); setTestLink(''); setSelectedTemplate('') }}
                  >
                    Gerar Outro
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] hover:opacity-90"
                    onClick={() => {
                      setIsTestModalOpen(false)
                      setSelectedTemplate('')
                      setCandidaturaForTest(null)
                      setTestLink('')
                      setShowTestLink(false)
                      setTesteLinksExistentes([])
                    }}
                  >
                    Fechar
                  </Button>
                </div>
              </>
            ) : (
              /* Seleção de template */
              <>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Selecione o Teste</Label>
                  <Select value={selectedTemplate} onValueChange={(val) => setSelectedTemplate(val || "")}>
                    <SelectTrigger className="bg-card border-border h-10">
                      <span className={selectedTemplate ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedTemplate
                          ? templates.find(t => t.id === selectedTemplate)?.nome
                          : 'Escolha um template...'}
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {templates.length === 0
                        ? <div className="p-2 text-xs text-muted-foreground">Nenhum template disponível</div>
                        : templates.map(t => (
                            <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                          ))
                      }
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2 justify-end border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={() => setIsTestModalOpen(false)}>Cancelar</Button>
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF] hover:opacity-90"
                    disabled={!selectedTemplate}
                    onClick={async () => {
                      if (!candidaturaForTest || !selectedTemplate) return
                      const isCandidatoDireto = !!(candidaturaForTest as any)._candidato_only
                      const body = isCandidatoDireto
                        ? { candidato_id: candidaturaForTest.id, template_id: selectedTemplate }
                        : { candidatura_id: candidaturaForTest.id, template_id: selectedTemplate }
                      const res = await fetch('/api/testes/gerar-link', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(body),
                      })
                      if (res.ok) {
                        const data = await res.json()
                        setTestLink(data.link)
                        setShowTestLink(true)
                        const param = isCandidatoDireto
                          ? `candidato_id=${candidaturaForTest.id}`
                          : `candidatura_id=${candidaturaForTest.id}`
                        fetch(`/api/testes/links?${param}`)
                          .then(r => r.json()).then(setTesteLinksExistentes).catch(() => {})
                      }
                    }}
                  >
                    Gerar Link
                  </Button>
                </div>
              </>
            )}

            {/* Links já gerados */}
            {testeLinksExistentes.length > 0 && (
              <div className="border-t border-border pt-4">
                <p className="text-xs font-semibold text-muted-foreground mb-3">Links gerados anteriormente</p>
                <div className="space-y-2 max-h-48 pr-1">
                  {testeLinksExistentes.map(link => {
                    const url = `${window.location.origin}/testes/responder/${link.token}`
                    return (
                      <div key={link.id} className="bg-secondary/30 rounded-lg p-3 border border-border flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-xs font-medium text-foreground truncate">{link.template_nome}</p>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${link.respondido ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                              {link.respondido ? 'Respondido' : 'Pendente'}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground">{new Date(link.created_at).toLocaleDateString('pt-BR')}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-[#00D4FF] hover:bg-[#00D4FF]/10 shrink-0"
                          onClick={() => { navigator.clipboard.writeText(url); toast.success('Link copiado!') }}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Aprovação e Cadastro como Colaborador */}
      <Dialog open={isApprovalModalOpen} onOpenChange={setIsApprovalModalOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <div className="bg-green-500/20 p-2 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
              Aprovar e Cadastrar Colaborador
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-6">
            {/* SEÇÃO 1: Informações do Candidato */}
            <div>
              <h3 className="text-sm font-bold text-[#00D4FF] mb-4 uppercase tracking-wide">
                Informações do Candidato
              </h3>
              <div className="grid grid-cols-3 gap-4 bg-card border border-border rounded-xl p-5">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-1">Nome Completo</p>
                  <p className="text-sm font-semibold text-foreground">
                    {candidaturaForApproval?.nome}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-1">Email</p>
                  <p className="text-sm font-semibold text-foreground break-all">
                    {candidaturaForApproval?.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-1">Data da Candidatura</p>
                  <p className="text-sm font-semibold text-foreground">
                    {new Date(candidaturaForApproval?.created_at || '').toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>

            {/* SEÇÃO 2: Vaga e Posição */}
            <div>
              <h3 className="text-sm font-bold text-[#00D4FF] mb-4 uppercase tracking-wide">
                Vaga Referente
              </h3>
              <div className="bg-card border border-border rounded-xl p-5">
                <p className="text-xs text-muted-foreground font-semibold mb-1">Posição</p>
                <p className="text-sm font-semibold text-foreground">
                  {candidaturaForApproval?.vaga_titulo}
                </p>
              </div>
            </div>

            {/* SEÇÃO 3: Dados de Contratação */}
            <div>
              <h3 className="text-sm font-bold text-[#00D4FF] mb-4 uppercase tracking-wide">
                Dados de Contratação
              </h3>
              <div className="space-y-4">
                {/* Data de Contratação */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <Label htmlFor="data_contratacao" className="text-xs font-semibold mb-2 block">
                      Data de Contratação
                    </Label>
                    <Input
                      id="data_contratacao"
                      value={formData.data_contratacao}
                      onChange={(e) => setFormData({ ...formData, data_contratacao: maskDate(e.target.value) })}
                      placeholder="DD/MM/AAAA"
                      inputMode="numeric"
                      maxLength={10}
                      className="bg-card border-border"
                    />
                  </div>
                </div>

                {/* Cargo e Departamento */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cargo" className="text-xs font-semibold mb-2 block">
                      Cargo
                      {!cargosDeptLoading && cargos.length === 0 && (
                        <span className="text-orange-400 text-xs ml-1">(nenhum cadastrado)</span>
                      )}
                    </Label>
                    {cargosDeptLoading ? (
                      <div className="h-10 bg-card rounded border border-border animate-pulse" />
                    ) : cargos.length > 0 ? (
                      <Select
                        value={formData.cargo}
                        onValueChange={(val) => val !== null && setFormData({ ...formData, cargo: val })}
                      >
                        <SelectTrigger className="bg-card border-border h-10">
                          <SelectValue placeholder="Selecione um cargo" />
                        </SelectTrigger>
                        <SelectContent>
                          {cargos.map(cargo => (
                            <SelectItem key={cargo.id} value={cargo.nome}>{cargo.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id="cargo"
                        value={formData.cargo}
                        onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                        className="bg-card border-border"
                        placeholder="Digite o cargo (ex: Engenheiro de Software)"
                      />
                    )}
                  </div>
                  <div>
                    <Label htmlFor="departamento" className="text-xs font-semibold mb-2 block">
                      Departamento
                      {!cargosDeptLoading && departamentos.length === 0 && (
                        <span className="text-orange-400 text-xs ml-1">(nenhum cadastrado)</span>
                      )}
                    </Label>
                    {cargosDeptLoading ? (
                      <div className="h-10 bg-card rounded border border-border animate-pulse" />
                    ) : departamentos.length > 0 ? (
                      <Select
                        value={formData.departamento}
                        onValueChange={(val) => val !== null && setFormData({ ...formData, departamento: val })}
                      >
                        <SelectTrigger className="bg-card border-border h-10">
                          <SelectValue placeholder="Selecione um departamento" />
                        </SelectTrigger>
                        <SelectContent>
                          {departamentos.map(dept => (
                            <SelectItem key={dept.id} value={dept.nome}>{dept.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id="departamento"
                        value={formData.departamento}
                        onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                        className="bg-card border-border"
                        placeholder="Digite o departamento (ex: Tecnologia)"
                      />
                    )}
                  </div>
                </div>

                {/* Modelo de Trabalho e Regime de Contrato */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="modelo_trabalho" className="text-xs font-semibold mb-2 block">
                      Modelo de Trabalho
                    </Label>
                    <select
                      id="modelo_trabalho"
                      value={formData.modelo_trabalho}
                      onChange={(e) => setFormData({ ...formData, modelo_trabalho: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-card border border-border text-foreground text-sm"
                    >
                      <option value="presencial">🏢 Presencial</option>
                      <option value="remoto">🏠 Remoto</option>
                      <option value="hibrido">🔄 Híbrido</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="regime_contrato" className="text-xs font-semibold mb-2 block">
                      Regime de Contrato
                    </Label>
                    <select
                      id="regime_contrato"
                      value={formData.regime_contrato}
                      onChange={(e) => setFormData({ ...formData, regime_contrato: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-card border border-border text-foreground text-sm"
                    >
                      <option value="CLT">CLT</option>
                      <option value="PJ">PJ</option>
                      <option value="Estagio">Estágio</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                </div>

                {/* Salário */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <Label htmlFor="salario" className="text-xs font-semibold mb-2 block">
                      Salário (opcional)
                    </Label>
                    <div className="flex items-center">
                      <span className="text-sm text-muted-foreground mr-2">R$</span>
                      <Input
                        id="salario"
                        type="number"
                        step="0.01"
                        value={formData.salario}
                        onChange={(e) => setFormData({ ...formData, salario: e.target.value })}
                        className="bg-card border-border"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SEÇÃO 4: Conta de Colaborador */}
            <div>
              <h3 className="text-sm font-bold text-[#00D4FF] mb-4 uppercase tracking-wide flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Conta de Colaborador
              </h3>
              <div className="bg-card border border-[#00D4FF]/30 rounded-xl p-5 space-y-4">
                <p className="text-xs text-muted-foreground">
                  Uma conta de colaborador será criada automaticamente. Separada da conta de candidato — o colaborador poderá acessar o painel como funcionário.
                </p>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">
                    Email da empresa <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    type="email"
                    value={formData.email_conta}
                    onChange={(e) => setFormData({ ...formData, email_conta: e.target.value })}
                    className="bg-background border-border"
                    placeholder="colaborador@empresa.com"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Será usado como login. Preenchido com o email do candidato — troque pelo email corporativo se necessário.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Senha de acesso</Label>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showSenhaConta ? 'text' : 'password'}
                        value={formData.senha_conta}
                        onChange={(e) => setFormData({ ...formData, senha_conta: e.target.value })}
                        className="bg-background border-border pr-10"
                        placeholder="Mín. 8 chars, maiúscula, número"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSenhaConta(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showSenhaConta ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      title="Gerar nova senha"
                      onClick={() => setFormData({ ...formData, senha_conta: gerarSenhaColaborador() })}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Defina uma senha ou clique no botão para gerar uma automaticamente. Compartilhe com o colaborador após a aprovação.
                  </p>
                </div>
              </div>
            </div>

            {/* SEÇÃO 5: Botões de Ação */}
            <div className="flex gap-3 justify-end pt-6 border-t border-border">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setIsApprovalModalOpen(false)}
                className="px-6"
              >
                Cancelar
              </Button>
              <Button
                size="lg"
                className="bg-gradient-to-r from-green-500 to-green-600 hover:opacity-90 px-8"
                disabled={approvingId !== null}
                onClick={handleApproveCandidate}
              >
                {approvingId === candidaturaForApproval?.id ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin">⏳</div>
                    Processando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Aprovar e Cadastrar
                  </span>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Ações */}
      <Dialog open={isActionsModalOpen} onOpenChange={setIsActionsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ações para {candidaturaForAction?.nome}</DialogTitle>
            <DialogDescription>
              {candidaturaForAction?.status === 'pendente'
                ? 'Escolha uma ação para este candidato'
                : 'Opções disponíveis'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-6">
            {candidaturaForAction?.status === 'pendente' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left"
                  onClick={() => {
                    const target = candidaturaForAction!
                    setCandidaturaForAction(null)
                    setIsActionsModalOpen(false)
                    setTimeout(() => handleOpenApprovalModal(target), 100)
                  }}
                >
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Aprovar</p>
                    <p className="text-xs text-muted-foreground">Cadastrar como colaborador</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                  onClick={() => {
                    setCandidaturaForTest(candidaturaForAction)
                    setIsActionsModalOpen(false)
                    setIsTestModalOpen(true)
                  }}
                >
                  <Link2 className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Enviar Teste</p>
                    <p className="text-xs text-muted-foreground">Gerar link para o candidato responder</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                  onClick={() => {
                    setAgendarTarget({ candidaturaId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <Calendar className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Agendar Entrevista</p>
                    <p className="text-xs text-muted-foreground">Definir data, modalidade e link</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-yellow-500/10"
                  onClick={() => {
                    setObservacaoTarget({ candidaturaId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <StickyNote className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Observação Interna</p>
                    <p className="text-xs text-muted-foreground">Registrar nota visível apenas à equipe</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={handleTalentBank}
                  disabled={actionLoading}
                >
                  <Star className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Banco de Talentos</p>
                    <p className="text-xs text-muted-foreground">Guardar para futuras oportunidades</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-emerald-500/10"
                  onClick={() => { setIsActionsModalOpen(false); setIsEmBreveOpen(true) }}
                >
                  <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Consultar Antecedentes</p>
                    <p className="text-xs text-muted-foreground">Jusbrasil · SPC · Receita Federal</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-red-500/10"
                  onClick={handleReject}
                  disabled={actionLoading}
                >
                  <ThumbsDown className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Rejeitar</p>
                    <p className="text-xs text-muted-foreground">Não prosseguir com a candidatura</p>
                  </div>
                </Button>
              </>
            )}

            {candidaturaForAction?.status === 'contratado' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                  onClick={() => {
                    setAgendarTarget({ candidaturaId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <Calendar className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Agendar Próximas Etapas</p>
                    <p className="text-xs text-muted-foreground">Onboarding, alinhamento, integração</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={() => handleChangeStatus('pendente', 'Candidato voltou para Pendentes')}
                  disabled={actionLoading}
                >
                  <RotateCcw className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Reverter para Pendente</p>
                    <p className="text-xs text-muted-foreground">Voltar para fila de triagem</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={() => handleChangeStatus('banco_talentos', 'Movido para Banco de Talentos')}
                  disabled={actionLoading}
                >
                  <Star className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Mover para Banco de Talentos</p>
                    <p className="text-xs text-muted-foreground">Guardar para futuras oportunidades</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-yellow-500/10"
                  onClick={() => {
                    setObservacaoTarget({ candidaturaId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <StickyNote className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Observação Interna</p>
                    <p className="text-xs text-muted-foreground">Registrar nota</p>
                  </div>
                </Button>
              </>
            )}

            {candidaturaForAction?.status === 'banco_talentos' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                  onClick={() => {
                    setConvidarTarget({ candidaturaOrigemId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <Briefcase className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Convidar para nova vaga</p>
                    <p className="text-xs text-muted-foreground">Criar candidatura em outra vaga aberta</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={() => {
                    setHistoricoTarget({ email: candidaturaForAction!.email, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <History className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Ver Histórico</p>
                    <p className="text-xs text-muted-foreground">Candidaturas e testes anteriores</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left"
                  onClick={() => {
                    const target = candidaturaForAction!
                    setCandidaturaForAction(null)
                    setIsActionsModalOpen(false)
                    setTimeout(() => handleOpenApprovalModal(target), 100)
                  }}
                >
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Aprovar</p>
                    <p className="text-xs text-muted-foreground">Cadastrar como colaborador</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={handleBackToPending}
                  disabled={actionLoading}
                >
                  <RotateCcw className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Voltar para Pendentes</p>
                    <p className="text-xs text-muted-foreground">Recolocar na fila de avaliação</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-orange-500/10"
                  onClick={() => handleChangeStatus('rejeito', 'Removido do Banco de Talentos')}
                  disabled={actionLoading}
                >
                  <X className="w-5 h-5 text-orange-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Remover do Banco</p>
                    <p className="text-xs text-muted-foreground">Mover para Rejeitados</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-red-500/10"
                  onClick={handleDeleteCandidatura}
                  disabled={actionLoading}
                >
                  <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Excluir</p>
                    <p className="text-xs text-muted-foreground">Remover permanentemente</p>
                  </div>
                </Button>
              </>
            )}

            {candidaturaForAction?.status === 'rejeito' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={handleBackToPending}
                  disabled={actionLoading}
                >
                  <RotateCcw className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Reativar (Pendente)</p>
                    <p className="text-xs text-muted-foreground">Reconsiderar candidato</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={() => handleChangeStatus('banco_talentos', 'Movido para Banco de Talentos')}
                  disabled={actionLoading}
                >
                  <Star className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Adicionar ao Banco de Talentos</p>
                    <p className="text-xs text-muted-foreground">Pode servir para outra vaga</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={() => {
                    setFeedbackTarget({ candidaturaId: candidaturaForAction!.id, nome: candidaturaForAction!.nome })
                    setIsActionsModalOpen(false)
                  }}
                >
                  <MessageSquare className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Enviar Feedback</p>
                    <p className="text-xs text-muted-foreground">Devolutiva ao candidato</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-red-500/10"
                  onClick={handleDeleteCandidatura}
                  disabled={actionLoading}
                >
                  <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Excluir</p>
                    <p className="text-xs text-muted-foreground">Remover permanentemente</p>
                  </div>
                </Button>
              </>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setIsActionsModalOpen(false)}
            >
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {/* Modal de Ações — Candidato Avaliado (DISC) */}
      <Dialog open={isAvaliadoActionsOpen} onOpenChange={setIsAvaliadoActionsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ações para {candidatoAvaliadoForAction?.nome_completo}</DialogTitle>
            <DialogDescription>
              {candidatoAvaliadoForAction?.classificacao
                ? `Classificação: ${candidatoAvaliadoForAction.classificacao} · Match: ${candidatoAvaliadoForAction.match_score ?? '—'}%`
                : 'Escolha uma ação'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {!candidatoAvaliadoForAction?.perfil_disc && (
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                onClick={() => {
                  if (!candidatoAvaliadoForAction) return
                  setCandidaturaForTest({
                    id: candidatoAvaliadoForAction.id,
                    nome: candidatoAvaliadoForAction.nome_completo,
                    email: candidatoAvaliadoForAction.email,
                    _candidato_only: true,
                  } as any)
                  setIsAvaliadoActionsOpen(false)
                  setIsTestModalOpen(true)
                }}
              >
                <Link2 className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Enviar Teste</p>
                  <p className="text-xs text-muted-foreground">Candidato ainda não respondeu o teste</p>
                </div>
              </Button>
            )}

            {candidatoAvaliadoForAction && candidatoAvaliadoForAction.status_candidatura !== 'reprovado' && (
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-[#00D4FF]/10"
                onClick={() => {
                  setAgendarTarget({ candidatoId: candidatoAvaliadoForAction!.id, nome: candidatoAvaliadoForAction!.nome_completo })
                  setIsAvaliadoActionsOpen(false)
                }}
              >
                <Calendar className="w-5 h-5 text-[#00D4FF] flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Agendar Entrevista</p>
                  <p className="text-xs text-muted-foreground">Data, modalidade e link</p>
                </div>
              </Button>
            )}

            {candidatoAvaliadoForAction?.disponivel_banco_talentos && (
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                onClick={async () => {
                  if (!candidatoAvaliadoForAction) return
                  await supabase
                    .from('candidatos')
                    .update({ disponivel_banco_talentos: false, status_candidatura: 'inscrito' })
                    .eq('id', candidatoAvaliadoForAction.id)
                  setCandidatosAvaliados(prev =>
                    prev.map(c => c.id === candidatoAvaliadoForAction.id
                      ? { ...c, disponivel_banco_talentos: false, status_candidatura: 'inscrito' as any }
                      : c)
                  )
                  setIsAvaliadoActionsOpen(false)
                  toast.success('Candidato voltou para Pendentes')
                }}
              >
                <RotateCcw className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Voltar para Pendentes</p>
                  <p className="text-xs text-muted-foreground">Remove do banco de talentos</p>
                </div>
              </Button>
            )}

            {candidatoAvaliadoForAction?.status_candidatura === 'reprovado' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={() => handleAvaliadoStatusChange('inscrito')}
                >
                  <RotateCcw className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Reativar (Pendente)</p>
                    <p className="text-xs text-muted-foreground">Reconsiderar candidato</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={async () => {
                    if (!candidatoAvaliadoForAction) return
                    await supabase
                      .from('candidatos')
                      .update({ disponivel_banco_talentos: true, status_candidatura: 'em_avaliacao' })
                      .eq('id', candidatoAvaliadoForAction.id)
                    setCandidatosAvaliados(prev =>
                      prev.map(c => c.id === candidatoAvaliadoForAction.id
                        ? { ...c, disponivel_banco_talentos: true, status_candidatura: 'em_avaliacao' }
                        : c)
                    )
                    setIsAvaliadoActionsOpen(false)
                    toast.success('Adicionado ao Banco de Talentos')
                  }}
                >
                  <Star className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Adicionar ao Banco de Talentos</p>
                    <p className="text-xs text-muted-foreground">Pode servir para outra vaga</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-blue-500/10"
                  onClick={() => {
                    setFeedbackTarget({ candidatoId: candidatoAvaliadoForAction!.id, nome: candidatoAvaliadoForAction!.nome_completo })
                    setIsAvaliadoActionsOpen(false)
                  }}
                >
                  <MessageSquare className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Enviar Feedback</p>
                    <p className="text-xs text-muted-foreground">Devolutiva ao candidato</p>
                  </div>
                </Button>
              </>
            )}

            {candidatoAvaliadoForAction && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-yellow-500/10"
                  onClick={() => {
                    setObservacaoTarget({ candidatoId: candidatoAvaliadoForAction!.id, nome: candidatoAvaliadoForAction!.nome_completo })
                    setIsAvaliadoActionsOpen(false)
                  }}
                >
                  <StickyNote className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Observação Interna</p>
                    <p className="text-xs text-muted-foreground">Nota só para a equipe</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={() => {
                    setHistoricoTarget({ email: candidatoAvaliadoForAction!.email, nome: candidatoAvaliadoForAction!.nome_completo })
                    setIsAvaliadoActionsOpen(false)
                  }}
                >
                  <History className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Ver Histórico</p>
                    <p className="text-xs text-muted-foreground">Candidaturas e testes</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-emerald-500/10"
                  onClick={() => { setIsAvaliadoActionsOpen(false); setIsEmBreveOpen(true) }}
                >
                  <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Consultar Antecedentes</p>
                    <p className="text-xs text-muted-foreground">Jusbrasil · SPC · Receita Federal</p>
                  </div>
                </Button>
              </>
            )}

            {(candidatoAvaliadoForAction?.status_candidatura === 'inscrito' || candidatoAvaliadoForAction?.status_candidatura === 'em_avaliacao') && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-green-500/10"
                  onClick={() => handleAvaliadoStatusChange('aprovado')}
                >
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Aprovar</p>
                    <p className="text-xs text-muted-foreground">Avançar para etapa de contratação</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-purple-500/10"
                  onClick={() => handleAvaliadoStatusChange('em_avaliacao')}
                >
                  <Star className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Em Avaliação</p>
                    <p className="text-xs text-muted-foreground">Marcar para avaliação aprofundada</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-red-500/10"
                  onClick={() => handleAvaliadoStatusChange('reprovado')}
                >
                  <ThumbsDown className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Reprovar</p>
                    <p className="text-xs text-muted-foreground">Não prosseguir com este candidato</p>
                  </div>
                </Button>
              </>
            )}

            {candidatoAvaliadoForAction?.status_candidatura === 'aprovado' && (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-green-500/10"
                  onClick={() => handleAvaliadoStatusChange('contratado')}
                >
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Confirmar Contratação</p>
                    <p className="text-xs text-muted-foreground">Marcar como contratado</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 text-left hover:bg-red-500/10"
                  onClick={() => handleAvaliadoStatusChange('reprovado')}
                >
                  <ThumbsDown className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Reprovar</p>
                    <p className="text-xs text-muted-foreground">Reverter aprovação</p>
                  </div>
                </Button>
              </>
            )}
          </div>

          <div className="flex justify-end pt-2 border-t border-border">
            <Button variant="outline" onClick={() => setIsAvaliadoActionsOpen(false)}>Cancelar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Novos modais de gerenciamento */}
      <AgendarEntrevistaModal
        open={!!agendarTarget}
        onOpenChange={open => !open && setAgendarTarget(null)}
        candidaturaId={agendarTarget?.candidaturaId}
        candidatoId={agendarTarget?.candidatoId}
        candidatoNome={agendarTarget?.nome}
      />
      <ObservacaoInternaModal
        open={!!observacaoTarget}
        onOpenChange={open => !open && setObservacaoTarget(null)}
        candidaturaId={observacaoTarget?.candidaturaId}
        candidatoId={observacaoTarget?.candidatoId}
        candidatoNome={observacaoTarget?.nome}
      />
      <FeedbackCandidatoModal
        open={!!feedbackTarget}
        onOpenChange={open => !open && setFeedbackTarget(null)}
        candidaturaId={feedbackTarget?.candidaturaId}
        candidatoId={feedbackTarget?.candidatoId}
        candidatoNome={feedbackTarget?.nome}
      />
      <ConvidarVagaModal
        open={!!convidarTarget}
        onOpenChange={open => !open && setConvidarTarget(null)}
        candidaturaOrigemId={convidarTarget?.candidaturaOrigemId}
        candidatoId={convidarTarget?.candidatoId}
        candidatoNome={convidarTarget?.nome}
        onSuccess={() => {
          fetch('/api/candidaturas/empresa').then(r => r.json()).then(d => Array.isArray(d) && setCandidaturas(d))
        }}
      />
      <HistoricoCandidatoModal
        open={!!historicoTarget}
        onOpenChange={open => !open && setHistoricoTarget(null)}
        email={historicoTarget?.email}
        candidatoNome={historicoTarget?.nome}
      />

      {/* Modal Em Breve — Análise de Antecedentes */}
      <Dialog open={isEmBreveOpen} onOpenChange={setIsEmBreveOpen}>
        <DialogContent className="sm:max-w-sm text-center">
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Shield className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Análise de Antecedentes</h2>
              <p className="text-sm text-muted-foreground mt-1">Jusbrasil · SPC · Receita Federal</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500/10 border border-amber-500/20">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-sm font-semibold text-amber-400">Em breve</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Esta funcionalidade está em desenvolvimento. Em breve você poderá consultar processos judiciais e histórico de crédito diretamente pela plataforma.
            </p>
            <Button className="w-full mt-2" onClick={() => setIsEmBreveOpen(false)}>
              Entendido
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Cadastro Manual */}
      <Dialog open={isManualModalOpen} onOpenChange={setIsManualModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <UserPlus className="w-5 h-5 text-[#00D4FF]" />
              Cadastrar Candidato Manualmente
            </DialogTitle>
            <DialogDescription>
              Para currículos físicos ou indicações. O candidato ficará como Pendente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label className="text-xs font-semibold mb-2 block">
                  Nome completo <span className="text-red-400">*</span>
                </Label>
                <Input
                  value={manualForm.nome}
                  onChange={e => setManualForm(f => ({ ...f, nome: e.target.value }))}
                  placeholder="Nome do candidato"
                  className="bg-card border-border"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold mb-2 block">
                  Email <span className="text-red-400">*</span>
                </Label>
                <Input
                  type="email"
                  value={manualForm.email}
                  onChange={e => setManualForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="email@exemplo.com"
                  className={`bg-card border-border ${manualForm.email && !validateEmail(manualForm.email) ? 'border-red-400' : ''}`}
                />
                {manualForm.email && !validateEmail(manualForm.email) && (
                  <p className="text-xs text-red-400 mt-1">Email inválido</p>
                )}
              </div>

              <div>
                <Label className="text-xs font-semibold mb-2 block">
                  Telefone <span className="text-red-400">*</span>
                </Label>
                <Input
                  value={manualForm.telefone}
                  onChange={e => setManualForm(f => ({ ...f, telefone: maskPhone(e.target.value) }))}
                  placeholder="(11) 99999-9999"
                  inputMode="numeric"
                  maxLength={15}
                  className="bg-card border-border"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold mb-2 block">CPF <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                <Input
                  value={manualForm.cpf}
                  onChange={e => setManualForm(f => ({ ...f, cpf: maskCPF(e.target.value) }))}
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  maxLength={14}
                  className="bg-card border-border"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold mb-2 block">Pretensão Salarial (opcional)</Label>
                <Input
                  value={manualForm.pretensao_salarial}
                  onChange={e => setManualForm(f => ({ ...f, pretensao_salarial: maskCurrency(e.target.value) }))}
                  placeholder="Ex: R$ 3.000,00"
                  inputMode="numeric"
                  className="bg-card border-border"
                />
              </div>

              <div className="col-span-2">
                <Label className="text-xs font-semibold mb-2 block">
                  Vaga <span className="text-red-400">*</span>
                </Label>
                <Select value={manualForm.vaga_id} onValueChange={val => setManualForm(f => ({ ...f, vaga_id: val || '' }))}>
                  <SelectTrigger className="bg-card border-border h-10 w-full">
                    <span className={manualForm.vaga_id ? 'text-foreground' : 'text-muted-foreground'}>
                      {manualForm.vaga_id
                        ? vagasDisponiveis.find(v => v.id === manualForm.vaga_id)?.titulo ?? 'Selecione a vaga'
                        : 'Selecione a vaga'}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {vagasDisponiveis.length === 0
                      ? <div className="p-2 text-xs text-muted-foreground">Nenhuma vaga encontrada</div>
                      : vagasDisponiveis.map(v => (
                        <SelectItem key={v.id} value={v.id}>{v.titulo}</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2">
                <Label className="text-xs font-semibold mb-2 block">LinkedIn (opcional)</Label>
                <Input
                  value={manualForm.linkedin}
                  onChange={e => setManualForm(f => ({ ...f, linkedin: e.target.value }))}
                  placeholder="linkedin.com/in/..."
                  className="bg-card border-border"
                />
              </div>

              <div className="col-span-2">
                <Label className="text-xs font-semibold mb-2 block">Observações (opcional)</Label>
                <textarea
                  value={manualForm.mensagem}
                  onChange={e => setManualForm(f => ({ ...f, mensagem: e.target.value }))}
                  placeholder="Anotações sobre o currículo físico, indicação, etc."
                  rows={3}
                  className="w-full px-3 py-2 rounded-md bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"
                />
              </div>

              <div className="col-span-2">
                <Label className="text-xs font-semibold mb-2 block">Currículo (opcional)</Label>
                <label className="flex items-center gap-3 px-4 py-3 rounded-md bg-card border border-border border-dashed cursor-pointer hover:border-[#00D4FF]/50 transition-colors">
                  <Download className="w-4 h-4 text-muted-foreground rotate-180 shrink-0" />
                  <span className="text-sm text-muted-foreground truncate flex-1">
                    {manualCurriculo ? manualCurriculo.name : 'Clique para anexar o currículo (PDF, DOC, DOCX)'}
                  </span>
                  {manualCurriculo && (
                    <button
                      type="button"
                      onClick={e => { e.preventDefault(); setManualCurriculo(null) }}
                      className="text-muted-foreground hover:text-red-400 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={e => setManualCurriculo(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2 border-t border-border">
              <Button variant="outline" onClick={() => setIsManualModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF] hover:opacity-90"
                disabled={manualLoading}
                onClick={handleSubmitManual}
              >
                {manualLoading ? 'Salvando...' : 'Cadastrar Candidato'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </>
  )
}
