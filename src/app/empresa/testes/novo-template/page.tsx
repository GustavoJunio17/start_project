'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { ArrowLeft, Plus, Trash2, Save, Check } from 'lucide-react'
import { toast, Toaster } from 'sonner'

type TipoTeste = 'disc' | 'logica' | 'tecnico'

interface QuestaoDisc {
  pergunta: string
  opcao_d: string
  opcao_i: string
  opcao_s: string
  opcao_c: string
}

interface OpcaoMC {
  texto: string
  correta: boolean
}

interface QuestaoGeral {
  pergunta: string
  tipo_questao: 'multipla_escolha' | 'dissertativa'
  opcoes: OpcaoMC[]
}

const TIPOS: { value: TipoTeste; label: string; desc: string; cor: string }[] = [
  { value: 'disc', label: 'DISC', desc: 'Perfil comportamental com 4 dimensões (D, I, S, C)', cor: 'from-blue-500 to-blue-700' },
  { value: 'logica', label: 'Lógica', desc: 'Questões de raciocínio lógico com resposta correta', cor: 'from-purple-500 to-purple-700' },
  { value: 'tecnico', label: 'Técnico', desc: 'Múltipla escolha e/ou dissertativas para avaliação técnica', cor: 'from-orange-500 to-orange-700' },
]

