'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check } from 'lucide-react'
import type { TemplateTeste } from '@/types/database'

const TIPO_LABEL: Record<string, string> = { disc: 'DISC', logica: 'Lógica', tecnico: 'Técnico' }
const TIPO_COR: Record<string, string> = {
  disc: 'text-blue-400 bg-blue-500/15',
  logica: 'text-purple-400 bg-purple-500/15',
  tecnico: 'text-orange-400 bg-orange-500/15',
}

interface Props {
  templates: TemplateTeste[]
  selected: string[]
  onChange: (ids: string[]) => void
}

export function TemplatesMultiSelect({ templates, selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const updateRect = useCallback(() => {
    if (triggerRef.current) setRect(triggerRef.current.getBoundingClientRect())
  }, [])

  useEffect(() => {
    if (!open) return
    updateRect()
    window.addEventListener('scroll', updateRect, true)
    window.addEventListener('resize', updateRect)
    return () => {
      window.removeEventListener('scroll', updateRect, true)
      window.removeEventListener('resize', updateRect)
    }
  }, [open, updateRect])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      ) return
      setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id])
  }

  const label = selected.length === 0
    ? 'Nenhum teste selecionado'
    : selected.length === 1
    ? (templates.find(t => t.id === selected[0])?.nome ?? '1 teste')
    : `${selected.length} testes selecionados`

  const dropdown = open && rect ? (
    <div
      ref={dropdownRef}
      style={{
        position: 'fixed',
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
      }}
      className="bg-[#111633] border border-[#1e2a5e] rounded-lg shadow-2xl overflow-hidden"
    >
      {templates.length === 0 ? (
        <p className="px-4 py-3 text-sm text-gray-500">Nenhum template cadastrado.</p>
      ) : (
        <div className="max-h-56 overflow-y-auto">
          {templates.map(t => {
            const isSelected = selected.includes(t.id)
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggle(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/5 ${isSelected ? 'bg-[#00D4FF]/5' : ''}`}
              >
                <div className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'border-[#00D4FF] bg-[#00D4FF]' : 'border-gray-600'}`}>
                  {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="flex-1 text-sm text-white truncate">{t.nome}</span>
                <span className={`flex-shrink-0 text-xs px-1.5 py-0.5 rounded font-medium ${TIPO_COR[t.tipo_teste] ?? 'text-gray-400 bg-gray-500/15'}`}>
                  {TIPO_LABEL[t.tipo_teste] ?? t.tipo_teste}
                </span>
              </button>
            )
          })}
        </div>
      )}
      {selected.length > 0 && (
        <div className="border-t border-[#1e2a5e] px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-[#00D4FF]">{selected.length} selecionado{selected.length > 1 ? 's' : ''}</span>
          <button type="button" onClick={() => onChange([])} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            Limpar
          </button>
        </div>
      )}
    </div>
  ) : null

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => { updateRect(); setOpen(v => !v) }}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-[#0A0E27] border border-[#1e2a5e] rounded-lg text-sm text-left transition-colors hover:border-gray-500 focus:outline-none focus:border-[#00D4FF]/50"
      >
        <span className={selected.length === 0 ? 'text-gray-500' : 'text-white'}>{label}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ml-2 ${open ? 'rotate-180' : ''}`} />
      </button>

      {typeof document !== 'undefined' && dropdown && createPortal(dropdown, document.body)}
    </div>
  )
}
