'use client'

import { useState, useRef } from 'react'
import { useAuth } from '@/hooks/useAuth'
import {
  validarCNPJ,
  validarEmail,
  validarSenha,
  validarNomeEmpresa,
  areasAtuacao,
  planosInfo,
} from '@/lib/validations/empresa'
import { maskPhone, maskCNPJ } from '@/lib/utils/masks'
import { PasswordStrength } from '@/components/ui/PasswordStrength'
import { useRouter } from 'next/navigation'
import { CheckCircle, UserCheck, UserPlus, Loader2, Eye, EyeOff } from 'lucide-react'

interface UsuarioEncontrado {
  id: string
  nome: string
  email: string
  role: string
}

export function FormCadastroEmpresa() {
  const router = useRouter()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<string | null>(null)
  const [showSenha, setShowSenha] = useState(false)
  const [showConfirmSenha, setShowConfirmSenha] = useState(false)
  const [confirmSenha, setConfirmSenha] = useState('')

  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    area_atuacao: 'Outros',
    plano: 'starter',
    email_admin: '',
    senha_admin: '',
    email_contato: '',
    telefone: '',
  })

  const initialFormState = {
    nome: '',
    cnpj: '',
    area_atuacao: 'Outros',
    plano: 'starter',
    email_admin: '',
    senha_admin: '',
    email_contato: '',
    telefone: '',
  }

  const [errosValidacao, setErrosValidacao] = useState<Record<string, string>>({})

  // Estado de verificação de email
  const [verificandoEmail, setVerificandoEmail] = useState(false)
  const [usuarioEncontrado, setUsuarioEncontrado] = useState<UsuarioEncontrado | null>(null)
  const [emailVerificado, setEmailVerificado] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  if (!user || (user.role !== 'super_admin' && user.role !== 'super_gestor')) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded text-red-800">
        Apenas super_admin e super_gestor podem cadastrar empresas
      </div>
    )
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target

    let newValue = value
    if (name === 'cnpj') newValue = maskCNPJ(value)
    else if (name === 'telefone') newValue = maskPhone(value)

    setFormData((prev) => ({ ...prev, [name]: newValue }))

    if (errosValidacao[name]) {
      setErrosValidacao((prev) => {
        const novo = { ...prev }
        delete novo[name]
        return novo
      })
    }

    // Ao mudar o email, reseta o estado de verificação e agenda debounce
    if (name === 'email_admin') {
      setUsuarioEncontrado(null)
      setEmailVerificado(false)
      setFormData((prev) => ({ ...prev, senha_admin: '', email_admin: value }))

      if (debounceRef.current) clearTimeout(debounceRef.current)

      if (value && validarEmail(value)) {
        debounceRef.current = setTimeout(() => verificarEmail(value), 600)
      }
    }
  }

  async function verificarEmail(email: string) {
    setVerificandoEmail(true)
    try {
      const res = await fetch(
        `/api/admin/verificar-email?email=${encodeURIComponent(email)}`,
        { credentials: 'include' },
      )
      const data = await res.json()
      setUsuarioEncontrado(data.existe ? data.usuario : null)
      setEmailVerificado(true)
    } catch {
      setEmailVerificado(false)
    } finally {
      setVerificandoEmail(false)
    }
  }

  function validar(): boolean {
    const novosErros: Record<string, string> = {}

    if (!formData.nome || !validarNomeEmpresa(formData.nome)) {
      novosErros.nome = 'Nome deve ter entre 3 e 100 caracteres'
    }

    if (!formData.cnpj || !validarCNPJ(formData.cnpj.replace(/\D/g, ''))) {
      novosErros.cnpj = 'CNPJ inválido'
    }

    if (!areasAtuacao.includes(formData.area_atuacao)) {
      novosErros.area_atuacao = 'Selecione uma área válida'
    }

    if (!formData.email_admin || !validarEmail(formData.email_admin)) {
      novosErros.email_admin = 'Email inválido'
    }

    // Senha só é obrigatória se o usuário não existe
    if (!usuarioEncontrado) {
      if (!formData.senha_admin) {
        novosErros.senha_admin = 'Senha é obrigatória para criar uma nova conta'
      } else {
        const validacao = validarSenha(formData.senha_admin)
        if (!validacao.valida) {
          novosErros.senha_admin = validacao.erros[0]
        } else if (formData.senha_admin !== confirmSenha) {
          novosErros.senha_admin = 'As senhas não conferem'
        }
      }
    }

    if (formData.email_contato && !validarEmail(formData.email_contato)) {
      novosErros.email_contato = 'Email de contato inválido'
    }

    const telDigits = formData.telefone.replace(/\D/g, '')
    if (formData.telefone && !/^\d{10,11}$/.test(telDigits)) {
      novosErros.telefone = 'Telefone deve ter 10 ou 11 dígitos'
    }

    setErrosValidacao(novosErros)
    return Object.keys(novosErros).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setSucesso(null)

    if (!validar()) return

    setLoading(true)

    try {
      const payload: Record<string, string> = {
        ...formData,
        cnpj: formData.cnpj.replace(/\D/g, ''),
        telefone: formData.telefone.replace(/\D/g, ''),
      }

      // Não envia senha se o usuário já existe
      if (usuarioEncontrado) {
        delete payload.senha_admin
      }

      const response = await fetch('/api/admin/empresas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const resultado = await response.json()

      if (!resultado.success) {
        setErro(resultado.error || 'Erro ao criar empresa')
        return
      }

      setSucesso(resultado.data?.mensagem ?? `Empresa "${resultado.data.empresa.nome}" criada com sucesso!`)

      setFormData(initialFormState)
      setErrosValidacao({})
      setUsuarioEncontrado(null)
      setEmailVerificado(false)

      setTimeout(() => router.refresh(), 1200)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao criar empresa')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = (field: string) =>
    `w-full px-4 py-2 bg-[#111633] border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/50 text-white placeholder:text-gray-500 transition-colors ${
      errosValidacao[field] ? 'border-red-500' : 'border-[#1e2a5e] focus:border-[#00D4FF]'
    }`

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-[#0A0E27] rounded-lg border border-[#1e2a5e] overflow-hidden">
        <div className="bg-gradient-to-r from-[#00D4FF] to-[#0066FF] px-6 py-4">
          <h1 className="text-2xl font-bold text-white">Cadastrar Nova Empresa</h1>
          <p className="text-white/70 mt-1">Crie uma nova empresa no sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {erro && (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive">
              {erro}
            </div>
          )}

          {sucesso && (
            <div className="p-4 bg-success/10 border border-success/30 rounded-lg text-success flex items-center gap-2">
              <CheckCircle size={16} />
              {sucesso}
            </div>
          )}

          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-white mb-1">Nome da Empresa *</label>
            <input
              type="text"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              placeholder="Tech Solutions"
              className={inputCls('nome')}
            />
            {errosValidacao.nome && <p className="text-destructive text-sm mt-1">{errosValidacao.nome}</p>}
          </div>

          {/* CNPJ e Área */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">CNPJ *</label>
              <input
                type="text"
                name="cnpj"
                value={formData.cnpj}
                onChange={handleChange}
                placeholder="00.000.000/0000-00"
                inputMode="numeric"
                maxLength={18}
                className={inputCls('cnpj')}
              />
              {errosValidacao.cnpj && <p className="text-destructive text-sm mt-1">{errosValidacao.cnpj}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Área de Atuação *</label>
              <select
                name="area_atuacao"
                value={formData.area_atuacao}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#111633] border border-[#1e2a5e] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/50 focus:border-[#00D4FF] text-white transition-colors"
              >
                {areasAtuacao.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Plano */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Plano *</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['starter', 'profissional', 'enterprise'].map((plano) => (
                <label key={plano} className="relative">
                  <input
                    type="radio"
                    name="plano"
                    value={plano}
                    checked={formData.plano === plano}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      formData.plano === plano
                        ? 'border-[#00D4FF] bg-[#00D4FF]/10'
                        : 'border-[#1e2a5e] hover:border-[#00D4FF]/50 bg-[#111633]'
                    }`}
                  >
                    <div className="font-semibold text-white">{planosInfo[plano].nome}</div>
                    <div className="text-sm text-gray-400 mt-1">
                      R$ {planosInfo[plano].preco === 0 ? 'Customizado' : planosInfo[plano].preco}/mês
                    </div>
                    <ul className="text-xs text-gray-500 mt-2 space-y-1">
                      <li>✓ {planosInfo[plano].vagas_limite} vagas</li>
                      <li>✓ {planosInfo[plano].usuarios_limite} usuários</li>
                    </ul>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Email Admin */}
          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Email do Administrador *
            </label>
            <div className="relative">
              <input
                type="email"
                name="email_admin"
                value={formData.email_admin}
                onChange={handleChange}
                placeholder="admin@empresa.com"
                className={inputCls('email_admin')}
              />
              {verificandoEmail && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 size={15} className="animate-spin text-gray-400" />
                </div>
              )}
            </div>

            {/* Feedback de verificação */}
            {emailVerificado && !verificandoEmail && (
              <div
                className={`mt-2 flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${
                  usuarioEncontrado
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                    : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                }`}
              >
                {usuarioEncontrado ? (
                  <>
                    <UserCheck size={15} />
                    <span>
                      Usuário encontrado: <strong>{usuarioEncontrado.nome}</strong> — será vinculado a esta empresa
                    </span>
                  </>
                ) : (
                  <>
                    <UserPlus size={15} />
                    <span>Nenhuma conta com este email. Uma nova conta será criada.</span>
                  </>
                )}
              </div>
            )}

            {errosValidacao.email_admin && (
              <p className="text-destructive text-sm mt-1">{errosValidacao.email_admin}</p>
            )}
          </div>

          {/* Senha — só exibe se o usuário não existe */}
          {!usuarioEncontrado && (
            <>
              <div>
                <label className="block text-sm font-medium text-white mb-1">
                  Senha {emailVerificado ? '*' : '(necessária se a conta não existir)'}
                </label>
                <div className="relative">
                  <input
                    type={showSenha ? 'text' : 'password'}
                    name="senha_admin"
                    value={formData.senha_admin}
                    onChange={handleChange}
                    placeholder="Mínimo 8 caracteres"
                    className={`${inputCls('senha_admin')} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSenha(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                    tabIndex={-1}
                  >
                    {showSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errosValidacao.senha_admin && (
                  <p className="text-destructive text-sm mt-1">{errosValidacao.senha_admin}</p>
                )}
                <PasswordStrength password={formData.senha_admin} />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">
                  Confirmar Senha {emailVerificado ? '*' : '(necessária se a conta não existir)'}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmSenha ? 'text' : 'password'}
                    value={confirmSenha}
                    onChange={e => setConfirmSenha(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full bg-[#1e2a5e]/30 border border-[#1e2a5e] rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF]/50 transition-all pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmSenha(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmSenha && formData.senha_admin !== confirmSenha && (
                  <p className="text-red-400 text-sm mt-1">As senhas não conferem</p>
                )}
                {confirmSenha && formData.senha_admin === confirmSenha && (
                  <p className="text-green-400 text-sm mt-1">✓ Senhas conferem</p>
                )}
              </div>
            </>
          )}

          {/* Email de Contato */}
          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Email de Contato (opcional)
            </label>
            <input
              type="email"
              name="email_contato"
              value={formData.email_contato}
              onChange={handleChange}
              placeholder="contato@empresa.com"
              className={inputCls('email_contato')}
            />
            {errosValidacao.email_contato && (
              <p className="text-destructive text-sm mt-1">{errosValidacao.email_contato}</p>
            )}
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Telefone (opcional)
            </label>
            <input
              type="tel"
              name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              placeholder="(11) 99999-9999"
              inputMode="numeric"
              className={inputCls('telefone')}
            />
            {errosValidacao.telefone && (
              <p className="text-destructive text-sm mt-1">{errosValidacao.telefone}</p>
            )}
          </div>

          {/* Botões */}
          <div className="flex gap-4 pt-4 justify-center">
            <button
              type="submit"
              disabled={loading}
              className="w-56 md:w-72 px-6 py-3 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white font-medium rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Criando...' : 'Criar Empresa'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="w-56 md:w-72 px-6 py-3 bg-[#111633] border border-[#1e2a5e] text-white font-medium rounded-lg hover:bg-[#1e2a5e]/50 transition-colors"
            >
              Voltar
            </button>
          </div>
        </form>
      </div>

      {/* Preview do plano */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-white mb-4">Detalhes do Plano Selecionado</h2>
        <div className="bg-[#0A0E27] rounded-lg border border-[#1e2a5e] p-6">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h3 className="font-bold text-2xl text-white">{planosInfo[formData.plano].nome}</h3>
              <p className="text-sm text-gray-400 mt-2">{planosInfo[formData.plano].descricao}</p>
              <div className="text-sm text-gray-400 mt-3">
                <div>
                  Preço:{' '}
                  <span className="font-medium text-white">
                    R$ {planosInfo[formData.plano].preco === 0 ? 'Customizado' : planosInfo[formData.plano].preco}/mês
                  </span>
                </div>
                <div className="mt-2">Limites:</div>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>✓ {planosInfo[formData.plano].vagas_limite} vagas</li>
                  <li>✓ {planosInfo[formData.plano].usuarios_limite} usuários</li>
                </ul>
              </div>
            </div>
            <div className="min-w-[220px]">
              <div className="text-sm text-gray-400">Principais recursos</div>
              <ul className="mt-3 space-y-2 text-sm">
                {planosInfo[formData.plano].features.map((f, i) => (
                  <li key={i} className="text-gray-400">✓ {f}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