export default function NovoTemplatePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [tipoTeste, setTipoTeste] = useState<TipoTeste | null>(null)
  const [templateForm, setTemplateForm] = useState({ nome: '', descricao: '' })

  // Estado DISC
  const [discQuestoes, setDiscQuestoes] = useState<QuestaoDisc[]>([])
  const [newDisc, setNewDisc] = useState<QuestaoDisc>({ pergunta: '', opcao_d: '', opcao_i: '', opcao_s: '', opcao_c: '' })

  // Estado Lógica/Técnico
  const [geralQuestoes, setGeralQuestoes] = useState<QuestaoGeral[]>([])
  const [newGeral, setNewGeral] = useState<QuestaoGeral>({
    pergunta: '',
    tipo_questao: 'multipla_escolha',
    opcoes: [
      { texto: '', correta: false },
      { texto: '', correta: false },
      { texto: '', correta: false },
      { texto: '', correta: false },
    ],
  })

  const handleAddDiscQuestion = () => {
    if (!newDisc.pergunta.trim() || !newDisc.opcao_d.trim() || !newDisc.opcao_i.trim() || !newDisc.opcao_s.trim() || !newDisc.opcao_c.trim()) {
      toast.error('Preencha a pergunta e todas as opções (D, I, S, C)')
      return
    }
    setDiscQuestoes(prev => [...prev, { ...newDisc }])
    setNewDisc({ pergunta: '', opcao_d: '', opcao_i: '', opcao_s: '', opcao_c: '' })
  }

  const handleAddGeralQuestion = () => {
    if (!newGeral.pergunta.trim()) {
      toast.error('Pergunta é obrigatória')
      return
    }
    if (newGeral.tipo_questao === 'multipla_escolha') {
      const withText = newGeral.opcoes.filter(o => o.texto.trim())
      if (withText.length < 2) { toast.error('Adicione pelo menos 2 opções'); return }
      if (!withText.some(o => o.correta)) { toast.error('Marque pelo menos uma opção correta'); return }
    }
    const questao: QuestaoGeral = {
      ...newGeral,
      opcoes: newGeral.tipo_questao === 'multipla_escolha'
        ? newGeral.opcoes.filter(o => o.texto.trim())
        : [],
    }
    setGeralQuestoes(prev => [...prev, questao])
    setNewGeral({
      pergunta: '',
      tipo_questao: newGeral.tipo_questao,
      opcoes: [
        { texto: '', correta: false },
        { texto: '', correta: false },
        { texto: '', correta: false },
        { texto: '', correta: false },
      ],
    })
  }

  const setOpcaoCorreta = (idx: number) => {
    setNewGeral(prev => ({
      ...prev,
      opcoes: prev.opcoes.map((o, i) => ({ ...o, correta: i === idx })),
    }))
  }

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.empresa_id) { toast.error('Usuário não associado a empresa'); return }
    if (!templateForm.nome.trim()) { toast.error('Nome do template é obrigatório'); return }

    const questoes = tipoTeste === 'disc' ? discQuestoes : geralQuestoes
    if (questoes.length === 0) { toast.error('Adicione pelo menos uma questão'); return }

    setSaving(true)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    try {
      const payload = tipoTeste === 'disc'
        ? { nome: templateForm.nome, descricao: templateForm.descricao || null, tipo_teste: 'disc', questoes: discQuestoes }
        : {
            nome: templateForm.nome,
            descricao: templateForm.descricao || null,
            tipo_teste: tipoTeste,
            questoes: geralQuestoes.map(q => ({
              pergunta: q.pergunta,
              tipo_questao: q.tipo_questao,
              opcoes: q.tipo_questao === 'multipla_escolha' ? q.opcoes : [],
            })),
          }

      const res = await fetch('/api/empresa/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao criar template')
      }

      toast.success('Template criado com sucesso!')
      router.push('/empresa/testes')
    } catch (error: any) {
      const msg = error.name === 'AbortError' ? 'Tempo limite esgotado. Tente novamente.' : error.message
      toast.error('Erro ao criar template: ' + msg)
    } finally {
      clearTimeout(timeout)
      setSaving(false)
    }
  }

  const totalQuestoes = tipoTeste === 'disc' ? discQuestoes.length : geralQuestoes.length

  return (
    <>
      <Toaster />
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => router.back()}
            className="p-1.5 rounded-lg border border-[#1e2a5e] text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Criar Novo Template</h1>
            <p className="text-gray-400">
              {tipoTeste ? `Tipo: ${TIPOS.find(t => t.value === tipoTeste)?.label}` : 'Escolha o tipo de teste'}
            </p>
          </div>
        </div>

        {/* Seleção de tipo */}
        {!tipoTeste ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIPOS.map(tipo => (
              <button key={tipo.value} type="button" onClick={() => setTipoTeste(tipo.value)}
                className="text-left p-6 rounded-xl border border-[#1e2a5e] bg-[#111633] hover:border-[#00D4FF]/50 hover:bg-[#1e2a5e]/50 transition-all group">
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br ${tipo.cor} mb-4`}>
                  <span className="text-white font-bold text-sm">{tipo.label[0]}</span>
                </div>
                <p className="font-semibold text-white mb-1">{tipo.label}</p>
                <p className="text-sm text-gray-400">{tipo.desc}</p>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleCreateTemplate}>
            <div className="grid gap-6">
              {/* Informações do template */}
              <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">Informações do Template</p>
                    <p className="text-sm text-gray-400">Dados básicos do template</p>
                  </div>
                  <button type="button" onClick={() => { setTipoTeste(null); setDiscQuestoes([]); setGeralQuestoes([]) }}
                    className="text-xs text-gray-500 hover:text-gray-300 underline transition-colors">
                    Trocar tipo
                  </button>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-300">Nome do Template *</label>
                  <input value={templateForm.nome} onChange={(e) => setTemplateForm({ ...templateForm, nome: e.target.value })} required
                    className="w-full px-3 py-2.5 bg-[#0A0E27] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600"
                    placeholder="Ex: Avaliação DISC Inicial, Teste Lógica Pleno, etc" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-300">Descrição</label>
                  <textarea value={templateForm.descricao} onChange={(e) => setTemplateForm({ ...templateForm, descricao: e.target.value })} rows={2}
                    className="w-full px-3 py-2.5 bg-[#0A0E27] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600 resize-none"
                    placeholder="Descrição opcional" />
                </div>
              </div>

              {/* Questões */}
              <div className="bg-[#111633] border border-[#1e2a5e] rounded-xl p-5 space-y-6">
                <div>
                  <p className="font-semibold text-white">Questões ({totalQuestoes})</p>
                  <p className="text-sm text-gray-400">Adicione as questões do template</p>
                </div>

                {/* Lista de questões já adicionadas */}
                {totalQuestoes > 0 && (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {tipoTeste === 'disc'
                      ? discQuestoes.map((q, idx) => (
                          <div key={idx} className="p-4 rounded-lg bg-[#0A0E27] border border-[#1e2a5e]">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-white mb-2">{idx + 1}. {q.pergunta}</p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <p className="text-xs text-gray-500"><span className="font-bold text-red-400">D:</span> {q.opcao_d}</p>
                                  <p className="text-xs text-gray-500"><span className="font-bold text-yellow-400">I:</span> {q.opcao_i}</p>
                                  <p className="text-xs text-gray-500"><span className="font-bold text-green-400">S:</span> {q.opcao_s}</p>
                                  <p className="text-xs text-gray-500"><span className="font-bold text-blue-400">C:</span> {q.opcao_c}</p>
                                </div>
                              </div>
                              <button type="button" onClick={() => setDiscQuestoes(prev => prev.filter((_, i) => i !== idx))}
                                className="ml-2 p-1 text-gray-500 hover:text-red-400 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      : geralQuestoes.map((q, idx) => (
                          <div key={idx} className="p-4 rounded-lg bg-[#0A0E27] border border-[#1e2a5e]">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <p className="text-sm font-medium text-white">{idx + 1}. {q.pergunta}</p>
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${q.tipo_questao === 'multipla_escolha' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                    {q.tipo_questao === 'multipla_escolha' ? 'M. escolha' : 'Dissertativa'}
                                  </span>
                                </div>
                                {q.tipo_questao === 'multipla_escolha' && (
                                  <div className="space-y-1">
                                    {q.opcoes.map((op, i) => (
                                      <p key={i} className={`text-xs ${op.correta ? 'text-green-400 font-medium' : 'text-gray-500'}`}>
                                        {op.correta ? '✓' : '○'} {op.texto}
                                      </p>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <button type="button" onClick={() => setGeralQuestoes(prev => prev.filter((_, i) => i !== idx))}
                                className="ml-2 p-1 text-gray-500 hover:text-red-400 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                    }
                  </div>
                )}

                {/* Formulário nova questão */}
                <div className="border-t border-[#1e2a5e] pt-6">
                  <p className="text-sm font-medium text-gray-400 mb-4">Adicionar Nova Questão:</p>

                  {tipoTeste === 'disc' ? (
                    /* Formulário DISC */
                    <div className="space-y-4 p-4 bg-[#0A0E27] border border-[#1e2a5e] rounded-xl">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-300">Pergunta *</label>
                        <textarea value={newDisc.pergunta} onChange={(e) => setNewDisc({ ...newDisc, pergunta: e.target.value })} rows={2}
                          className="w-full px-3 py-2.5 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600 resize-none"
                          placeholder="Digite a pergunta" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {([
                          { key: 'opcao_d', label: 'D — Dominância', color: 'text-red-400' },
                          { key: 'opcao_i', label: 'I — Influência', color: 'text-yellow-400' },
                          { key: 'opcao_s', label: 'S — Estabilidade', color: 'text-green-400' },
                          { key: 'opcao_c', label: 'C — Conformidade', color: 'text-blue-400' },
                        ] as const).map((o) => (
                          <div key={o.key} className="space-y-1.5">
                            <label className={`text-xs font-medium ${o.color}`}>{o.label} *</label>
                            <input value={newDisc[o.key]} onChange={(e) => setNewDisc({ ...newDisc, [o.key]: e.target.value })}
                              className="w-full px-3 py-2 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600"
                              placeholder="Opção" />
                          </div>
                        ))}
                      </div>
                      <button type="button" onClick={handleAddDiscQuestion}
                        className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all">
                        <Plus className="w-4 h-4" /> Adicionar Questão
                      </button>
                    </div>
                  ) : (
                    /* Formulário Lógica/Técnico */
                    <div className="space-y-4 p-4 bg-[#0A0E27] border border-[#1e2a5e] rounded-xl">
                      {/* Tipo da questão (só técnico tem dissertativa) */}
                      {tipoTeste === 'tecnico' && (
                        <div className="flex gap-3">
                          {(['multipla_escolha', 'dissertativa'] as const).map(t => (
                            <button key={t} type="button"
                              onClick={() => setNewGeral(prev => ({ ...prev, tipo_questao: t }))}
                              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${newGeral.tipo_questao === t ? 'border-[#00D4FF] bg-[#00D4FF]/10 text-[#00D4FF]' : 'border-[#1e2a5e] text-gray-400 hover:border-gray-500'}`}>
                              {t === 'multipla_escolha' ? 'Múltipla Escolha' : 'Dissertativa'}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-300">Pergunta *</label>
                        <textarea value={newGeral.pergunta} onChange={(e) => setNewGeral({ ...newGeral, pergunta: e.target.value })} rows={2}
                          className="w-full px-3 py-2.5 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600 resize-none"
                          placeholder="Digite a pergunta" />
                      </div>

                      {newGeral.tipo_questao === 'multipla_escolha' && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-300">Opções * <span className="text-gray-500 font-normal">(marque a correta)</span></label>
                          {newGeral.opcoes.map((op, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <button type="button" onClick={() => setOpcaoCorreta(i)}
                                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${op.correta ? 'border-green-500 bg-green-500' : 'border-gray-600 hover:border-gray-400'}`}>
                                {op.correta && <Check className="w-3 h-3 text-white" />}
                              </button>
                              <input value={op.texto}
                                onChange={(e) => setNewGeral(prev => ({
                                  ...prev,
                                  opcoes: prev.opcoes.map((o, j) => j === i ? { ...o, texto: e.target.value } : o),
                                }))}
                                className="flex-1 px-3 py-2 bg-[#111633] border border-[#1e2a5e] rounded-lg text-white text-sm focus:outline-none focus:border-[#00D4FF]/50 transition-colors placeholder-gray-600"
                                placeholder={`Opção ${i + 1}`} />
                            </div>
                          ))}
                          <button type="button"
                            onClick={() => setNewGeral(prev => ({ ...prev, opcoes: [...prev.opcoes, { texto: '', correta: false }] }))}
                            className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors">
                            <Plus className="w-3 h-3" /> Adicionar opção
                          </button>
                        </div>
                      )}

                      {newGeral.tipo_questao === 'dissertativa' && (
                        <p className="text-xs text-gray-500 bg-[#111633] rounded-lg p-3 border border-[#1e2a5e]">
                          Questão aberta — o candidato digitará a resposta. A avaliação será feita manualmente pela empresa.
                        </p>
                      )}

                      <button type="button" onClick={handleAddGeralQuestion}
                        className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all">
                        <Plus className="w-4 h-4" /> Adicionar Questão
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => router.back()} disabled={saving}
                  className="px-4 py-2 border border-[#1e2a5e] text-gray-300 rounded-lg text-sm hover:bg-[#1e2a5e]/50 hover:text-white transition-all disabled:opacity-50">
                  Cancelar
                </button>
                <button type="submit" disabled={saving || !templateForm.nome.trim() || totalQuestoes === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
                  <Save className="w-4 h-4" /> {saving ? 'Criando...' : 'Criar Template'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </>
  )
}
