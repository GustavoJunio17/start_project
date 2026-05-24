'use client'

import { useState, useEffect } from 'react'
import { maskDate } from '@/lib/utils/masks'
import { cn } from '@/lib/utils'

interface DateInputProps {
  value: string // ISO yyyy-mm-dd
  onChange: (isoValue: string) => void
  className?: string
  placeholder?: string
}

function isoToDisplay(iso: string): string {
  if (!iso || iso.length < 10) return ''
  const [yyyy, mm, dd] = iso.slice(0, 10).split('-')
  return `${dd}/${mm}/${yyyy}`
}

function displayToISO(display: string): string {
  const d = display.replace(/\D/g, '')
  if (d.length !== 8) return ''
  return `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`
}

export function DateInput({ value, onChange, className, placeholder = 'dd/mm/aaaa' }: DateInputProps) {
  const [display, setDisplay] = useState(() => isoToDisplay(value))

  useEffect(() => {
    const fromParent = isoToDisplay(value)
    if (fromParent !== display) setDisplay(fromParent)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = maskDate(e.target.value)
    setDisplay(masked)
    const iso = displayToISO(masked)
    if (iso) onChange(iso)
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      value={display}
      onChange={handleChange}
      placeholder={placeholder}
      maxLength={10}
      className={cn(
        'w-full px-3 py-2 bg-[#111633] border border-[#1e2a5e] rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00D4FF]/50 transition-colors',
        className
      )}
    />
  )
}
