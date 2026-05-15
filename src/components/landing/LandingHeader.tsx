'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Zap, ArrowRight, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Vagas',    href: '/vagas' },
  { label: 'Recursos', href: '/#features' },
  { label: 'Planos',   href: '/#plans' },
]

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="lp-header fixed top-0 left-0 right-0 z-50 px-6 pt-4 animate-in fade-in slide-in-from-top-4 duration-500 ease-out">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-3.5">

          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#0066FF] flex items-center justify-center shadow-md shadow-[#00D4FF]/25">
              <Zap size={15} className="text-white" />
            </div>
            <span className="text-[15px] font-bold tracking-tight">
              START <span className="text-[#00D4FF]">PRO</span>
              <sup className="text-[10px] text-gray-500 font-normal ml-0.5">5.0</sup>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm text-gray-400 hover:text-white transition-colors duration-200 relative group"
              >
                {l.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#00D4FF] group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5">
              Entrar
            </Link>
            <Link
              href="/auth/register"
              className="lp-btn-primary flex items-center gap-1.5 px-4 py-2 text-sm bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg font-semibold"
            >
              Começar
              <ArrowRight size={13} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
            aria-label="Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden mt-4 backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <nav className="flex flex-col gap-4 mb-4">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-2 border-t border-white/[0.08] pt-4">
              <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors py-2">
                Entrar
              </Link>
              <Link
                href="/auth/register"
                className="lp-btn-primary flex items-center justify-center gap-1.5 px-4 py-2 text-sm bg-gradient-to-r from-[#00D4FF] to-[#0066FF] text-white rounded-lg font-semibold w-full"
              >
                Começar
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
