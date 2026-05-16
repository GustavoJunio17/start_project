'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, ChevronRight, ChevronLeft, Check, Zap, Link2, MapPin, Briefcase, GraduationCap, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { maskDate, maskCurrency } from '@/lib/utils/masks'

function dateToISO(val: string): string | null {
  const d = val.replace(/\D/g, '')
  if (d.length !== 8) return null
  return `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`
}

function DateInput({ value, onChange, placeholder = 'dd/mm/aaaa' }: {
  value: string; onChange: (v: string) => void; placeholder?: string
}) {
  return (
    <input
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(maskDate(e.target.value))}
      maxLength={10}
      className={inputClass}
    />
  )
}

const BR_ESTADOS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS',
  'MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC',
  'SP','SE','TO',
]

const STEPS = [
  { id: 1, label: 'Pessoal',   icon: MapPin },
  { id: 2, label: 'Formação',  icon: GraduationCap },
  { id: 3, label: 'Experiência', icon: Briefcase },
  { id: 4, label: 'Preferências', icon: Target },
]

interface Formacao {
  instituicao: string
  curso: string
  grau: string
  status_formacao: string
  data_inicio: string
  data_conclusao: string
}

interface Experiencia {
  empresa: string
  cargo: string
  tipo: string
  data_inicio: string
  data_fim: string
  trabalha_atualmente: boolean
  descricao: string
}

const emptyFormacao = (): Formacao => ({
  instituicao: '', curso: '', grau: '', status_formacao: '', data_inicio: '', data_conclusao: '',
})

const emptyExperiencia = (): Experiencia => ({
  empresa: '', cargo: '', tipo: '', data_inicio: '', data_fim: '', trabalha_atualmente: false, descricao: '',
})

