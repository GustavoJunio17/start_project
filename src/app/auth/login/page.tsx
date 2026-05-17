'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Zap, AlertCircle, Eye, EyeOff, Building2, ChevronRight } from 'lucide-react'
import LandingHeader from '@/components/landing/LandingHeader'
import { getHomePath } from '@/hooks/useAuth'

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0A0E27] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00D4FF]/20 border-t-[#00D4FF] rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}

interface EmpresaOpcao {
  empresa_id: string
  nome: string
  logo_url: string | null
  segmento: string
  plano: string
}

interface LoginData {
  id: string
  email: string
  nome_completo: string
  role: string
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Seleção de empresa
  const [step, setStep] = useState<'login' | 'select-empresa'>('login')
  const [empresas, setEmpresas] = useState<EmpresaOpcao[]>([])
  const [loginData, setLoginData] = useState<LoginData | null>(null)
  const [selecionando, setSelecionando] = useState(false)

  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      })

      if (!res.ok) {
        let errorMsg = `Erro ${res.status}`
        try {
          const data = await res.json()
          errorMsg = data.error || errorMsg
        } catch {}
        setError(errorMsg)
        setLoading(false)
        return
      }

      const data = await res.json()

      if (data.requiresEmpresaSelection) {
        setEmpresas(data.empresas)
        setLoginData(data.data)
        setStep('select-empresa')
        setLoading(false)
        return
      }

      const safeRedirect =
        redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
          ? redirectTo
          : null

      const destination = safeRedirect || (data.data?.role ? getHomePath(data.data.role) : '/redirect')
      window.location.href = destination
    } catch {
      setError('Erro de conexão')
      setLoading(false)
    }
  }

  async function handleSelectEmpresa(empresa_id: string) {
    setSelecionando(true)
    setError('')

    try {
      const res = await fetch('/api/auth/select-empresa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ empresa_id }),
        credentials: 'include',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Erro ao selecionar empresa')
        setSelecionando(false)
        return
      }

      const safeRedirect =
        redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
          ? redirectTo
          : null

      const destination = safeRedirect || (loginData?.role ? getHomePath(loginData.role as Parameters<typeof getHomePath>[0]) : '/redirect')
      window.location.href = destination
    } catch {
      setError('Erro de conexão')
      setSelecionando(false)
    }
  }

  const registerHref = redirectTo
    ? `/auth/register?redirect=${encodeURIComponent(redirectTo)}`
    : '/auth/register'

  if (step === 'select-empresa') {
    return (
      <div className="min-h-screen bg-[#0A0E27] flex flex-col">
        <LandingHeader />

        <main className="flex-1 flex items-center justify-center px-4 pt-32 pb-12">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center gap-2.5 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center shadow-lg shadow-[#00D4FF]/20">
                  <Zap size={18} className="text-white" />
                </div>
                <span className="text-xl font-bold text-white">START <span className="text-[#00D4FF]">PRO</span></span>
              </div>
              <h1 className="text-2xl font-bold text-white">Selecione a empresa</h1>
              <p className="text-gray-400 text-sm mt-2">
                Olá, <span className="text-white font-medium">{loginData?.nome_completo}</span>. Qual empresa deseja gerenciar?
              </p>
            </div>

            <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-4 space-y-2">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm mb-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {empresas.map((emp) => (
                <button
                  key={emp.empresa_id}
                  onClick={() => handleSelectEmpresa(emp.empresa_id)}
                  disabled={selecionando}
                  className="w-full flex items-center gap-4 p-4 bg-[#0A0E27] border border-[#1e2a5e] rounded-xl hover:border-[#00D4FF]/50 hover:bg-[#00D4FF]/5 transition-all group disabled:opacity-60 disabled:cursor-not-allowed text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#1e2a5e] to-[#0A0E27] border border-[#1e2a5e] flex items-center justify-center shrink-0">
                    {emp.logo_url ? (
                      <img src={emp.logo_url} alt={emp.nome} className="w-8 h-8 object-contain rounded" />
                    ) : (
                      <Building2 size={18} className="text-[#00D4FF]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm truncate">{emp.nome}</div>
                    <div className="text-gray-500 text-xs mt-0.5">
                      {emp.segmento} · Plano {emp.plano}
                    </div>
                  </div>

                  <ChevronRight size={16} className="text-gray-600 group-hover:text-[#00D4FF] transition-colors shrink-0" />
                </button>
              ))}
            </div>

            <div className="mt-4 text-center">
              <button
                onClick={() => { setStep('login'); setError('') }}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                ← Voltar ao login
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0E27] flex flex-col">
      <LandingHeader />

      <main className="flex-1 flex items-center justify-center px-4 pt-32 pb-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center shadow-lg shadow-[#00D4FF]/20">
                <Zap size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold text-white">START <span className="text-[#00D4FF]">PRO</span></span>
            </div>
            <h1 className="text-2xl font-bold text-white">Entrar na sua conta</h1>
            <p className="text-gray-400 text-sm mt-2">
              Recrutamento, Treinamento e Desenvolvimento
            </p>
          </div>

          {/* Form card */}
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1.5">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full bg-[#0A0E27] border border-[#1e2a5e] rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-[#00D4FF]/60 focus:ring-1 focus:ring-[#00D4FF]/15 transition-colors disabled:opacity-60"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="w-full bg-[#0A0E27] border border-[#1e2a5e] rounded-lg px-3 py-2.5 pr-11 text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-[#00D4FF]/60 focus:ring-1 focus:ring-[#00D4FF]/15 transition-colors disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    disabled={loading}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00D4FF] transition-colors disabled:opacity-50"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Entrando...
                  </>
                ) : 'Entrar'}
              </button>
            </form>
          </div>

          {/* Links */}
          <div className="mt-6 text-center text-sm text-gray-500 space-y-2">
            <p>
              Candidato?{' '}
              <Link
                href={registerHref}
                className="text-[#00D4FF] hover:text-[#00D4FF]/80 font-medium transition-colors"
              >
                Cadastre-se
              </Link>
            </p>
            <p>
              <Link
                href="/auth/forgot-password"
                className="text-[#00D4FF] hover:text-[#00D4FF]/80 font-medium transition-colors"
              >
                Esqueceu a senha?
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
