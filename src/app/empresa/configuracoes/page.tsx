'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import type { User, Empresa } from '@/types/database'
import { Settings, UserPlus, Shield, Plus, Edit2, Trash2, Copy, Check, Building2, Mail, Phone, FileText, Globe } from 'lucide-react'
import { toast } from 'sonner'
import { FormGestorRH } from '@/components/empresa/FormGestorRH'
import { useCargosEDepartamentos } from '@/hooks/useCargosEDepartamentos'
import { Checkbox } from '@/components/ui/checkbox'

const SEGMENTOS = ['Saude', 'Varejo', 'Digital', 'Educacao', 'Industria', 'Servicos', 'Outros']

const inputClass = "w-full px-3 py-2.5 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors"

export default function ConfiguracoesPage() {
  const { user } = useAuth()

  // Equipe de RH
  const [gestores, setGestores] = useState<User[]>([])
  const [loadingGestores, setLoadingGestores] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteDepts, setInviteDepts] = useState<string[]>([])
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [isFormGestorOpen, setIsFormGestorOpen] = useState(false)
  const [selectedGestor, setSelectedGestor] = useState<User | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Dados da empresa
  const [empresa, setEmpresa] = useState<Empresa | null>(null)
  const [loadingEmpresa, setLoadingEmpresa] = useState(true)
  const [editingEmpresa, setEditingEmpresa] = useState(false)
  const [savingEmpresa, setSavingEmpresa] = useState(false)
  const [empresaForm, setEmpresaForm] = useState({ nome: '', cnpj: '', segmento: '', email_contato: '', telefone: '' })

  const { departamentos } = useCargosEDepartamentos(user?.empresa_id || '')

  useEffect(() => {
    if (!user?.empresa_id) return
    async function loadGestores() {
      const res = await fetch('/api/empresa/gestores-rh')
      const data = await res.json()
      setGestores(Array.isArray(data) ? data : [])
      setLoadingGestores(false)
    }
    async function loadEmpresa() {
      const res = await fetch('/api/empresa/perfil')
      if (res.ok) {
        const data = await res.json()
        setEmpresa(data)
        setEmpresaForm({
          nome: data.nome || '',
          cnpj: data.cnpj || '',
          segmento: data.segmento || '',
          email_contato: data.email_contato || '',
          telefone: data.telefone || '',
        })
      }
      setLoadingEmpresa(false)
    }
    loadGestores()
    loadEmpresa()
  }, [user])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.empresa_id) return
    setSaving(true)
    setInviteLink('')
    try {
      const res = await fetch('/api/convites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: 'gestor_rh', departamentos: inviteDepts }),
      })
      const data = await res.json()
      if (res.ok) {
        if (data.emailEnviado) {
          toast.success(`Convite enviado para ${inviteEmail}`)
          setInviteEmail('')
          setInviteDepts([])
          setDialogOpen(false)
        } else {
          toast.warning('E-mail não pôde ser enviado. Compartilhe o link abaixo.')
          setInviteLink(data.inviteUrl || '')
          setInviteEmail('')
          setInviteDepts([])
        }
      } else {
        toast.error(data.error || 'Erro ao criar convite')
      }
    } catch {
      toast.error('Erro ao criar convite')
    } finally {
      setSaving(false)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGestorSaved = async () => {
    setIsFormGestorOpen(false)
    setSelectedGestor(null)
    const res = await fetch('/api/empresa/gestores-rh')
    const data = await res.json()
    setGestores(Array.isArray(data) ? data : [])
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/empresa/gestores-rh/${deleteConfirmId}`, { method: 'DELETE' })
      if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Erro ao remover gestor') }
      await handleGestorSaved()
      setDeleteConfirmId(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao remover gestor')
    } finally {
      setDeleting(false)
    }
  }

  const handleSaveEmpresa = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingEmpresa(true)
    try {
      const res = await fetch('/api/empresa/perfil', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empresaForm),
      })
      const data = await res.json()
      if (res.ok) {
        setEmpresa(prev => prev ? { ...prev, ...data.empresa } : prev)
        setEditingEmpresa(false)
        toast.success('Dados da empresa atualizados!')
      } else {
        toast.error(data.error || 'Erro ao salvar')
      }
    } catch {
      toast.error('Erro ao salvar dados')
    } finally {
      setSavingEmpresa(false)
    }
  }

  const isAdmin = user?.role === 'admin'

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
        <Settings className="w-6 h-6 text-[#00D4FF]" /> Configurações da Empresa
      </h1>

      {/* Dados da Empresa */}
      <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e2a5e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#00D4FF]" />
            <span className="text-sm font-semibold text-white">Dados da Empresa</span>
          </div>
          {isAdmin && !editingEmpresa && (
            <button
              onClick={() => setEditingEmpresa(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1e2a5e] text-gray-400 rounded-lg text-xs font-semibold hover:text-white hover:border-[#00D4FF]/40 transition-all"
            >
              <Edit2 className="w-3.5 h-3.5" /> Editar
            </button>
          )}
        </div>

        {loadingEmpresa ? (
          <div className="px-4 py-8 text-center text-gray-500 text-sm">Carregando...</div>
        ) : editingEmpresa ? (
          <form onSubmit={handleSaveEmpresa} className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Nome da Empresa</label>
              <input
                type="text"
                value={empresaForm.nome}
                onChange={e => setEmpresaForm(p => ({ ...p, nome: e.target.value }))}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">CNPJ</label>
              <input
                type="text"
                value={empresaForm.cnpj}
                onChange={e => setEmpresaForm(p => ({ ...p, cnpj: e.target.value }))}
                placeholder="00.000.000/0000-00"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">E-mail de Contato</label>
              <input
                type="email"
                value={empresaForm.email_contato}
                onChange={e => setEmpresaForm(p => ({ ...p, email_contato: e.target.value }))}
                placeholder="contato@empresa.com"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Telefone</label>
              <input
                type="tel"
                value={empresaForm.telefone}
                onChange={e => setEmpresaForm(p => ({ ...p, telefone: e.target.value }))}
                placeholder="(11) 99999-9999"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Segmento</label>
              <div className="relative">
                <select
                  value={empresaForm.segmento}
                  onChange={e => setEmpresaForm(p => ({ ...p, segmento: e.target.value }))}
                  className={`${inputClass} appearance-none cursor-pointer`}
                >
                  <option value="">Selecione o segmento</option>
                  {SEGMENTOS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => { setEditingEmpresa(false); setEmpresaForm({ nome: empresa?.nome || '', cnpj: empresa?.cnpj || '', segmento: empresa?.segmento || '', email_contato: empresa?.email_contato || '', telefone: empresa?.telefone || '' }) }}
                disabled={savingEmpresa}
                className="px-4 py-2 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingEmpresa}
                className="px-4 py-2 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-60"
              >
                {savingEmpresa ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoField icon={<Building2 className="w-4 h-4" />} label="Nome" value={empresa?.nome} />
            <InfoField icon={<FileText className="w-4 h-4" />} label="CNPJ" value={empresa?.cnpj} />
            <InfoField icon={<Mail className="w-4 h-4" />} label="E-mail de Contato" value={empresa?.email_contato} />
            <InfoField icon={<Phone className="w-4 h-4" />} label="Telefone" value={empresa?.telefone} />
            <InfoField icon={<Globe className="w-4 h-4" />} label="Segmento" value={empresa?.segmento} />
            <InfoField icon={<Shield className="w-4 h-4" />} label="Plano" value={empresa?.plano} badge />
          </div>
        )}
      </div>

      {/* Equipe de RH */}
      <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e2a5e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#00D4FF]" />
            <span className="text-sm font-semibold text-white">Equipe de RH</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsFormGestorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Novo Gestor RH
            </button>
            <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) { setInviteLink(''); setCopied(false); setInviteDepts([]) } }}>
              <DialogTrigger render={<button className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all" />}>
                <UserPlus className="w-3.5 h-3.5" /> Convidar
              </DialogTrigger>
              <DialogContent className="bg-[#0A0E27] border-[#1e2a5e]">
                <DialogHeader><DialogTitle className="text-white">Convidar Gestor de RH</DialogTitle></DialogHeader>
                <form onSubmit={handleInvite} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-300">E-mail</label>
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      required
                      placeholder="gestor@empresa.com"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-300">
                      Setores que pode gerenciar <span className="text-red-400">*</span>
                    </label>
                    {departamentos.length === 0 ? (
                      <p className="text-xs text-gray-500 py-2">Nenhum setor cadastrado na empresa.</p>
                    ) : (
                      <div className="max-h-40 overflow-y-auto space-y-3 pr-1">
                        {departamentos.map(dept => (
                          <div key={dept.id} className="flex items-start space-x-3">
                            <Checkbox
                              id={`invite-dept-${dept.id}`}
                              checked={inviteDepts.includes(dept.id)}
                              onCheckedChange={checked =>
                                setInviteDepts(prev => checked ? [...prev, dept.id] : prev.filter(id => id !== dept.id))
                              }
                              className="mt-1"
                            />
                            <label htmlFor={`invite-dept-${dept.id}`} className="flex-1 text-sm cursor-pointer">
                              <div className="font-medium text-foreground">{dept.nome}</div>
                              {dept.descricao && <div className="text-xs text-muted-foreground">{dept.descricao}</div>}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-60"
                  >
                    {saving ? 'Enviando...' : 'Enviar Convite por E-mail'}
                  </button>
                </form>

                {inviteLink && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-amber-400">E-mail não enviado. Compartilhe o link abaixo manualmente:</p>
                    <div className="flex items-center gap-2">
                      <input value={inviteLink} readOnly className={`${inputClass} text-xs font-mono`} />
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="shrink-0 p-2 border border-[#1e2a5e] rounded-lg text-gray-400 hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition-all"
                      >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">Válido por 7 dias.</p>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e2a5e]">
              {['Nome', 'E-mail', 'Função', 'Status', 'Ações'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingGestores ? (
              <tr><td colSpan={5} className="text-center py-6 text-gray-500">Carregando...</td></tr>
            ) : gestores.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-6 text-gray-500">Nenhum membro na equipe.</td></tr>
            ) : gestores.map(g => (
              <tr key={g.id} className="border-b border-[#1e2a5e]/50 hover:bg-white/[0.02] transition-colors last:border-0">
                <td className="px-4 py-3.5 font-medium text-white">{g.nome_completo}</td>
                <td className="px-4 py-3.5 text-gray-400">{g.email}</td>
                <td className="px-4 py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/20">
                    {g.role.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${g.ativo ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20' : 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20'}`}>
                    {g.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-1">
                    <button
                      onClick={() => { setSelectedGestor(g); setIsFormGestorOpen(true) }}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-[#00D4FF] hover:bg-[#00D4FF]/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(g.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isFormGestorOpen && user?.empresa_id && (
        <FormGestorRH
          empresaId={user.empresa_id}
          onClose={() => { setIsFormGestorOpen(false); setSelectedGestor(null) }}
          onSaved={handleGestorSaved}
          gestor={selectedGestor || undefined}
        />
      )}

      <Dialog open={!!deleteConfirmId} onOpenChange={open => !open && setDeleteConfirmId(null)}>
        <DialogContent className="bg-[#0A0E27] border-[#1e2a5e] sm:max-w-[400px]">
          <DialogHeader><DialogTitle className="text-white">Remover Gestor RH</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-400">Tem certeza que deseja remover este gestor? Esta ação não pode ser desfeita.</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmId(null)}
              disabled={deleting}
              className="px-4 py-2 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="px-4 py-2 bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 rounded-lg text-sm hover:bg-[#EF4444]/20 transition-all disabled:opacity-50"
            >
              {deleting ? 'Removendo...' : 'Remover'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoField({ icon, label, value, badge }: { icon: React.ReactNode; label: string; value?: string | null; badge?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-gray-500">{icon}</div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">{label}</p>
        {value ? (
          badge ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/20 capitalize">{value}</span>
          ) : (
            <p className="text-sm text-white">{value}</p>
          )
        ) : (
          <p className="text-sm text-gray-600 italic">Não informado</p>
        )}
      </div>
    </div>
  )
}