const inputClass = 'w-full bg-[#0A0E27] border border-[#1e2a5e] rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-[#00D4FF]/60 focus:ring-1 focus:ring-[#00D4FF]/15 transition-colors'
const selectClass = `${inputClass} appearance-none cursor-pointer`
const labelClass = 'block text-xs font-medium text-gray-400 mb-1.5'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Step 1
  const [dados, setDados] = useState({ data_nascimento: '', cidade: '', estado: '', linkedin_url: '' })

  // Step 2
  const [formacoes, setFormacoes] = useState<Formacao[]>([emptyFormacao()])

  // Step 3
  const [experiencias, setExperiencias] = useState<Experiencia[]>([emptyExperiencia()])

  // Step 4
  const [prefs, setPrefs] = useState({
    area_desejada: '', modalidade: '', pretensao_salarial: '', disponibilidade: '', tipo_vaga: '',
  })

  const save = async (stepName: string, data: object) => {
    const res = await fetch('/api/candidato/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ step: stepName, ...data }),
      credentials: 'include',
    })
    if (!res.ok) {
      const d = await res.json()
      throw new Error(d.error || 'Erro ao salvar')
    }
  }

  const handleNext = async () => {
    setError('')
    setSaving(true)
    try {
      if (step === 1) {
        await save('dados_pessoais', {
          ...dados,
          data_nascimento: dateToISO(dados.data_nascimento),
        })
      } else if (step === 2) {
        await save('formacao', {
          formacoes: formacoes.map(f => ({
            ...f,
            data_inicio: dateToISO(f.data_inicio),
            data_conclusao: dateToISO(f.data_conclusao),
          })),
        })
      } else if (step === 3) {
        await save('experiencia', {
          experiencias: experiencias.map(e => ({
            ...e,
            data_inicio: dateToISO(e.data_inicio),
            data_fim: dateToISO(e.data_fim),
          })),
        })
      } else if (step === 4) {
        await save('preferencias', prefs)
        router.push('/candidato/dashboard')
        return
      }
      setStep(s => s + 1)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setSaving(false)
    }
  }

  const handleSkip = () => {
    if (step === 4) {
      router.push('/candidato/dashboard')
    } else {
      setStep(s => s + 1)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center">
            <Zap size={14} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-[#00D4FF]">START PRO</span>
        </div>
        <h1 className="text-2xl font-bold text-white">Complete seu perfil</h1>
        <p className="text-gray-400 text-sm">Quanto mais completo, mais visível você fica para as empresas.</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-between">
        {STEPS.map((s, i) => {
          const done = step > s.id
          const active = step === s.id
          const Icon = s.icon
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all',
                  done  && 'bg-[#00D4FF] border-[#00D4FF]',
                  active && 'bg-[#00D4FF]/10 border-[#00D4FF]',
                  !done && !active && 'bg-[#111633] border-[#1e2a5e]',
                )}>
                  {done
                    ? <Check size={15} className="text-white" />
                    : <Icon size={15} className={active ? 'text-[#00D4FF]' : 'text-gray-600'} />
                  }
                </div>
                <span className={cn('text-[10px] font-medium hidden sm:block', active ? 'text-[#00D4FF]' : done ? 'text-gray-400' : 'text-gray-600')}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('flex-1 h-px mx-2 transition-colors', step > s.id ? 'bg-[#00D4FF]' : 'bg-[#1e2a5e]')} />
              )}
            </div>
          )
        })}
      </div>

      {/* Card */}
      <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-8">
        {step === 1 && <StepDadosPessoais dados={dados} setDados={setDados} />}
        {step === 2 && <StepFormacao formacoes={formacoes} setFormacoes={setFormacoes} />}
        {step === 3 && <StepExperiencia experiencias={experiencias} setExperiencias={setExperiencias} />}
        {step === 4 && <StepPreferencias prefs={prefs} setPrefs={setPrefs} />}

        {error && (
          <p className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#1e2a5e]">
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                onClick={() => setStep(s => s - 1)}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Voltar
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSkip}
              disabled={saving}
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors disabled:opacity-40"
            >
              {step === 4 ? 'Pular e finalizar' : 'Pular'}
            </button>

            <button
              onClick={handleNext}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {step === 4 ? 'Finalizar' : 'Salvar e continuar'}
                  {step < 4 && <ChevronRight size={15} />}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-gray-600">
        Você pode editar essas informações a qualquer momento no seu{' '}
        <button onClick={() => router.push('/candidato/perfil')} className="text-[#00D4FF] hover:underline">
          perfil
        </button>
        .
      </p>
    </div>
  )
}

