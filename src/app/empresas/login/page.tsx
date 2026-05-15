'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Zap, AlertCircle, Eye, EyeOff, Building2, MessageCircle } from 'lucide-react'
import LandingHeader from '@/components/landing/LandingHeader'
import { getHomePath } from '@/hooks/useAuth'

export default function EmpresaLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0A0E27] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00D4FF]/20 border-t-[#00D4FF] rounded-full animate-spin" />
      </div>
    }>
      <EmpresaLoginForm />
    </Suspense>
  )
}

function EmpresaLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect')
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'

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

  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    'Olá! Tenho interesse na Start Pro para minha empresa. Pode me contar mais?',
  )}`

  return (
    <div className="min-h-screen bg-[#0A0E27] flex flex-col">
      <LandingHeader variant="empresa" />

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
            <div className="inline-flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/[0.06] text-[#00D4FF] text-xs font-medium">
              <Building2 size={11} />
              Acesso empresarial
            </div>
            <h1 className="text-2xl font-bold text-white">Entrar na sua conta</h1>
            <p className="text-gray-400 text-sm mt-2">
              Painel administrativo da sua empresa
            </p>
          </div>

          {/* Form card */}
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1.5">
                  E-mail corporativo
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="voce@empresa.com"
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
              <Link
                href="/auth/forgot-password"
                className="text-[#00D4FF] hover:text-[#00D4FF]/80 font-medium transition-colors"
              >
                Esqueceu a senha?
              </Link>
            </p>
            <p className="pt-4 border-t border-white/[0.05] mt-4">
              Ainda não tem conta?{' '}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#25D366] hover:text-[#25D366]/80 font-medium transition-colors"
              >
                <MessageCircle size={12} />
                Falar com especialista
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
