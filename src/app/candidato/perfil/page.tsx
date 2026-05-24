'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { maskPhone, maskDate, maskCurrency, maskCPF, validatePassword } from '@/lib/utils/masks'
import {
  User, MapPin, GraduationCap, Briefcase, Target,
  Plus, Trash2, Save, Eye, EyeOff, Link2, Check,
} from 'lucide-react'

const BR_ESTADOS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS',
  'MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC',
  'SP','SE','TO',
]

const inputClass = 'w-full px-4 py-3 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-all placeholder:text-gray-700'
const selectClass = `${inputClass} appearance-none cursor-pointer`
const labelClass = 'text-sm font-semibold text-gray-300'

function dateToDisplay(iso: string | null): string {
  if (!iso) return ''
  const d = iso.slice(0, 10).split('-')
  if (d.length !== 3) return ''
  return `${d[2]}/${d[1]}/${d[0]}`
}

function dateToISO(val: string): string | null {
  const d = val.replace(/\D/g, '')
  if (d.length !== 8) return null
  return `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`
}

interface Formacao {
  id?: string; instituicao: string; curso: string; grau: string
  status_formacao: string; data_inicio: string; data_conclusao: string
}

interface Experiencia {
  id?: string; empresa: string; cargo: string; tipo: string
  data_inicio: string; data_fim: string; trabalha_atualmente: boolean; descricao: string
}

const emptyFormacao = (): Formacao => ({
  instituicao: '', curso: '', grau: '', status_formacao: '', data_inicio: '', data_conclusao: '',
})

const emptyExperiencia = (): Experiencia => ({
  empresa: '', cargo: '', tipo: '', data_inicio: '', data_fim: '', trabalha_atualmente: false, descricao: '',
})

