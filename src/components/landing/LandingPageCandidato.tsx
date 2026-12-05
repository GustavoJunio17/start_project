'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Zap, Brain, Sparkles, ArrowRight, CheckCircle, Users,
  TrendingUp, Award, Shield, Search, Target, Rocket,
  Briefcase, GraduationCap, MessageSquare, Heart, Star, Compass,
} from 'lucide-react'
import LandingHeader from './LandingHeader'

const BENEFITS = [
  {
    icon: Search, title: 'Vagas verificadas',
    desc: 'Todas as oportunidades são de empresas reais e auditadas — chega de processos fantasma.',
    grad: 'from-[#00D4FF] to-[#0066FF]', glow: '#00D4FF',
  },
  {
    icon: Brain, title: 'Conheça seu perfil',
    desc: 'Faça a avaliação DISC gratuitamente e descubra quais vagas combinam com você.',
    grad: 'from-[#7B2FFF] to-[#0066FF]', glow: '#7B2FFF',
  },
  {
    icon: Target, title: 'Match inteligente',
    desc: 'Nossa IA conecta você com vagas alinhadas ao seu perfil técnico e comportamental.',
    grad: 'from-[#F59E0B] to-[#EF4444]', glow: '#F59E0B',
  },
  {
    icon: MessageSquare, title: 'Feedback de verdade',
    desc: 'Receba retornos claros sobre suas candidaturas — sem cair em buracos negros.',
    grad: 'from-[#10B981] to-[#0066FF]', glow: '#10B981',
  },
  {
    icon: GraduationCap, title: 'Treinamentos exclusivos',
    desc: 'Acesse conteúdos, cursos e preparação para entrevistas direto no seu painel.',
    grad: 'from-[#00D4FF] to-[#7B2FFF]', glow: '#00D4FF',
  },
  {
    icon: Heart, title: '100% gratuito',
    desc: 'Para candidatos é tudo grátis. Sempre. Quem paga são as empresas que contratam.',
    grad: 'from-[#10B981] to-[#7B2FFF]', glow: '#10B981',
  },
]

const STEPS = [
  {
    n: '01', icon: Rocket,
    title: 'Crie seu cadastro',
    desc: 'Em menos de 2 minutos. Informe seus dados e suas experiências profissionais.',
  },
  {
    n: '02', icon: Brain,
    title: 'Faça o teste DISC',
    desc: 'Descubra seu perfil comportamental e veja quais vagas têm mais a ver com você.',
  },
  {
    n: '03', icon: Briefcase,
    title: 'Candidate-se às vagas',
    desc: 'Busque oportunidades por área, cidade ou nível e aplique com um clique.',
  },
  {
    n: '04', icon: Award,
    title: 'Acompanhe e seja contratado',
    desc: 'Receba feedbacks, agende entrevistas e acompanhe tudo pelo seu painel.',
  },
]

const TESTIMONIALS = [
  {
    name: 'Mariana S.',
    role: 'Analista de Marketing',
    text: 'Em duas semanas recebi 3 entrevistas. O teste DISC me ajudou a entender em quais vagas eu realmente me encaixava.',
  },
  {
    name: 'Rafael T.',
    role: 'Desenvolvedor',
    text: 'Diferente de outras plataformas, aqui eu recebo feedback de verdade. Saber por que não fui aprovado já vale muito.',
  },
  {
    name: 'Juliana M.',
    role: 'Coordenadora de RH',
    text: 'Plataforma intuitiva, vagas reais e suporte rápido. Consegui meu emprego atual em pouco mais de um mês.',
  },
]

