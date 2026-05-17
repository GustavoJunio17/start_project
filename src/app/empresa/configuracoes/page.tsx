'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import type { User } from '@/types/database'
import { Settings, UserPlus, Shield, Plus, Edit2, Trash2, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { FormGestorRH } from '@/components/empresa/FormGestorRH'
import { useCargosEDepartamentos } from '@/hooks/useCargosEDepartamentos'
import { Checkbox } from '@/components/ui/checkbox'

export default function ConfiguracoesPage() {
  const { user } = useAuth()
  const [gestores, setGestores] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('gestor_rh')
  const [inviteDepts, setInviteDepts] = useState<string[]>([])
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [isFormGestorOpen, setIsFormGestorOpen] = useState(false)
  const [selectedGestor, setSelectedGestor] = useState<User | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { departamentos } = useCargosEDepartamentos(user?.empresa_id || '')

  useEffect(() => {
    if (!user?.empresa_id) return
    async function load() {
      const res = await fetch('/api/empresa/gestores-rh')
      const data = await res.json()
      setGestores(Array.isArray(data) ? data : [])
      setLoading(false)
    }
    load()
  }, [user])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.empresa_id) return
    setSaving(true)
    setInviteLink('')
    try {
      const res = await fetch('/api/convites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: inviteEmail, role: inviteRole, departamentos: inviteDepts }) })
      const data = await res.json()
      if (res.ok) {
        if (data.emailEnviado) {
          toast.success(`Convite enviado para ${inviteEmail}`)
          setInviteEmail('')
          setInviteRole('gestor_rh')
          setInviteDepts([])
          setDialogOpen(false)
        } else {
          // Email falhou — mostra o link para o admin copiar manualmente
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
    setIsFormGestorOpen(false); setSelectedGestor(null)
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
      await handleGestorSaved(); setDeleteConfirmId(null)
    } catch (err) { alert(err instanceof Error ? err.message : 'Erro ao remover gestor') }
    finally { setDeleting(false) }
  }

  const inputClass = "w-full px-3 py-2.5 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors"

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
        <Settings className="w-6 h-6 text-[#00D4FF]" /> Configurações da Empresa
      </h1>

      <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e2a5e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#00D4FF]" />
            <span className="text-sm font-semibold text-white">Equipe de RH</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsFormGestorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all">
              <Plus className="w-3.5 h-3.5" /> Novo Gestor RH
            </button>
            <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) { setInviteLink(''); setCopied(false); setInviteDepts([]) } }}>
              <DialogTrigger render={<button className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all" />}>
                <UserPlus className="w-3.5 h-3.5" /> Convidar
              </DialogTrigger>
              <DialogContent className="bg-[#0A0E27] border-[#1e2a5e]">
                <DialogHeader><DialogTitle className="text-white">Convidar para a Equipe</DialogTitle></DialogHeader>
                <form onSubmit={handleInvite} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-300">E-mail</label>
                    <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} required placeholder="colaborador@empresa.com" className={inputClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-300">Função</label>
                    <div className="relative">
                      <select
                        value={inviteRole}
                        onChange={e => setInviteRole(e.target.value)}
                        className={`${inputClass} appearance-none cursor-pointer`}
                      >
                        <option value="gestor_rh">Gestor de RH</option>
                        <option value="colaborador">Colaborador</option>
                        <option value="admin">Administrador</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>
                  {inviteRole === 'gestor_rh' && (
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
                                onCheckedChange={checked => {
                                  setInviteDepts(prev =>
                                    checked ? [...prev, dept.id] : prev.filter(id => id !== dept.id)
                                  )
                                }}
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
                  )}

                  <button type="submit" disabled={saving}
                    className="w-full py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-60">
                    {saving ? 'Enviando...' : 'Enviar Convite por E-mail'}
                  </button>
                </form>

                {inviteLink && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-amber-400">E-mail não enviado. Compartilhe o link abaixo manualmente:</p>
                    <div className="flex items-center gap-2">
                      <input value={inviteLink} readOnly className={`${inputClass} text-xs font-mono`} />
                      <button type="button" onClick={handleCopy}
                        className="shrink-0 p-2 border border-[#1e2a5e] rounded-lg text-gray-400 hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition-all">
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
            {loading ? (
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
                    <button onClick={() => { setSelectedGestor(g); setIsFormGestorOpen(true) }}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-[#00D4FF] hover:bg-[#00D4FF]/10 transition-colors">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteConfirmId(g.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors">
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
        <FormGestorRH empresaId={user.empresa_id} onClose={() => { setIsFormGestorOpen(false); setSelectedGestor(null) }} onSaved={handleGestorSaved} gestor={selectedGestor || undefined} />
      )}

      <Dialog open={!!deleteConfirmId} onOpenChange={open => !open && setDeleteConfirmId(null)}>
        <DialogContent className="bg-[#0A0E27] border-[#1e2a5e] sm:max-w-[400px]">
          <DialogHeader><DialogTitle className="text-white">Remover Gestor RH</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-400">Tem certeza que deseja remover este gestor? Esta ação não pode ser desfeita.</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteConfirmId(null)} disabled={deleting}
              className="px-4 py-2 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all disabled:opacity-50">
              Cancelar
            </button>
            <button type="button" onClick={handleDeleteConfirm} disabled={deleting}
              className="px-4 py-2 bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 rounded-lg text-sm hover:bg-[#EF4444]/20 transition-all disabled:opacity-50">
              {deleting ? 'Removendo...' : 'Remover'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