function StepDadosPessoais({ dados, setDados }: {
  dados: { data_nascimento: string; cidade: string; estado: string; linkedin_url: string }
  setDados: (d: typeof dados) => void
}) {
  const set = (key: string, val: string) => setDados({ ...dados, [key]: val })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white">Dados pessoais</h2>
        <p className="text-sm text-gray-400 mt-1">Informações básicas sobre você.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Data de nascimento</label>
          <DateInput value={dados.data_nascimento} onChange={v => set('data_nascimento', v)} />
        </div>
        <div>
          <label className={labelClass}>LinkedIn <span className="text-gray-600">(opcional)</span></label>
          <div className="relative">
            <Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
            <input
              placeholder="linkedin.com/in/seu-perfil"
              value={dados.linkedin_url}
              onChange={e => set('linkedin_url', e.target.value)}
              className={`${inputClass} pl-8`}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Cidade</label>
          <input
            placeholder="Ex: São Paulo"
            value={dados.cidade}
            onChange={e => set('cidade', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Estado</label>
          <select value={dados.estado} onChange={e => set('estado', e.target.value)} className={selectClass}>
            <option value="">Selecione</option>
            {BR_ESTADOS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}

function StepFormacao({ formacoes, setFormacoes }: {
  formacoes: Formacao[]
  setFormacoes: (f: Formacao[]) => void
}) {
  const update = (i: number, key: keyof Formacao, val: string) => {
    setFormacoes(formacoes.map((f, idx) => idx === i ? { ...f, [key]: val } : f))
  }
  const add = () => setFormacoes([...formacoes, emptyFormacao()])
  const remove = (i: number) => setFormacoes(formacoes.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white">Formação acadêmica</h2>
        <p className="text-sm text-gray-400 mt-1">Adicione seus cursos e graduações.</p>
      </div>

      <div className="space-y-5">
        {formacoes.map((f, i) => (
          <div key={i} className="bg-[#0A0E27] border border-[#1e2a5e] rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Formação {i + 1}</span>
              {formacoes.length > 1 && (
                <button onClick={() => remove(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Instituição <span className="text-red-400">*</span></label>
                <input placeholder="Ex: Universidade de São Paulo" value={f.instituicao} onChange={e => update(i, 'instituicao', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Curso</label>
                <input placeholder="Ex: Engenharia de Software" value={f.curso} onChange={e => update(i, 'curso', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Grau</label>
                <select value={f.grau} onChange={e => update(i, 'grau', e.target.value)} className={selectClass}>
                  <option value="">Selecione</option>
                  <option value="tecnico">Técnico</option>
                  <option value="graduacao">Graduação</option>
                  <option value="pos">Pós-graduação</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select value={f.status_formacao} onChange={e => update(i, 'status_formacao', e.target.value)} className={selectClass}>
                  <option value="">Selecione</option>
                  <option value="cursando">Cursando</option>
                  <option value="concluido">Concluído</option>
                  <option value="trancado">Trancado</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Início</label>
                <DateInput value={f.data_inicio} onChange={v => update(i, 'data_inicio', v)} />
              </div>
              <div>
                <label className={labelClass}>Conclusão</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="dd/mm/aaaa"
                  value={f.data_conclusao}
                  onChange={e => update(i, 'data_conclusao', maskDate(e.target.value))}
                  maxLength={10}
                  disabled={f.status_formacao === 'cursando'}
                  className={cn(inputClass, f.status_formacao === 'cursando' && 'opacity-40 cursor-not-allowed')}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={add}
        className="flex items-center gap-2 text-sm text-[#00D4FF] hover:text-[#00D4FF]/80 transition-colors"
      >
        <Plus size={15} /> Adicionar formação
      </button>
    </div>
  )
}

function StepExperiencia({ experiencias, setExperiencias }: {
  experiencias: Experiencia[]
  setExperiencias: (e: Experiencia[]) => void
}) {
  const update = (i: number, key: keyof Experiencia, val: string | boolean) => {
    setExperiencias(experiencias.map((e, idx) => idx === i ? { ...e, [key]: val } : e))
  }
  const add = () => setExperiencias([...experiencias, emptyExperiencia()])
  const remove = (i: number) => setExperiencias(experiencias.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white">Experiência profissional</h2>
        <p className="text-sm text-gray-400 mt-1">Liste suas experiências anteriores.</p>
      </div>

      <div className="space-y-5">
        {experiencias.map((e, i) => (
          <div key={i} className="bg-[#0A0E27] border border-[#1e2a5e] rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Experiência {i + 1}</span>
              {experiencias.length > 1 && (
                <button onClick={() => remove(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Empresa <span className="text-red-400">*</span></label>
                <input placeholder="Nome da empresa" value={e.empresa} onChange={ev => update(i, 'empresa', ev.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Cargo <span className="text-red-400">*</span></label>
                <input placeholder="Ex: Desenvolvedor Frontend" value={e.cargo} onChange={ev => update(i, 'cargo', ev.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Tipo</label>
                <select value={e.tipo} onChange={ev => update(i, 'tipo', ev.target.value)} className={selectClass}>
                  <option value="">Selecione</option>
                  <option value="estagio">Estágio</option>
                  <option value="clt">CLT</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="pj">PJ</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={e.trabalha_atualmente}
                    onChange={ev => update(i, 'trabalha_atualmente', ev.target.checked)}
                    className="w-4 h-4 accent-[#00D4FF]"
                  />
                  <span className="text-sm text-gray-400">Trabalho atualmente aqui</span>
                </label>
              </div>
              <div>
                <label className={labelClass}>Data de início</label>
                <DateInput value={e.data_inicio} onChange={v => update(i, 'data_inicio', v)} />
              </div>
              <div>
                <label className={labelClass}>Data de saída</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="dd/mm/aaaa"
                  value={e.data_fim}
                  onChange={ev => update(i, 'data_fim', maskDate(ev.target.value))}
                  maxLength={10}
                  disabled={e.trabalha_atualmente}
                  className={cn(inputClass, e.trabalha_atualmente && 'opacity-40 cursor-not-allowed')}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Descrição das atividades</label>
                <textarea
                  placeholder="Descreva suas principais atividades e conquistas..."
                  value={e.descricao}
                  onChange={ev => update(i, 'descricao', ev.target.value)}
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={add}
        className="flex items-center gap-2 text-sm text-[#00D4FF] hover:text-[#00D4FF]/80 transition-colors"
      >
        <Plus size={15} /> Adicionar experiência
      </button>
    </div>
  )
}

function StepPreferencias({ prefs, setPrefs }: {
  prefs: { area_desejada: string; modalidade: string; pretensao_salarial: string; disponibilidade: string; tipo_vaga: string }
  setPrefs: (p: typeof prefs) => void
}) {
  const set = (key: string, val: string) => setPrefs({ ...prefs, [key]: val })

  const toggleBtn = (current: string, val: string, setter: (v: string) => void) => (
    <button
      key={val}
      type="button"
      onClick={() => setter(current === val ? '' : val)}
      className={cn(
        'px-3 py-2 rounded-lg text-sm border transition-all',
        current === val
          ? 'bg-[#00D4FF]/10 border-[#00D4FF] text-[#00D4FF] font-medium'
          : 'bg-[#0A0E27] border-[#1e2a5e] text-gray-400 hover:border-[#00D4FF]/40',
      )}
    >
      {val === 'remoto' ? 'Remoto' : val === 'hibrido' ? 'Híbrido' : val === 'presencial' ? 'Presencial' :
       val === 'estagio' ? 'Estágio' : val === 'junior' ? 'Júnior' : val === 'pleno' ? 'Pleno' : val === 'freelancer' ? 'Freelancer' : val}
    </button>
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Preferências de vaga</h2>
        <p className="text-sm text-gray-400 mt-1">Ajude as empresas a encontrarem a vaga certa para você.</p>
      </div>

      <div className="space-y-5">
        <div>
          <label className={labelClass}>Área desejada</label>
          <input
            placeholder="Ex: Tecnologia, Marketing, Vendas..."
            value={prefs.area_desejada}
            onChange={e => set('area_desejada', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Modalidade</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {['remoto', 'hibrido', 'presencial'].map(v => toggleBtn(prefs.modalidade, v, val => set('modalidade', val)))}
          </div>
        </div>

        <div>
          <label className={labelClass}>Tipo de vaga</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {['estagio', 'junior', 'pleno', 'freelancer'].map(v => toggleBtn(prefs.tipo_vaga, v, val => set('tipo_vaga', val)))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Pretensão salarial <span className="text-gray-600">(opcional)</span></label>
            <input
              placeholder="Ex: R$ 3.000,00"
              inputMode="numeric"
              value={prefs.pretensao_salarial}
              onChange={e => set('pretensao_salarial', maskCurrency(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Disponibilidade</label>
            <select value={prefs.disponibilidade} onChange={e => set('disponibilidade', e.target.value)} className={selectClass}>
              <option value="">Selecione</option>
              <option value="imediata">Imediata</option>
              <option value="15_dias">Em 15 dias</option>
              <option value="30_dias">Em 30 dias</option>
              <option value="a_combinar">A combinar</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