export default function LandingPageCandidato() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mounted = true
    const loadGsap = async () => {
      try {
        const { gsap } = await import('gsap')
        const { ScrollTrigger } = await import('gsap/ScrollTrigger')
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
          const elements = root.current?.querySelectorAll('.reveal-on-scroll')
          elements?.forEach((el) => {
            if (mounted) {
              gsap.fromTo(el,
                { opacity: 0, y: 20, scale: 0.98 },
                {
                  opacity: 1, y: 0, scale: 1,
                  duration: 0.5,
                  ease: 'power2.out',
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none none',
                    once: true,
                  }
                }
              )
            }
          })
        }, root)
        return () => ctx.revert()
      } catch (e) {
        console.warn('GSAP animations unavailable, using CSS fallback')
      }
    }

    loadGsap()
    return () => { mounted = false }
  }, [])

  return (
    <div ref={root} className="min-h-screen bg-[#050816] text-white flex flex-col overflow-x-hidden">

      {/* ── Ambient background ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[20%] w-[30vw] h-[30vw] rounded-full bg-[#00D4FF]/5 blur-[120px] animate-pulse" style={{ animationDuration: '5s' }} />
        <div className="absolute bottom-[20%] right-[10%] w-[40vw] h-[40vw] rounded-full bg-[#7B2FFF]/5 blur-[120px] animate-pulse" style={{ animationDuration: '6.5s' }} />
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[20vw] h-[20vw] rounded-full bg-[#0066FF]/5 blur-[100px] animate-pulse" style={{ animationDuration: '7s' }} />
        <div className="lp-dot-grid" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 50% at 50% -5%, rgba(0,212,255,0.07) 0%, transparent 70%)',
          }}
        />
      </div>

      <LandingHeader variant="candidato" />

      <main className="relative z-10 flex-1">

        {/* ── Hero ── */}
        <section className="flex flex-col items-center justify-center min-h-screen px-6 pt-28 pb-24 text-center">

          <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out hero-badge mb-7 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/[0.06] text-[#00D4FF] text-sm font-medium">
            <Sparkles size={13} />
            Sua próxima oportunidade está aqui
          </div>

          <h1 className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out hero-title max-w-5xl text-5xl sm:text-6xl md:text-[74px] font-bold leading-[1.06] tracking-tight mb-6">
            Encontre a vaga{' '}
            <span className="lp-shimmer">ideal pra você</span>
            <br />sem perder tempo
          </h1>

          <p className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out hero-sub max-w-xl text-lg text-gray-400 leading-relaxed mb-10">
            Conecte-se com empresas que combinam com o seu perfil.
            <br className="hidden sm:block" />
            Avaliações inteligentes, feedbacks reais e 100% grátis.
          </p>

          <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out hero-ctas flex flex-col sm:flex-row gap-3 mb-20">
            <Link
              href="/auth/register"
              className="lp-btn-primary group flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-xl font-semibold text-[15px]"
            >
              Cadastrar-se grátis
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/vagas"
              className="lp-btn-ghost flex items-center justify-center gap-2 px-7 py-4 border border-white/10 bg-white/[0.025] text-white rounded-xl font-semibold text-[15px] backdrop-blur-sm"
            >
              <Search size={15} />
              Explorar vagas
            </Link>
            <Link
              href="/auth/login"
              className="lp-btn-ghost flex items-center justify-center gap-2 px-7 py-4 border border-white/10 bg-white/[0.025] text-white rounded-xl font-semibold text-[15px] backdrop-blur-sm"
            >
              Já tenho conta
            </Link>
          </div>

          {/* Stats */}
          <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl">
            {[
              { icon: Briefcase,   val: '1.2k+', lbl: 'Vagas abertas' },
              { icon: Users,       val: '12k+',  lbl: 'Candidatos ativos' },
              { icon: Award,       val: '3.2k+', lbl: 'Contratados via Start' },
              { icon: TrendingUp,  val: '94%',   lbl: 'Match em até 30 dias' },
            ].map(({ icon: Icon, val, lbl }) => (
              <div
                key={lbl}
                className="hero-stat flex flex-col items-center p-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm"
              >
                <Icon size={14} className="text-[#00D4FF] mb-2 opacity-60" />
                <span className="text-2xl font-bold bg-gradient-to-r from-[#00D4FF] to-[#0066FF] bg-clip-text text-transparent">
                  {val}
                </span>
                <span className="text-[11px] text-gray-500 mt-0.5 text-center leading-tight">{lbl}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Benefits ── */}
        <section id="benefits" className="features-section py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out sec-hd text-center mb-16">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#00D4FF] mb-3">Por que a Start Pro</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Feita pra quem quer crescer na carreira
              </h2>
              <p className="text-gray-400 max-w-lg mx-auto">
                Mais que um banco de vagas — uma plataforma que conhece você e te apresenta às empresas certas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {BENEFITS.map((f) => {
                const Icon = f.icon
                return (
                  <div
                    key={f.title}
                    className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out feat-card group relative flex flex-col p-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.04] overflow-hidden cursor-default"
                  >
                    <div
                      className="absolute top-0 inset-x-0 h-px"
                      style={{ background: `linear-gradient(90deg, transparent, ${f.glow}55, transparent)` }}
                    />
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.grad} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300`}
                      style={{ boxShadow: `0 8px 24px -6px ${f.glow}45` }}
                    >
                      <Icon size={20} className="text-white" />
                    </div>
                    <h3 className="text-base font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed flex-1">{f.desc}</p>
                    <div
                      className="absolute bottom-0 inset-x-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `linear-gradient(90deg, transparent, ${f.glow}65, transparent)` }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ── Como funciona ── */}
        <section id="how" className="steps-section py-28 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out text-center mb-16">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#00D4FF] mb-3">
                Como funciona
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Do cadastro à contratação em 4 passos
              </h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Processo simples, transparente e sem burocracia. Tudo no seu tempo.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {STEPS.map((s) => {
                const Icon = s.icon
                return (
                  <div
                    key={s.n}
                    className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out step-item group flex gap-5 p-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#00D4FF]/15"
                  >
                    <div className="shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00D4FF]/15 to-[#0066FF]/15 border border-[#00D4FF]/20 flex items-center justify-center group-hover:border-[#00D4FF]/40 group-hover:from-[#00D4FF]/20 group-hover:to-[#0066FF]/20 transition-all duration-300">
                        <Icon size={20} className="text-[#00D4FF]" />
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#00D4FF]/50 mb-1 tracking-[0.15em]">{s.n}</p>
                      <h3 className="font-semibold mb-1.5">{s.title}</h3>
                      <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ── DISC highlight ── */}
        <section className="py-28 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out relative grid grid-cols-1 md:grid-cols-2 gap-10 items-center p-10 md:p-14 rounded-3xl border border-[#7B2FFF]/15 bg-gradient-to-br from-[#7B2FFF]/[0.06] via-[#0066FF]/[0.03] to-transparent overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#7B2FFF]/45 to-transparent" />

              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7B2FFF] mb-3">Diferencial</p>
                <h2 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">
                  Descubra seu perfil <span className="lp-shimmer">comportamental</span>
                </h2>
                <p className="text-gray-400 leading-relaxed mb-6">
                  Em 5 minutos você responde a avaliação DISC e recebe um relatório detalhado do seu
                  perfil — pontos fortes, áreas de desenvolvimento e quais ambientes de trabalho
                  mais combinam com você.
                </p>
                <ul className="space-y-2.5 mb-7">
                  {[
                    'Relatório completo e personalizado',
                    'Recomendação automática de vagas compatíveis',
                    'Resultado disponível imediatamente',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-300">
                      <CheckCircle size={14} className="text-[#10B981] shrink-0 mt-0.5" />
                      {t}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/auth/register"
                  className="lp-btn-primary inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#7B2FFF] to-[#0066FF] text-white rounded-xl font-semibold text-sm"
                >
                  <Brain size={15} />
                  Fazer teste grátis
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="relative">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { letter: 'D', name: 'Dominância', color: '#EF4444' },
                    { letter: 'I', name: 'Influência', color: '#F59E0B' },
                    { letter: 'S', name: 'Estabilidade', color: '#10B981' },
                    { letter: 'C', name: 'Conformidade', color: '#00D4FF' },
                  ].map((d) => (
                    <div
                      key={d.letter}
                      className="aspect-square flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm"
                      style={{ boxShadow: `inset 0 0 40px -10px ${d.color}25` }}
                    >
                      <span className="text-5xl font-bold mb-1" style={{ color: d.color }}>{d.letter}</span>
                      <span className="text-xs text-gray-400">{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Depoimentos ── */}
        <section className="py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out text-center mb-16">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#00D4FF] mb-3">Depoimentos</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Histórias de quem encontrou seu lugar
              </h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Mais de 3 mil profissionais contratados por meio da Start Pro.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out p-7 rounded-2xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.04] flex flex-col"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed flex-1 mb-5">"{t.text}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/[0.05]">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#7B2FFF] flex items-center justify-center text-sm font-bold">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Final ── */}
        <section className="contact-section py-28 px-6">
          <div className="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-500 ease-out max-w-3xl mx-auto text-center">
            <div className="contact-inner relative flex flex-col items-center p-10 md:p-14 rounded-3xl border border-[#00D4FF]/15 bg-gradient-to-b from-[#00D4FF]/[0.06] to-transparent overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/45 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#0066FF]/25 to-transparent" />

              <div
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center mb-6"
                style={{ boxShadow: '0 20px 50px -10px rgba(0,212,255,0.35)' }}
              >
                <Compass size={24} className="text-white" />
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Pronto pra dar o próximo passo?
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-8 max-w-xl">
                Crie seu cadastro gratuito agora e tenha acesso a centenas de vagas,
                avaliação DISC completa e feedbacks reais das empresas.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/auth/register"
                  className="lp-btn-primary inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-xl font-semibold text-[15px]"
                >
                  Cadastrar-se grátis
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/vagas"
                  className="lp-btn-ghost inline-flex items-center justify-center gap-2 px-7 py-4 border border-white/10 bg-white/[0.025] text-white rounded-xl font-semibold text-[15px]"
                >
                  <Search size={15} />
                  Ver vagas primeiro
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {['Cadastro em 2 minutos', '100% gratuito', 'Vagas verificadas'].map((t) => (
                  <div key={t} className="flex items-center gap-1.5 text-sm text-gray-500">
                    <CheckCircle size={12} className="text-[#10B981]" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer className="lp-footer relative z-10 border-t border-white/[0.05] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center">
              <Zap size={12} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-500">
              Start PRO <span className="text-gray-700">5.0</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            {[
              { label: 'Vagas',     href: '/vagas' },
              { label: 'Empresas',  href: '/empresas' },
              { label: 'Entrar',    href: '/auth/login' },
              { label: 'Cadastrar', href: '/auth/register' },
              { label: 'Termos',    href: '/termos' },
              { label: 'Privacidade', href: '/privacidade' },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="text-xs text-gray-600 hover:text-gray-400 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-700">
            <Shield size={11} />
            © {new Date().getFullYear()} Start Pro
          </div>
        </div>
      </footer>
    </div>
  )
}