export default function CandidatoPerfilPage() {
  const { user, refetch } = useAuth()
  const [loadingData, setLoadingData] = useState(true)

  // Conta
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')

  // Dados pessoais
  const [dados, setDados] = useState({ cpf: '', data_nascimento: '', cidade: '', estado: '', linkedin_url: '' })

  // Formação
  const [formacoes, setFormacoes] = useState<Formacao[]>([emptyFormacao()])

  // Experiência
  const [experiencias, setExperiencias] = useState<Experiencia[]>([emptyExperiencia()])

  // Preferências
  const [prefs, setPrefs] = useState({
    area_desejada: '', modalidade: '', pretensao_salarial: '', disponibilidade: '', tipo_vaga: '',
  })

  // Senha
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  // Status por seção
  const [saving, setSaving] = useState<Record<string, boolean>>({})
  const [messages, setMessages] = useState<Record<string, { text: string; ok: boolean }>>({})

  const setMsg = (section: string, text: string, ok: boolean) => {
    setMessages(m => ({ ...m, [section]: { text, ok } }))
    setTimeout(() => setMessages(m => { const n = { ...m }; delete n[section]; return n }), 3000)
  }

  useEffect(() => {
    if (!user) return
    setNome(user.nome_completo || '')
    setTelefone(user.telefone || '')

    fetch('/api/candidato/perfil', { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        const dp = d.dados_pessoais || {}
        setDados({
          cpf: dp.cpf ? maskCPF(dp.cpf) : '',
          data_nascimento: dateToDisplay(dp.data_nascimento),
          cidade: dp.cidade || '',
          estado: dp.estado || '',
          linkedin_url: dp.linkedin_url || '',
        })
        setFormacoes(d.formacoes?.length > 0
          ? d.formacoes.map((f: Record<string, string | null>) => ({
              id: f.id ?? undefined,
              instituicao: f.instituicao ?? '',
              curso: f.curso ?? '',
              grau: f.grau ?? '',
              status_formacao: f.status_formacao ?? '',
              data_inicio: dateToDisplay(f.data_inicio),
              data_conclusao: dateToDisplay(f.data_conclusao),
            }))
          : [emptyFormacao()]
        )
        setExperiencias(d.experiencias?.length > 0
          ? d.experiencias.map((e: Record<string, string | boolean | null>) => ({
              id: e.id ?? undefined,
              empresa: e.empresa ?? '',
              cargo: e.cargo ?? '',
              tipo: e.tipo ?? '',
              data_inicio: dateToDisplay(e.data_inicio as string | null),
              data_fim: dateToDisplay(e.data_fim as string | null),
              trabalha_atualmente: e.trabalha_atualmente ?? false,
              descricao: e.descricao ?? '',
            }))
          : [emptyExperiencia()]
        )
        if (d.preferencias && Object.keys(d.preferencias).length > 0) {
          const p = d.preferencias
          setPrefs({
            area_desejada: p.area_desejada ?? '',
            modalidade: p.modalidade ?? '',
            pretensao_salarial: p.pretensao_salarial ?? '',
            disponibilidade: p.disponibilidade ?? '',
            tipo_vaga: p.tipo_vaga ?? '',
          })
        }
      })
      .finally(() => setLoadingData(false))
  }, [user])

  const saveConta = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(s => ({ ...s, conta: true }))
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome_completo: nome, telefone: telefone.replace(/\D/g, '') }),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      await refetch()
      setMsg('conta', 'Dados da conta salvos!', true)
    } catch {
      setMsg('conta', 'Erro ao salvar dados da conta', false)
    } finally {
      setSaving(s => ({ ...s, conta: false }))
    }
  }

  const saveDados = async () => {
    setSaving(s => ({ ...s, dados: true }))
    try {
      const res = await fetch('/api/candidato/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: 'dados_pessoais',
          ...dados,
          cpf: dados.cpf.replace(/\D/g, '') || null,
          data_nascimento: dateToISO(dados.data_nascimento),
        }),
        credentials: 'include',
      })
      if (!res.ok) throw new Error()
      setMsg('dados', 'Dados pessoais salvos!', true)
    } catch {
      setMsg('dados', 'Erro ao salvar', false)
    } finally {
      setSaving(s => ({ ...s, dados: false }))
    }
  }

  const saveFormacoes = async () => {
    setSaving(s => ({ ...s, formacao: true }))
    try {
      const res = await fetch('/api/candidato/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: 'formacao',
          formacoes: formacoes.map(f => ({ ...f, data_inicio: dateToISO(f.data_inicio), data_conclusao: dateToISO(f.data_conclusao) })),
        }),
        credentials: 'include',
      })
      if (!res.ok) throw new Error()
      setMsg('formacao', 'Formação salva!', true)
    } catch {
      setMsg('formacao', 'Erro ao salvar', false)
    } finally {
      setSaving(s => ({ ...s, formacao: false }))
    }
  }

  const saveExperiencias = async () => {
    setSaving(s => ({ ...s, exp: true }))
    try {
      const res = await fetch('/api/candidato/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: 'experiencia',
          experiencias: experiencias.map(e => ({ ...e, data_inicio: dateToISO(e.data_inicio), data_fim: dateToISO(e.data_fim) })),
        }),
        credentials: 'include',
      })
      if (!res.ok) throw new Error()
      setMsg('exp', 'Experiências salvas!', true)
    } catch {
      setMsg('exp', 'Erro ao salvar', false)
    } finally {
      setSaving(s => ({ ...s, exp: false }))
    }
  }

  const savePrefs = async () => {
    setSaving(s => ({ ...s, prefs: true }))
    try {
      const res = await fetch('/api/candidato/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step: 'preferencias', ...prefs }),
        credentials: 'include',
      })
      if (!res.ok) throw new Error()
      await refetch()
      setMsg('prefs', 'Preferências salvas!', true)
    } catch {
      setMsg('prefs', 'Erro ao salvar', false)
    } finally {
      setSaving(s => ({ ...s, prefs: false }))
    }
  }

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const { valid } = validatePassword(newPassword)
    if (!valid) { setMsg('senha', 'Senha deve ter mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 número', false); return }
    if (newPassword !== confirmPassword) { setMsg('senha', 'As senhas não conferem', false); return }
    setSavingPassword(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }), credentials: 'include',
      })
      if (!res.ok) throw new Error()
      setNewPassword('')
      setConfirmPassword('')
      setMsg('senha', 'Senha alterada com sucesso!', true)
    } catch {
      setMsg('senha', 'Erro ao alterar senha', false)
    } finally {
      setSavingPassword(false)
    }
  }

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-7 h-7 border-2 border-[#00D4FF]/20 border-t-[#00D4FF] rounded-full animate-spin" />
      </div>
    )
  }

  const SectionHeader = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
    <div className="flex items-center gap-2.5 mb-6">
      <div className="w-8 h-8 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-[#00D4FF]" />
      </div>
      <h2 className="text-base font-bold text-white">{title}</h2>
    </div>
  )

  const StatusMsg = ({ section }: { section: string }) => {
    const m = messages[section]
    if (!m) return null
    return (
      <p className={cn('text-sm font-medium animate-in fade-in', m.ok ? 'text-emerald-400' : 'text-red-400')}>
        {m.text}
      </p>
    )
  }

  const SaveBtn = ({ section, onClick }: { section: string; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={saving[section]}
      className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
    >
      {saving[section]
        ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        : <><Save className="w-4 h-4" /> Salvar</>
      }
    </button>
  )

  const togglePref = (key: 'modalidade' | 'tipo_vaga', val: string) =>
    setPrefs(p => ({ ...p, [key]: p[key] === val ? '' : val }))

  const toggleBtn = (current: string, val: string, label: string, onClick: () => void) => (
    <button
      key={val}
      type="button"
      onClick={onClick}
      className={cn(
        'px-3 py-2 rounded-lg text-sm border transition-all',
        current === val
          ? 'bg-[#00D4FF]/10 border-[#00D4FF] text-[#00D4FF] font-medium'
          : 'bg-white/[0.03] border-white/[0.08] text-gray-400 hover:border-[#00D4FF]/40',
      )}
    >
      {label}
    </button>
  )

  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <User className="w-8 h-8 text-[#00D4FF]" /> Meu Perfil
        </h1>
        <p className="text-gray-400 text-sm mt-1">Gerencie todas suas informações pessoais e profissionais.</p>
      </div>

      {/* Dados da conta */}
      <div className="glass-card p-6">
        <SectionHeader icon={User} title="Dados da Conta" />
        <form onSubmit={saveConta} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Nome Completo</label>
              <input value={nome} onChange={e => setNome(e.target.value)} className={inputClass} placeholder="Seu nome" />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>E-mail <span className="text-[10px] text-gray-500 font-normal ml-1">(não pode ser alterado)</span></label>
              <input value={user?.email || ''} disabled className={`${inputClass} opacity-40 cursor-not-allowed`} />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>WhatsApp</label>
              <input value={telefone} onChange={e => setTelefone(maskPhone(e.target.value))} placeholder="(00) 00000-0000" inputMode="numeric" className={inputClass} />
            </div>
          </div>
          <div className="flex items-center gap-4 pt-2">
            <button type="submit" disabled={saving.conta} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
              {saving.conta ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Salvar</>}
            </button>
            <StatusMsg section="conta" />
          </div>
        </form>
      </div>

      {/* Dados pessoais */}
      <div className="glass-card p-6">
        <SectionHeader icon={MapPin} title="Dados Pessoais" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className={labelClass}>CPF</label>
            <input
              type="text" inputMode="numeric" placeholder="000.000.000-00" maxLength={14}
              value={dados.cpf}
              onChange={e => setDados(d => ({ ...d, cpf: maskCPF(e.target.value) }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Data de nascimento</label>
            <input
              type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10}
              value={dados.data_nascimento}
              onChange={e => setDados(d => ({ ...d, data_nascimento: maskDate(e.target.value) }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>LinkedIn <span className="text-xs text-gray-500 font-normal">(opcional)</span></label>
            <div className="relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input
                placeholder="linkedin.com/in/seu-perfil"
                value={dados.linkedin_url}
                onChange={e => setDados(d => ({ ...d, linkedin_url: e.target.value }))}
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Cidade</label>
            <input placeholder="Ex: São Paulo" value={dados.cidade} onChange={e => setDados(d => ({ ...d, cidade: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Estado</label>
            <select value={dados.estado} onChange={e => setDados(d => ({ ...d, estado: e.target.value }))} className={selectClass}>
              <option value="">Selecione</option>
              {BR_ESTADOS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/[0.05]">
          <SaveBtn section="dados" onClick={saveDados} />
          <StatusMsg section="dados" />
        </div>
      </div>

      {/* Formação */}
      <div className="glass-card p-6">
        <SectionHeader icon={GraduationCap} title="Formação Acadêmica" />
        <div className="space-y-4">
          {formacoes.map((f, i) => (
            <div key={i} className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Formação {i + 1}</span>
                {formacoes.length > 1 && (
                  <button onClick={() => setFormacoes(fs => fs.filter((_, idx) => idx !== i))} className="text-gray-600 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2 space-y-2">
                  <label className={labelClass}>Instituição <span className="text-red-400">*</span></label>
                  <input placeholder="Ex: Universidade de São Paulo" value={f.instituicao} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, instituicao: e.target.value } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Curso</label>
                  <input placeholder="Ex: Engenharia de Software" value={f.curso} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, curso: e.target.value } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Grau</label>
                  <select value={f.grau} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, grau: e.target.value } : x))} className={selectClass}>
                    <option value="">Selecione</option>
                    <option value="tecnico">Técnico</option>
                    <option value="graduacao">Graduação</option>
                    <option value="pos">Pós-graduação</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Status</label>
                  <select value={f.status_formacao} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, status_formacao: e.target.value } : x))} className={selectClass}>
                    <option value="">Selecione</option>
                    <option value="cursando">Cursando</option>
                    <option value="concluido">Concluído</option>
                    <option value="trancado">Trancado</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Início</label>
                  <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} value={f.data_inicio} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, data_inicio: maskDate(e.target.value) } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Conclusão</label>
                  <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} value={f.data_conclusao} onChange={e => setFormacoes(fs => fs.map((x, idx) => idx === i ? { ...x, data_conclusao: maskDate(e.target.value) } : x))} disabled={f.status_formacao === 'cursando'} className={cn(inputClass, f.status_formacao === 'cursando' && 'opacity-40 cursor-not-allowed')} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => setFormacoes(fs => [...fs, emptyFormacao()])} className="flex items-center gap-2 text-sm text-[#00D4FF] hover:text-[#00D4FF]/80 transition-colors">
            <Plus className="w-4 h-4" /> Adicionar formação
          </button>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/[0.05]">
          <SaveBtn section="formacao" onClick={saveFormacoes} />
          <StatusMsg section="formacao" />
        </div>
      </div>

      {/* Experiência */}
      <div className="glass-card p-6">
        <SectionHeader icon={Briefcase} title="Experiência Profissional" />
        <div className="space-y-4">
          {experiencias.map((e, i) => (
            <div key={i} className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Experiência {i + 1}</span>
                {experiencias.length > 1 && (
                  <button onClick={() => setExperiencias(es => es.filter((_, idx) => idx !== i))} className="text-gray-600 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className={labelClass}>Empresa <span className="text-red-400">*</span></label>
                  <input placeholder="Nome da empresa" value={e.empresa} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, empresa: ev.target.value } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Cargo <span className="text-red-400">*</span></label>
                  <input placeholder="Ex: Desenvolvedor Frontend" value={e.cargo} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, cargo: ev.target.value } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Tipo</label>
                  <select value={e.tipo} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, tipo: ev.target.value } : x))} className={selectClass}>
                    <option value="">Selecione</option>
                    <option value="estagio">Estágio</option>
                    <option value="clt">CLT</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="pj">PJ</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={e.trabalha_atualmente} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, trabalha_atualmente: ev.target.checked } : x))} className="w-4 h-4 accent-[#00D4FF]" />
                    <span className="text-sm text-gray-400">Trabalho aqui atualmente</span>
                  </label>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Data de início</label>
                  <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} value={e.data_inicio} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, data_inicio: maskDate(ev.target.value) } : x))} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Data de saída</label>
                  <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} value={e.data_fim} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, data_fim: maskDate(ev.target.value) } : x))} disabled={e.trabalha_atualmente} className={cn(inputClass, e.trabalha_atualmente && 'opacity-40 cursor-not-allowed')} />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className={labelClass}>Descrição das atividades</label>
                  <textarea placeholder="Descreva suas principais atividades e conquistas..." value={e.descricao} onChange={ev => setExperiencias(es => es.map((x, idx) => idx === i ? { ...x, descricao: ev.target.value } : x))} rows={3} className={`${inputClass} resize-none`} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => setExperiencias(es => [...es, emptyExperiencia()])} className="flex items-center gap-2 text-sm text-[#00D4FF] hover:text-[#00D4FF]/80 transition-colors">
            <Plus className="w-4 h-4" /> Adicionar experiência
          </button>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/[0.05]">
          <SaveBtn section="exp" onClick={saveExperiencias} />
          <StatusMsg section="exp" />
        </div>
      </div>

      {/* Preferências */}
      <div className="glass-card p-6">
        <SectionHeader icon={Target} title="Preferências de Vaga" />
        <div className="space-y-5">
          <div className="space-y-2">
            <label className={labelClass}>Área desejada</label>
            <input placeholder="Ex: Tecnologia, Marketing, Vendas..." value={prefs.area_desejada} onChange={e => setPrefs(p => ({ ...p, area_desejada: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Modalidade</label>
            <div className="flex flex-wrap gap-2">
              {[['remoto','Remoto'],['hibrido','Híbrido'],['presencial','Presencial']].map(([v, l]) =>
                toggleBtn(prefs.modalidade, v, l, () => togglePref('modalidade', v))
              )}
            </div>
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Tipo de vaga</label>
            <div className="flex flex-wrap gap-2">
              {[['estagio','Estágio'],['junior','Júnior'],['pleno','Pleno'],['freelancer','Freelancer']].map(([v, l]) =>
                toggleBtn(prefs.tipo_vaga, v, l, () => togglePref('tipo_vaga', v))
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Pretensão salarial <span className="text-xs text-gray-500 font-normal">(opcional)</span></label>
              <input
                placeholder="Ex: R$ 3.000,00"
                inputMode="numeric"
                value={prefs.pretensao_salarial}
                onChange={e => setPrefs(p => ({ ...p, pretensao_salarial: maskCurrency(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>Disponibilidade</label>
              <select value={prefs.disponibilidade} onChange={e => setPrefs(p => ({ ...p, disponibilidade: e.target.value }))} className={selectClass}>
                <option value="">Selecione</option>
                <option value="imediata">Imediata</option>
                <option value="15_dias">Em 15 dias</option>
                <option value="30_dias">Em 30 dias</option>
                <option value="a_combinar">A combinar</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/[0.05]">
          <SaveBtn section="prefs" onClick={savePrefs} />
          <StatusMsg section="prefs" />
        </div>
      </div>

      {/* Senha */}
      <div className="glass-card p-6">
        <SectionHeader icon={User} title="Segurança" />
        <form onSubmit={savePassword} className="space-y-4 max-w-sm">
          <div className="space-y-2">
            <label className={labelClass}>Nova senha</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                minLength={8}
                required
                className={`${inputClass} pr-11`}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00D4FF] transition-colors">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Confirmar nova senha</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Repita a senha"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                className={`${inputClass} pr-11`}
              />
              <button type="button" onClick={() => setShowConfirmPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00D4FF] transition-colors">
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-red-400">As senhas não conferem</p>
            )}
            {confirmPassword && newPassword === confirmPassword && (
              <p className="text-xs text-green-400">✓ Senhas conferem</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            <button type="submit" disabled={savingPassword} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
              {savingPassword ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="w-4 h-4" /> Alterar Senha</>}
            </button>
            <StatusMsg section="senha" />
          </div>
        </form>
      </div>
    </div>
  )
}
